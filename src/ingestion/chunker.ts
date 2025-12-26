import { CodeFile, CodeChunk } from '../types.js';

const MAX_CHUNK_SIZE = 1000; // characters
const OVERLAP_SIZE = 100; // characters for context

export function chunkCodeFile(file: CodeFile): CodeChunk[] {
    const chunks: CodeChunk[] = [];
    const lines = file.content.split('\n');

    // Try to chunk by functions/classes first
    const structuralChunks = chunkByStructure(file, lines);
    if (structuralChunks.length > 0) {
        return structuralChunks;
    }

    // Fall back to sliding window chunking
    return chunkBySlidingWindow(file, lines);
}

function chunkByStructure(file: CodeFile, lines: string[]): CodeChunk[] {
    const chunks: CodeChunk[] = [];
    const patterns = {
        function: /^\s*(export\s+)?(async\s+)?(function|const|let|var)\s+(\w+)/,
        class: /^\s*(export\s+)?(class|interface|type)\s+(\w+)/,
        method: /^\s*(async\s+)?(\w+)\s*\([^)]*\)\s*[{:]/,
    };

    let currentChunk: string[] = [];
    let startLine = 0;
    let chunkType: 'function' | 'class' | 'block' = 'block';
    let chunkName: string | undefined;
    let braceCount = 0;
    let inChunk = false;

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];

        // Detect start of function or class
        if (!inChunk) {
            for (const [type, pattern] of Object.entries(patterns)) {
                const match = line.match(pattern);
                if (match) {
                    startLine = i;
                    currentChunk = [line];
                    chunkType = type === 'method' ? 'function' : type as 'function' | 'class';
                    chunkName = match[match.length - 1] || match[match.length - 2];
                    inChunk = true;
                    braceCount = (line.match(/{/g) || []).length - (line.match(/}/g) || []).length;
                    break;
                }
            }
        } else {
            currentChunk.push(line);
            braceCount += (line.match(/{/g) || []).length - (line.match(/}/g) || []).length;

            // End of chunk when braces are balanced
            if (braceCount === 0) {
                const content = currentChunk.join('\n');
                if (content.trim().length > 0) {
                    chunks.push({
                        content,
                        metadata: {
                            filePath: file.path,
                            startLine: startLine + 1,
                            endLine: i + 1,
                            language: file.language,
                            chunkType,
                            chunkName,
                            sourceUrl: file.sourceUrl,
                            repository: file.repository,
                        },
                    });
                }
                currentChunk = [];
                inChunk = false;
                chunkName = undefined;
            }
        }

        // Force chunk if it gets too large
        if (currentChunk.join('\n').length > MAX_CHUNK_SIZE * 2) {
            if (currentChunk.length > 0) {
                chunks.push({
                    content: currentChunk.join('\n'),
                    metadata: {
                        filePath: file.path,
                        startLine: startLine + 1,
                        endLine: i + 1,
                        language: file.language,
                        chunkType: 'block',
                        sourceUrl: file.sourceUrl,
                        repository: file.repository,
                    },
                });
            }
            currentChunk = [];
            inChunk = false;
            braceCount = 0;
        }
    }

    // Add remaining chunk
    if (currentChunk.length > 0) {
        chunks.push({
            content: currentChunk.join('\n'),
            metadata: {
                filePath: file.path,
                startLine: startLine + 1,
                endLine: lines.length,
                language: file.language,
                chunkType,
                chunkName,
                sourceUrl: file.sourceUrl,
                repository: file.repository,
            },
        });
    }

    return chunks;
}

function chunkBySlidingWindow(file: CodeFile, lines: string[]): CodeChunk[] {
    const chunks: CodeChunk[] = [];
    let currentChunk: string[] = [];
    let startLine = 0;

    for (let i = 0; i < lines.length; i++) {
        currentChunk.push(lines[i]);
        const content = currentChunk.join('\n');

        if (content.length >= MAX_CHUNK_SIZE) {
            chunks.push({
                content,
                metadata: {
                    filePath: file.path,
                    startLine: startLine + 1,
                    endLine: i + 1,
                    language: file.language,
                    chunkType: 'block',
                    sourceUrl: file.sourceUrl,
                    repository: file.repository,
                },
            });

            // Keep overlap
            const overlapLines = Math.floor(OVERLAP_SIZE / (content.length / currentChunk.length));
            currentChunk = currentChunk.slice(-overlapLines);
            startLine = i - overlapLines + 1;
        }
    }

    // Add remaining chunk
    if (currentChunk.length > 0) {
        const content = currentChunk.join('\n');
        if (content.trim().length > 0) {
            chunks.push({
                content,
                metadata: {
                    filePath: file.path,
                    startLine: startLine + 1,
                    endLine: lines.length,
                    language: file.language,
                    chunkType: 'block',
                    sourceUrl: file.sourceUrl,
                    repository: file.repository,
                },
            });
        }
    }

    return chunks;
}
