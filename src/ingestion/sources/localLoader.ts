import fs from 'fs/promises';
import path from 'path';
import { CodeFile } from '../../types.js';
import { isCodeFile, shouldIgnorePath, getLanguageFromExtension } from '../fileFilter.js';

export async function loadLocalFiles(dirPath: string): Promise<CodeFile[]> {
    const files: CodeFile[] = [];

    async function walkDirectory(currentPath: string): Promise<void> {
        try {
            const entries = await fs.readdir(currentPath, { withFileTypes: true });

            for (const entry of entries) {
                const fullPath = path.join(currentPath, entry.name);
                const relativePath = path.relative(dirPath, fullPath);

                if (shouldIgnorePath(relativePath)) {
                    continue;
                }

                if (entry.isDirectory()) {
                    await walkDirectory(fullPath);
                } else if (entry.isFile() && isCodeFile(fullPath)) {
                    try {
                        const content = await fs.readFile(fullPath, 'utf-8');
                        files.push({
                            path: relativePath,
                            content,
                            language: getLanguageFromExtension(fullPath),
                        });
                    } catch (error) {
                        console.warn(`Failed to read file ${fullPath}:`, error);
                    }
                }
            }
        } catch (error) {
            console.warn(`Failed to read directory ${currentPath}:`, error);
        }
    }

    await walkDirectory(dirPath);
    return files;
}
