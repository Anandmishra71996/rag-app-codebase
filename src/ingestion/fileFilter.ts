import path from 'path';

// Code file extensions to process
const CODE_EXTENSIONS = new Set([
    '.js', '.jsx', '.ts', '.tsx',
    '.py', '.java', '.go', '.rs',
    '.cpp', '.c', '.h', '.hpp',
    '.rb', '.php', '.swift', '.kt',
    '.scala', '.sh', '.bash',
    '.sql', '.css', '.html', '.vue',
    '.md', '.json', '.yaml', '.yml',
]);

// Directories and files to always ignore
const IGNORE_PATTERNS = [
    'node_modules',
    'dist',
    'build',
    'out',
    'target',
    '.git',
    '.next',
    '.nuxt',
    'coverage',
    '__pycache__',
    '.pytest_cache',
    'venv',
    'env',
    '.venv',
    'vendor',
];

const IGNORE_FILES = [
    'package-lock.json',
    'yarn.lock',
    'pnpm-lock.yaml',
    '.DS_Store',
];

const IGNORE_SUFFIXES = [
    '.min.js',
    '.min.css',
    '.bundle.js',
    '.chunk.js',
    '.map',
];

export function isCodeFile(filePath: string): boolean {
    const ext = path.extname(filePath).toLowerCase();
    return CODE_EXTENSIONS.has(ext);
}

export function shouldIgnorePath(filePath: string): boolean {
    const normalizedPath = filePath.replace(/\\/g, '/');
    const fileName = path.basename(filePath);

    // Check if file name should be ignored
    if (IGNORE_FILES.includes(fileName)) {
        return true;
    }

    // Check if file has ignored suffix
    if (IGNORE_SUFFIXES.some(suffix => fileName.endsWith(suffix))) {
        return true;
    }

    // Check if path contains ignored directory
    const pathParts = normalizedPath.split('/');
    if (pathParts.some(part => IGNORE_PATTERNS.includes(part))) {
        return true;
    }

    return false;
}

export function getLanguageFromExtension(filePath: string): string {
    const ext = path.extname(filePath).toLowerCase();

    const languageMap: Record<string, string> = {
        '.js': 'javascript',
        '.jsx': 'javascript',
        '.ts': 'typescript',
        '.tsx': 'typescript',
        '.py': 'python',
        '.java': 'java',
        '.go': 'go',
        '.rs': 'rust',
        '.cpp': 'cpp',
        '.c': 'c',
        '.h': 'c',
        '.hpp': 'cpp',
        '.rb': 'ruby',
        '.php': 'php',
        '.swift': 'swift',
        '.kt': 'kotlin',
        '.scala': 'scala',
        '.sh': 'bash',
        '.bash': 'bash',
        '.sql': 'sql',
        '.css': 'css',
        '.html': 'html',
        '.vue': 'vue',
        '.md': 'markdown',
        '.json': 'json',
        '.yaml': 'yaml',
        '.yml': 'yaml',
    };

    return languageMap[ext] || 'unknown';
}
