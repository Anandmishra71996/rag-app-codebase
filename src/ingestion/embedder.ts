import OpenAI from 'openai';
import { config } from '../config.js';
import { CodeChunk, EmbeddedChunk } from '../types.js';

const openai = new OpenAI({ apiKey: config.openai.apiKey });

export async function generateEmbeddings(chunks: CodeChunk[]): Promise<EmbeddedChunk[]> {
    const embeddedChunks: EmbeddedChunk[] = [];

    // Process in batches to avoid rate limits
    const batchSize = 100;
    for (let i = 0; i < chunks.length; i += batchSize) {
        const batch = chunks.slice(i, i + batchSize);
        const batchResults = await generateEmbeddingBatch(batch);
        embeddedChunks.push(...batchResults);
    }

    return embeddedChunks;
}

async function generateEmbeddingBatch(chunks: CodeChunk[]): Promise<EmbeddedChunk[]> {
    try {
        const texts = chunks.map(chunk => {
            // Enhance the text with metadata for better retrieval
            const prefix = `File: ${chunk.metadata.filePath}\nLanguage: ${chunk.metadata.language}\n`;
            const namePrefix = chunk.metadata.chunkName
                ? `${chunk.metadata.chunkType}: ${chunk.metadata.chunkName}\n`
                : '';
            return `${prefix}${namePrefix}\n${chunk.content}`;
        });

        const response = await openai.embeddings.create({
            model: config.openai.embeddingModel,
            input: texts,
        });

        return chunks.map((chunk, index) => ({
            id: generateChunkId(chunk),
            embedding: response.data[index].embedding,
            content: chunk.content,
            metadata: chunk.metadata,
        }));
    } catch (error) {
        console.error('Error generating embeddings:', error);
        throw error;
    }
}

function generateChunkId(chunk: CodeChunk): string {
    const { filePath, startLine, endLine } = chunk.metadata;
    return `${filePath}:${startLine}-${endLine}`;
}

export async function generateQueryEmbedding(query: string): Promise<number[]> {
    try {
        const response = await openai.embeddings.create({
            model: config.openai.embeddingModel,
            input: query,
        });

        return response.data[0].embedding;
    } catch (error) {
        console.error('Error generating query embedding:', error);
        throw error;
    }
}
