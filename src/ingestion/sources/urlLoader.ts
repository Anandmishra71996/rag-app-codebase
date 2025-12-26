import axios from 'axios';
import path from 'path';
import { CodeFile } from '../../types.js';
import { isCodeFile, getLanguageFromExtension } from '../fileFilter.js';

export async function loadFromUrl(url: string): Promise<CodeFile[]> {
    try {
        // Handle GitHub raw URLs
        if (url.includes('github.com') && !url.includes('raw.githubusercontent.com')) {
            url = convertToRawGitHubUrl(url);
        }

        const response = await axios.get(url, {
            responseType: 'text',
            headers: {
                'User-Agent': 'AI-Codebase-RAG',
            },
        });

        const content = response.data;
        const fileName = extractFileNameFromUrl(url);

        if (!isCodeFile(fileName)) {
            throw new Error(`URL does not point to a code file: ${url}`);
        }

        return [{
            path: fileName,
            content,
            language: getLanguageFromExtension(fileName),
            sourceUrl: url,
        }];
    } catch (error) {
        console.error(`Failed to fetch URL ${url}:`, error);
        throw error;
    }
}

function convertToRawGitHubUrl(url: string): string {
    // Convert github.com URLs to raw.githubusercontent.com
    // https://github.com/owner/repo/blob/branch/path -> https://raw.githubusercontent.com/owner/repo/branch/path
    return url
        .replace('github.com', 'raw.githubusercontent.com')
        .replace('/blob/', '/');
}

function extractFileNameFromUrl(url: string): string {
    const urlObj = new URL(url);
    const pathname = urlObj.pathname;
    return path.basename(pathname);
}
