import { generateQueryEmbedding } from '../ingestion/embedder.js';
import { queryEmbeddings } from '../storage/chromaClient.js';
import { RetrievalResult, QueryOptions } from '../types.js';

export async function retrieveRelevantCode(
    query: string,
    options: QueryOptions = {}
): Promise<RetrievalResult[]> {
    console.log('DEBUG: retrieveRelevantCode called with query:', query);
    const {
        topK = 5,
        minSimilarity = 0.5,
    } = options;
    console.log(`DEBUG: options - topK=${topK}, minSimilarity=${minSimilarity}`);

    // Generate embedding for the query
    const queryEmbedding = await generateQueryEmbedding(query);
    console.log('Generated query embedding (dimensions:', queryEmbedding.length + ')');

    // Query ChromaDB
    const results = await queryEmbeddings(queryEmbedding, topK);
    console.log(`Retrieved ${results.length} results from ChromaDB.`);

    // Log similarity scores for debugging
    if (results.length > 0) {
        console.log('Similarity scores:', results.map(r => r.similarity.toFixed(3)).join(', '));
    }

    // Filter by minimum similarity
    const filtered = results.filter(result => result.similarity >= minSimilarity);
    console.log(`After filtering (min similarity ${minSimilarity}): ${filtered.length} results`);

    return filtered;
}
