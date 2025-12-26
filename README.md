# AI Codebase RAG

A RAG (Retrieval-Augmented Generation) application that learns codebases and enables natural language questions about them. Supports ingestion from local directories, GitHub repositories, and direct file URLs.

## Features

- 🔍 **Multiple Source Types**: Ingest code from local directories, GitHub repos, or direct URLs
- 🧠 **Intelligent Chunking**: Automatically chunks code by functions, classes, and logical blocks
- 🎯 **Semantic Search**: Uses OpenAI embeddings for accurate code retrieval
- 💬 **Natural Language Q&A**: Ask questions in plain English about your codebase
- 📊 **Vector Database**: ChromaDB for efficient similarity search
- 🔒 **Private Repo Support**: Works with private GitHub repositories using access tokens

## Prerequisites

- Node.js 18+ 
- OpenAI API key
- ChromaDB running (via Docker or locally)

## Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd ai-codebase-rag
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

Edit `.env` and add your API keys:
```env
OPENAI_API_KEY=sk-your-openai-api-key-here
GITHUB_TOKEN=ghp_your-github-token-here  # Optional, for private repos
```

4. Start ChromaDB:
```bash
docker run -p 8000:8000 chromadb/chroma
```

## Usage

### Build the Project

```bash
npm run build
```

### Ingest a Codebase

**From a local directory:**
```bash
npm run dev -- ingest --local /path/to/your/project
```

**From a GitHub repository:**
```bash
npm run dev -- ingest --github https://github.com/owner/repo
```

**From a specific branch:**
```bash
npm run dev -- ingest --github https://github.com/owner/repo --branch develop
```

**From a direct file URL:**
```bash
npm run dev -- ingest --url https://raw.githubusercontent.com/owner/repo/main/file.js
```

### Ask Questions

```bash
npm run dev -- ask "How does the authentication system work?"
npm run dev -- ask "What functions are used for data validation?"
npm run dev -- ask "Explain the database schema"
```

**With custom retrieval parameters:**
```bash
npm run dev -- ask "How is error handling implemented?" --top-k 10 --min-similarity 0.7
```

## Architecture

```
src/
├── config.ts                    # Configuration and environment setup
├── types.ts                     # TypeScript type definitions
├── index.ts                     # CLI entry point
├── cli.ts                       # Command-line interface
├── ingestion/
│   ├── chunker.ts              # Code chunking logic
│   ├── embedder.ts             # Embedding generation
│   ├── fileFilter.ts           # File filtering and language detection
│   └── sources/
│       ├── localLoader.ts      # Local file system loader
│       ├── githubLoader.ts     # GitHub API loader
│       └── urlLoader.ts        # Direct URL loader
├── storage/
│   └── chromaClient.ts         # ChromaDB integration
└── query/
    ├── retriever.ts            # Semantic search
    ├── promptBuilder.ts        # Context injection
    └── llmClient.ts            # OpenAI LLM integration
```

## Configuration

Environment variables in `.env`:

| Variable | Description | Default |
|----------|-------------|---------|
| `OPENAI_API_KEY` | OpenAI API key (required) | - |
| `GITHUB_TOKEN` | GitHub personal access token (optional) | - |
| `EMBEDDING_MODEL` | OpenAI embedding model | `text-embedding-3-small` |
| `LLM_MODEL` | OpenAI chat model | `gpt-4-turbo-preview` |
| `CHROMA_HOST` | ChromaDB host | `localhost` |
| `CHROMA_PORT` | ChromaDB port | `8000` |
| `COLLECTION_NAME` | ChromaDB collection name | `codebase_embeddings` |

## How It Works

1. **Ingestion**: 
   - Loads code files from specified source
   - Filters out non-code files and build artifacts
   - Chunks code by functions, classes, or logical blocks
   - Generates embeddings using OpenAI
   - Stores embeddings with metadata in ChromaDB

2. **Query**:
   - Generates embedding for user's question
   - Performs semantic search in ChromaDB
   - Retrieves most relevant code chunks
   - Constructs prompt with code context
   - Generates answer using OpenAI LLM

## Examples

### Example 1: Analyze a Local Project
```bash
# Ingest your project
npm run dev -- ingest --local ./my-project

# Ask questions
npm run dev -- ask "What API endpoints are available?"
npm run dev -- ask "How is authentication implemented?"
```

### Example 2: Learn from a GitHub Repo
```bash
# Ingest a popular library
npm run dev -- ingest --github https://github.com/expressjs/express

# Ask questions
npm run dev -- ask "How does middleware work?"
npm run dev -- ask "What are the main routing functions?"
```

### Example 3: Quick File Analysis
```bash
# Ingest a single file
npm run dev -- ingest --url https://raw.githubusercontent.com/user/repo/main/utils.js

# Ask about it
npm run dev -- ask "What utility functions are available?"
```

## Supported Languages

JavaScript, TypeScript, Python, Java, Go, Rust, C/C++, Ruby, PHP, Swift, Kotlin, Scala, Bash, SQL, CSS, HTML, Vue, Markdown, JSON, YAML

## Limitations

- GitHub API rate limits: 60 requests/hour (unauthenticated), 5000/hour (with token)
- Large repositories may take several minutes to ingest
- Chunking quality depends on code structure and formatting
- Best results with well-documented code

## Troubleshooting

**ChromaDB connection error:**
```bash
docker run -p 8000:8000 chromadb/chroma
```

**GitHub rate limit:**
- Add `GITHUB_TOKEN` to `.env` file
- Use a personal access token with `repo` scope

**OpenAI API errors:**
- Verify your `OPENAI_API_KEY` is valid
- Check your API usage limits

## License

MIT

## Contributing

Pull requests are welcome! For major changes, please open an issue first to discuss what you would like to change.
