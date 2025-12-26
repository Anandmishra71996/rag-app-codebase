import { Octokit } from '@octokit/rest';
import parseGithubUrl from 'parse-github-url';
import { config } from '../../config.js';
import { CodeFile } from '../../types.js';
import { isCodeFile, shouldIgnorePath, getLanguageFromExtension } from '../fileFilter.js';

const octokit = config.github.token
    ? new Octokit({ auth: config.github.token })
    : new Octokit();

interface GitHubRepoInfo {
    owner: string;
    repo: string;
    branch?: string;
    path?: string;
}

export async function loadGitHubRepository(url: string, branch?: string): Promise<CodeFile[]> {
    const repoInfo: any = parseGithubUrl(url);

    if (!repoInfo || !repoInfo.owner || !repoInfo.repo) {
        throw new Error(`Invalid GitHub URL: ${url}`);
    }

    const info: GitHubRepoInfo = {
        owner: repoInfo.owner,
        repo: repoInfo.repo,
        branch: branch || repoInfo.branch || 'main',
        path: repoInfo.filepath || '',
    };

    console.log(`Fetching repository: ${info.owner}/${info.repo} (branch: ${info.branch})`);

    // Get repository tree
    const tree = await getRepositoryTree(info);

    // Fetch file contents
    const files = await fetchFiles(info, tree);

    return files;
}

async function getRepositoryTree(info: GitHubRepoInfo): Promise<any[]> {
    try {
        const { data: ref } = await octokit.git.getRef({
            owner: info.owner,
            repo: info.repo,
            ref: `heads/${info.branch}`,
        });

        const { data: commit } = await octokit.git.getCommit({
            owner: info.owner,
            repo: info.repo,
            commit_sha: ref.object.sha,
        });

        const { data: tree } = await octokit.git.getTree({
            owner: info.owner,
            repo: info.repo,
            tree_sha: commit.tree.sha,
            recursive: 'true',
        });

        return tree.tree.filter((item: any) => item.type === 'blob');
    } catch (error: any) {
        if (error.status === 404 && info.branch === 'main') {
            // Try 'master' branch as fallback
            console.log('Branch "main" not found, trying "master"...');
            info.branch = 'master';
            return getRepositoryTree(info);
        }
        throw error;
    }
}

async function fetchFiles(info: GitHubRepoInfo, tree: any[]): Promise<CodeFile[]> {
    const files: CodeFile[] = [];
    const repositoryUrl = `https://github.com/${info.owner}/${info.repo}`;

    // Filter files
    const codeFiles = tree.filter((item: any) => {
        const filePath = item.path || '';
        return isCodeFile(filePath) && !shouldIgnorePath(filePath);
    });

    console.log(`Found ${codeFiles.length} code files to process`);

    // Fetch in batches to avoid rate limits
    const batchSize = 10;
    for (let i = 0; i < codeFiles.length; i += batchSize) {
        const batch = codeFiles.slice(i, i + batchSize);
        const batchPromises = batch.map(async (item: any) => {
            try {
                const { data } = await octokit.git.getBlob({
                    owner: info.owner,
                    repo: info.repo,
                    file_sha: item.sha,
                });

                // Decode base64 content
                const content = Buffer.from(data.content, 'base64').toString('utf-8');

                return {
                    path: item.path,
                    content,
                    language: getLanguageFromExtension(item.path),
                    sourceUrl: `${repositoryUrl}/blob/${info.branch}/${item.path}`,
                    repository: `${info.owner}/${info.repo}`,
                } as CodeFile;
            } catch (error) {
                console.warn(`Failed to fetch file ${item.path}:`, error);
                return null;
            }
        });

        const batchResults = await Promise.all(batchPromises);
        files.push(...batchResults.filter((f) => f !== null) as CodeFile[]);

        console.log(`Processed ${Math.min(i + batchSize, codeFiles.length)}/${codeFiles.length} files`);
    }

    return files;
}
