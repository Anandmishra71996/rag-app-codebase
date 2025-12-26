#!/bin/bash

echo "🔍 AI Codebase RAG - Setup Verification"
echo "========================================"
echo ""

# Check Node.js
echo "📦 Checking Node.js..."
if command -v node &> /dev/null; then
    echo "✓ Node.js $(node --version) installed"
else
    echo "✗ Node.js not found. Please install Node.js 18+"
    exit 1
fi

# Check npm
echo "📦 Checking npm..."
if command -v npm &> /dev/null; then
    echo "✓ npm $(npm --version) installed"
else
    echo "✗ npm not found"
    exit 1
fi

# Check dependencies
echo ""
echo "📦 Checking dependencies..."
if [ -d "node_modules" ]; then
    echo "✓ Dependencies installed"
else
    echo "✗ Dependencies not installed. Run: npm install"
    exit 1
fi

# Check .env file
echo ""
echo "⚙️  Checking configuration..."
if [ -f ".env" ]; then
    echo "✓ .env file exists"
    
    if grep -q "OPENAI_API_KEY=sk-" .env; then
        echo "✓ OpenAI API key configured"
    else
        echo "⚠️  OpenAI API key not set in .env file"
        echo "   Edit .env and add: OPENAI_API_KEY=sk-your-key"
    fi
    
    if grep -q "GITHUB_TOKEN=ghp_" .env; then
        echo "✓ GitHub token configured"
    else
        echo "ℹ️  GitHub token not set (optional, but recommended)"
    fi
else
    echo "✗ .env file not found. Run: cp .env.example .env"
    exit 1
fi

# Check if TypeScript is built
echo ""
echo "🔨 Checking build..."
if [ -d "dist" ]; then
    echo "✓ Project built (dist/ folder exists)"
else
    echo "ℹ️  Project not built yet. Run: npm run build"
fi

# Check ChromaDB
echo ""
echo "🗄️  Checking ChromaDB..."
if curl -s http://localhost:8000/api/v1/heartbeat > /dev/null 2>&1; then
    echo "✓ ChromaDB is running on port 8000"
else
    echo "✗ ChromaDB not running"
    echo "   Start with: docker run -p 8000:8000 chromadb/chroma"
    echo "   Or with pip: chroma run --path ./chroma_data --port 8000"
fi

# Check Docker (optional)
echo ""
echo "🐳 Checking Docker (optional)..."
if command -v docker &> /dev/null; then
    echo "✓ Docker $(docker --version | cut -d' ' -f3 | tr -d ',') installed"
else
    echo "ℹ️  Docker not found (needed for easy ChromaDB setup)"
fi

echo ""
echo "========================================"
echo "✨ Setup verification complete!"
echo ""
echo "Next steps:"
echo "1. Make sure ChromaDB is running"
echo "2. Configure your .env file with API keys"
echo "3. Run: npm run dev -- ingest --github <repo-url>"
echo "4. Run: npm run dev -- ask \"your question\""
echo ""
echo "See QUICKSTART.md for detailed instructions"
