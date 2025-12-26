import { ChromaClient, Collection } from 'chromadb';
import { config } from '../config.js';
import { EmbeddedChunk, RetrievalResult, ChunkMetadata } from '../types.js';

let client: ChromaClient | null = null;
let collection: Collection | null = null;

export async function initializeChroma(): Promise<void> {
    try {
        client = new ChromaClient({
            path: `http://${config.chroma.host}:${config.chroma.port}`,
        });

        // Test connection
        await client.heartbeat();
        console.log('Connected to ChromaDB');

        // Get or create collection
        try {
            collection = await client.getOrCreateCollection({
                name: config.collectionName,
                metadata: {
                    description: 'Code embeddings for RAG',
                    'hnsw:space': 'cosine'  // Use cosine distance for similarity
                },
            });
            console.log(`Collection "${config.collectionName}" ready`);
        } catch (error) {
            console.error('Failed to get/create collection:', error);
            throw error;
        }
    } catch (error) {
        console.error('Failed to connect to ChromaDB. Make sure ChromaDB is running.');
        console.error('You can start it with: docker run -p 8000:8000 chromadb/chroma');
        throw error;
    }
}

export async function addEmbeddings(chunks: EmbeddedChunk[]): Promise<void> {
    if (!collection) {
        throw new Error('ChromaDB not initialized. Call initializeChroma() first.');
    }

    if (chunks.length === 0) {
        return;
    }

    try {
        const ids = chunks.map(chunk => chunk.id);
        const embeddings = chunks.map(chunk => chunk.embedding);
        const documents = chunks.map(chunk => chunk.content);
        const metadatas = chunks.map(chunk => ({
            filePath: chunk.metadata.filePath,
            startLine: chunk.metadata.startLine,
            endLine: chunk.metadata.endLine,
            language: chunk.metadata.language,
            chunkType: chunk.metadata.chunkType,
            chunkName: chunk.metadata.chunkName || '',
            sourceUrl: chunk.metadata.sourceUrl || '',
            repository: chunk.metadata.repository || '',
        }));

        await collection.add({
            ids,
            embeddings,
            documents,
            metadatas,
        });

        console.log(`Added ${chunks.length} chunks to ChromaDB`);
    } catch (error) {
        console.error('Failed to add embeddings to ChromaDB:', error);
        throw error;
    }
}

export async function queryEmbeddings(
    queryEmbedding: number[],
    topK: number = 5
): Promise<RetrievalResult[]> {
    if (!collection) {
        throw new Error('ChromaDB not initialized. Call initializeChroma() first.');
    }

    try {
        const results = await collection.query({
            queryEmbeddings: [queryEmbedding],
            nResults: topK,
        });

        if (!results.documents[0] || !results.metadatas[0] || !results.distances[0]) {
            return [];
        }

        return results.documents[0].map((doc, idx) => {
            const metadata = results.metadatas[0][idx] as any;
            const distance = results.distances![0][idx] || 0;

            return {
                content: doc || '',
                metadata: {
                    filePath: metadata.filePath,
                    startLine: metadata.startLine,
                    endLine: metadata.endLine,
                    language: metadata.language,
                    chunkType: metadata.chunkType,
                    chunkName: metadata.chunkName || undefined,
                    sourceUrl: metadata.sourceUrl || undefined,
                    repository: metadata.repository || undefined,
                } as ChunkMetadata,
                similarity: 1 - (distance || 0), // Convert distance to similarity
            };
        });
    } catch (error) {
        console.error('Failed to query ChromaDB:', error);
        throw error;
    }
}

export async function clearCollection(): Promise<void> {
    if (!client) {
        throw new Error('ChromaDB not initialized. Call initializeChroma() first.');
    }

    try {
        await client.deleteCollection({ name: config.collectionName });
        collection = await client.createCollection({
            name: config.collectionName,
            metadata: {
                description: 'Code embeddings for RAG',
                'hnsw:space': 'cosine'  // Use cosine distance for similarity
            },
        });
        console.log('Collection cleared and recreated with cosine distance');
    } catch (error) {
        console.error('Failed to clear collection:', error);
        throw error;
    }
}

export async function getCollectionCount(): Promise<number> {
    if (!collection) {
        throw new Error('ChromaDB not initialized. Call initializeChroma() first.');
    }

    try {
        const count = await collection.count();
        return count;
    } catch (error) {
        console.error('Failed to get collection count:', error);
        return 0;
    }
}
