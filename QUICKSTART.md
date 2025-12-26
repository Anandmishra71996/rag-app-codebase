# Quick Start Guide

## Step 1: Install Dependencies
```bash
npm install
```

## Step 2: Configure Environment
Edit the `.env` file and add your OpenAI API key:
```env
OPENAI_API_KEY=sk-your-openai-api-key-here
GITHUB_TOKEN=ghp_your-github-token-here  # Optional
```

## Step 3: Start ChromaDB
Using Docker:
```bash
docker run -p 8000:8000 chromadb/chroma
```

Or using pip:
```bash
pip install chromadb
chroma run --path ./chroma_data --port 8000
```

## Step 4: Ingest a Codebase

### Option A: Local Project
```bash
npm run dev -- ingest --local /path/to/your/project
# Example
npm run dev -- ingest --local ./src
```

### Option B: GitHub Repository
```bash
npm run dev -- ingest --github https://github.com/owner/repo
# Examples
npm run dev -- ingest --github https://github.com/expressjs/express
npm run dev -- ingest --github https://github.com/vercel/next.js --branch canary
```

### Option C: Direct File URL
```bash
npm run dev -- ingest --url https://raw.githubusercontent.com/user/repo/main/file.js
```

## Step 5: Ask Questions
```bash
npm run dev -- ask "Your question here"

# Examples
npm run dev -- ask "How does authentication work?"
npm run dev -- ask "What are the main API endpoints?"
npm run dev -- ask "Explain the database schema"
npm run dev -- ask "How is error handling implemented?" --top-k 10
```

## Common Commands

```bash
# Build for production
npm run build

# Run built version
npm start

# Development mode
npm run dev

# Ingest with specific branch
npm run dev -- ingest --github <url> --branch develop

# Query with more results
npm run dev -- ask "question" --top-k 10 --min-similarity 0.7
```

## Example Workflow

```bash
# 1. Start ChromaDB in one terminal
docker run -p 8000:8000 chromadb/chroma

# 2. In another terminal, ingest a repo
cd ai-codebase-rag
npm run dev -- ingest --github https://github.com/lodash/lodash

# 3. Wait for ingestion to complete, then ask questions
npm run dev -- ask "What utility functions are available for arrays?"
npm run dev -- ask "How does debounce work?"
npm run dev -- ask "Show me string manipulation functions"
```

## Troubleshooting

**Error: ChromaDB not running**
```bash
# Start ChromaDB
docker run -p 8000:8000 chromadb/chroma
```

**Error: OPENAI_API_KEY not set**
```bash
# Edit .env file and add your key
nano .env
```

**Error: GitHub rate limit**
```bash
# Add GitHub token to .env
GITHUB_TOKEN=ghp_your_token_here
```

## Tips

- For large repositories, ingestion may take several minutes
- Use `--top-k` to retrieve more context (default: 5)
- Use `--min-similarity` to filter less relevant results (default: 0.5)
- GitHub token increases rate limit from 60 to 5000 requests/hour
- ChromaDB data persists between runs (stored in container)
