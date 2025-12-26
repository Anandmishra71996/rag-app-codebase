#!/bin/bash

# Demo script for AI Codebase RAG
# This will ingest a sample repository and run example queries

echo "🚀 AI Codebase RAG - Demo"
echo "========================="
echo ""

# Check if ChromaDB is running
if ! curl -s http://localhost:8000/api/v1/heartbeat > /dev/null 2>&1; then
    echo "❌ ChromaDB is not running!"
    echo ""
    echo "Please start ChromaDB first:"
    echo "  docker run -p 8000:8000 chromadb/chroma"
    echo ""
    exit 1
fi

echo "✓ ChromaDB is running"
echo ""

# Demo with a small, well-known repository
DEMO_REPO="https://github.com/sindresorhus/is"
echo "📥 Ingesting demo repository: $DEMO_REPO"
echo "   (This is a small utility library - perfect for testing)"
echo ""

npm run dev -- ingest --github "$DEMO_REPO"

if [ $? -ne 0 ]; then
    echo ""
    echo "❌ Ingestion failed. Please check the error messages above."
    exit 1
fi

echo ""
echo "✅ Ingestion complete!"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "🤔 Now let's ask some questions..."
echo ""

# Example questions
QUESTIONS=(
    "What does this library do?"
    "What functions are available for type checking?"
    "How do I check if a value is a string?"
    "What are all the exported functions?"
)

for QUESTION in "${QUESTIONS[@]}"; do
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo "❓ Question: $QUESTION"
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo ""
    
    npm run dev -- ask "$QUESTION"
    
    echo ""
    echo "Press Enter to continue to next question..."
    read
done

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🎉 Demo complete!"
echo ""
echo "Try your own questions:"
echo "  npm run dev -- ask \"your question here\""
echo ""
echo "Ingest your own codebase:"
echo "  npm run dev -- ingest --local /path/to/project"
echo "  npm run dev -- ingest --github https://github.com/user/repo"
echo ""
