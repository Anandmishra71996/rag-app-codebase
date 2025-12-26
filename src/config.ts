import dotenv from 'dotenv';

dotenv.config();

export const config = {
    openai: {
        apiKey: process.env.OPENAI_API_KEY || '',
        embeddingModel: process.env.EMBEDDING_MODEL || 'text-embedding-3-small',
        llmModel: process.env.LLM_MODEL || 'gpt-4-turbo-preview',
    },
    github: {
        token: process.env.GITHUB_TOKEN || '',
    },
    chroma: {
        host: process.env.CHROMA_HOST || 'localhost',
        port: parseInt(process.env.CHROMA_PORT || '8000', 10),
    },
    collectionName: process.env.COLLECTION_NAME || 'codebase_embeddings',
};

export function validateConfig(): void {
    if (!config.openai.apiKey) {
        throw new Error('OPENAI_API_KEY is required in .env file');
    }
}
