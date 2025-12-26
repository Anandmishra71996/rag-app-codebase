import { RetrievalResult } from '../types.js';

export function buildPrompt(question: string, retrievedCode: RetrievalResult[]): string {
    if (retrievedCode.length === 0) {
        return `You are a helpful coding assistant. Answer the following question:
${question}
Note: No relevant code was found in the codebase.`;
    }

    const contextSections = retrievedCode.map((result, idx) => {
        const location = result.metadata.sourceUrl
            ? `Source: ${result.metadata.sourceUrl}`
            : `File: ${result.metadata.filePath} (lines ${result.metadata.startLine}-${result.metadata.endLine})`;

        const name = result.metadata.chunkName
            ? `${result.metadata.chunkType}: ${result.metadata.chunkName}`
            : result.metadata.chunkType;

        return `### Context ${idx + 1} (${name}) - Relevance: ${(result.similarity * 100).toFixed(1)}%
${location}
Language: ${result.metadata.language}

\`\`\`${result.metadata.language}
${result.content}
\`\`\``;
    }).join('\n\n');

    return `You are a helpful coding assistant with access to a codebase. Answer the following question based on the provided code context.
## Question
${question}
## Relevant Code Context
${contextSections}

## Instructions
- Answer the question based on the provided code context
- you know general programming concepts but do not make assumptions about this specific codebase example if a variable have some value assigned in declaration consider that a default value
- If the context doesn't contain enough information, say so
- Include specific references to files, functions, or line numbers when relevant
- Provide code examples from the context when helpful
- Be concise but thorough but not more than 100 words`;
}
