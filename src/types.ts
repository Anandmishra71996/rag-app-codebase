export interface CodeFile {
    path: string;
    content: string;
    language: string;
    sourceUrl?: string;
    repository?: string;
}

export interface CodeChunk {
    content: string;
    metadata: ChunkMetadata;
}

export interface ChunkMetadata {
    filePath: string;
    startLine: number;
    endLine: number;
    language: string;
    chunkType: 'function' | 'class' | 'block' | 'file';
    chunkName?: string;
    sourceUrl?: string;
    repository?: string;
}

export interface EmbeddedChunk {
    id: string;
    embedding: number[];
    content: string;
    metadata: ChunkMetadata;
}

export interface RetrievalResult {
    content: string;
    metadata: ChunkMetadata;
    similarity: number;
}

export interface IngestionOptions {
    type: 'local' | 'github' | 'url';
    source: string;
    branch?: string;
    paths?: string[];
    exclude?: string[];
}

export interface QueryOptions {
    topK?: number;
    minSimilarity?: number;
    includeContext?: boolean;
}
