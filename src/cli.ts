import inquirer from 'inquirer';
import { validateConfig } from './config.js';
import { initializeChroma, addEmbeddings, getCollectionCount, clearCollection } from './storage/chromaClient.js';
import { loadLocalFiles } from './ingestion/sources/localLoader.js';
import { loadGitHubRepository } from './ingestion/sources/githubLoader.js';
import { loadFromUrl } from './ingestion/sources/urlLoader.js';
import { chunkCodeFile } from './ingestion/chunker.js';
import { generateEmbeddings } from './ingestion/embedder.js';
import { retrieveRelevantCode } from './query/retriever.js';
import { askQuestion } from './query/llmClient.js';
import { CodeFile } from './types.js';

async function handleIngest() {
    try {
        // Ask user to choose ingestion source
        const sourceAnswer = await inquirer.prompt([
            {
                type: 'list',
                name: 'source',
                message: 'Choose ingestion source:',
                choices: [
                    { name: 'Local Directory', value: 'local' },
                    { name: 'GitHub Repository', value: 'github' },
                    { name: 'URL', value: 'url' }
                ]
            }
        ]);

        let files: CodeFile[] = [];

        if (sourceAnswer.source === 'local') {
            const pathAnswer = await inquirer.prompt([
                {
                    type: 'input',
                    name: 'path',
                    message: 'Enter the local directory path:',
                    default: '.'
                }
            ]);
            console.log(`\nLoading files from local path: ${pathAnswer.path}`);
            files = await loadLocalFiles(pathAnswer.path);
        } else if (sourceAnswer.source === 'github') {
            const githubAnswers = await inquirer.prompt([
                {
                    type: 'input',
                    name: 'url',
                    message: 'Enter the GitHub repository URL:'
                },
                {
                    type: 'input',
                    name: 'branch',
                    message: 'Enter the branch name:',
                    default: 'main'
                }
            ]);
            console.log(`\nLoading files from GitHub: ${githubAnswers.url} (branch: ${githubAnswers.branch})`);
            files = await loadGitHubRepository(githubAnswers.url, githubAnswers.branch);
        } else if (sourceAnswer.source === 'url') {
            const urlAnswer = await inquirer.prompt([
                {
                    type: 'input',
                    name: 'url',
                    message: 'Enter the file URL:'
                }
            ]);
            console.log(`\nLoading file from URL: ${urlAnswer.url}`);
            files = await loadFromUrl(urlAnswer.url);
        }

        console.log(`Loaded ${files.length} files`);

        if (files.length === 0) {
            console.log('No files to process\n');
            return;
        }

        console.log('Chunking code files...');
        const allChunks = files.flatMap(file => chunkCodeFile(file));
        console.log(`Created ${allChunks.length} chunks`);

        console.log('Generating embeddings...');
        const embeddedChunks = await generateEmbeddings(allChunks);

        console.log('Storing embeddings in ChromaDB...');
        await addEmbeddings(embeddedChunks);

        const count = await getCollectionCount();
        console.log(`✓ Successfully ingested codebase! Total chunks in database: ${count}\n`);
    } catch (error) {
        console.error('Error during ingestion:', error);
        console.log('');
    }
}

async function handleAsk() {
    try {
        const count = await getCollectionCount();
        if (count === 0) {
            console.log('No codebase has been ingested yet. Please run "Ingest" first.\n');
            return;
        }

        const answers = await inquirer.prompt([
            {
                type: 'input',
                name: 'question',
                message: 'Enter your question about the codebase:'
            },
            {
                type: 'input',
                name: 'topK',
                message: 'Number of relevant code chunks to retrieve:',
                default: '5',
                validate: (input) => {
                    const num = parseInt(input);
                    return !isNaN(num) && num > 0 ? true : 'Please enter a valid positive number';
                }
            },
            {
                type: 'input',
                name: 'minSimilarity',
                message: 'Minimum similarity threshold (0-1):',
                default: '0.5',
                validate: (input) => {
                    const num = parseFloat(input);
                    return !isNaN(num) && num >= 0 && num <= 1 ? true : 'Please enter a number between 0 and 1';
                }
            }
        ]);

        console.log(`\nSearching through ${count} code chunks...`);

        const topK = parseInt(answers.topK);
        const minSimilarity = parseFloat(answers.minSimilarity);

        console.log(`DEBUG: About to call retrieveRelevantCode with topK=${topK}, minSimilarity=${minSimilarity}`);
        const retrievedCode = await retrieveRelevantCode(answers.question, { topK, minSimilarity });
        console.log(`DEBUG: retrieveRelevantCode returned ${retrievedCode.length} results`);

        console.log(`Found ${retrievedCode.length} relevant code chunks\n`);

        console.log('DEBUG: About to call askQuestion');
        console.log('Generating answer...\n');
        const answer = await askQuestion(answers.question, retrievedCode);
        console.log('DEBUG: askQuestion returned successfully');

        console.log('═'.repeat(80));
        console.log('ANSWER');
        console.log('═'.repeat(80));
        console.log(answer);
        console.log('═'.repeat(80));

        if (retrievedCode.length > 0) {
            console.log('\nSOURCES:');
            retrievedCode.forEach((result, idx) => {
                const location = result.metadata.sourceUrl || result.metadata.filePath;
                console.log(`${idx + 1}. ${location} (${(result.similarity * 100).toFixed(1)}% match)`);
            });
        }
        console.log('');
    } catch (error) {
        console.error('Error answering question:', error);
        console.log('');
    }
}

export async function runInteractiveCLI() {
    console.log('\n╔════════════════════════════════════════════════════════════╗');
    console.log('║         AI Codebase RAG - Interactive Assistant           ║');
    console.log('╚════════════════════════════════════════════════════════════╝\n');

    // Validate config once at startup
    try {
        validateConfig();
        console.log('Initializing ChromaDB...');
        await initializeChroma();
        console.log('✓ Ready!\n');
    } catch (error) {
        console.error('Initialization error:', error);
        process.exit(1);
    }

    // Main interactive loop
    let continueRunning = true;

    while (continueRunning) {
        try {
            const mainMenu = await inquirer.prompt([
                {
                    type: 'list',
                    name: 'action',
                    message: 'What would you like to do?',
                    choices: [
                        { name: '📥 Ingest codebase', value: 'ingest' },
                        { name: '❓ Ask a question', value: 'ask' },
                        { name: '📊 Show database stats', value: 'stats' },
                        { name: '�️  Clear database', value: 'clear' },
                        { name: '🚪 Exit', value: 'exit' }
                    ]
                }
            ]);

            switch (mainMenu.action) {
                case 'ingest':
                    await handleIngest();
                    break;
                case 'ask':
                    await handleAsk();
                    break;
                case 'stats':
                    const count = await getCollectionCount();
                    console.log(`\n📊 Database contains ${count} code chunks\n`);
                    break;
                case 'clear':
                    const confirmClear = await inquirer.prompt([
                        {
                            type: 'confirm',
                            name: 'confirmed',
                            message: '⚠️  Are you sure you want to clear the entire database?',
                            default: false
                        }
                    ]);
                    if (confirmClear.confirmed) {
                        await clearCollection();
                        console.log('✓ Database cleared\n');
                    } else {
                        console.log('Cancelled\n');
                    }
                    break;
                case 'exit':
                    console.log('\n👋 Goodbye!\n');
                    continueRunning = false;
                    break;
            }
        } catch (error) {
            if ((error as any).isTtyError) {
                console.error('Prompt couldn\'t be rendered in the current environment');
                continueRunning = false;
            } else {
                console.error('An error occurred:', error);
            }
        }
    }
}
