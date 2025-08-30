#!/bin/bash

# Agent TARS with OpenAI GPT Support
# Make sure to set your OpenAI API key first

# Check if OPENAI_API_KEY is set
if [ -z "$OPENAI_API_KEY" ]; then
    echo "Please set your OpenAI API key first:"
    echo "export OPENAI_API_KEY='your-api-key-here'"
    echo ""
    echo "Get your API key from: https://platform.openai.com/api-keys"
    exit 1
fi

# Function to run Agent TARS with OpenAI GPT
run_agent_tars() {
    local model="${1:-gpt-4o}"
    
    echo "Starting Agent TARS with OpenAI $model..."
    echo "----------------------------------------"
    
    agent-tars start \
        --model.provider openai \
        --model.id "$model" \
        --model.apiKey "$OPENAI_API_KEY" \
        --stream \
        --debug
}

# Function to run a direct request
run_request() {
    local model="${1:-gpt-4o}"
    local prompt="${2:-Hello, how can you help me today?}"
    
    echo "Sending request to OpenAI $model..."
    
    # Create request body
    local body='{"messages":[{"role":"user","content":"'"$prompt"'"}]}'
    
    agent-tars request \
        --provider openai \
        --model "$model" \
        --apiKey "$OPENAI_API_KEY" \
        --body "$body" \
        --stream
}

# Function to run in silent mode
run_silent() {
    local model="${1:-gpt-4o}"
    local task="${2:-What can you help me with?}"
    
    agent-tars run "$task" \
        --model.provider openai \
        --model.id "$model" \
        --model.apiKey "$OPENAI_API_KEY" \
        --quiet
}

# Parse command line arguments
case "$1" in
    "start")
        run_agent_tars "${2:-gpt-4o}"
        ;;
    "request")
        run_request "${2:-gpt-4o}" "$3"
        ;;
    "silent")
        run_silent "${2:-gpt-4o}" "$3"
        ;;
    *)
        echo "Agent TARS with OpenAI GPT Support"
        echo ""
        echo "Usage: ./agent-tars-openai.sh [command] [model] [prompt]"
        echo ""
        echo "Commands:"
        echo "  start [model]         - Start interactive UI (default: gpt-4o)"
        echo "  request [model] [prompt] - Send direct request"
        echo "  silent [model] [task] - Run in silent mode"
        echo ""
        echo "Available models:"
        echo "  - gpt-4o (recommended)"
        echo "  - gpt-4o-mini"
        echo "  - gpt-4-turbo"
        echo "  - gpt-3.5-turbo"
        echo ""
        echo "Example:"
        echo "  ./agent-tars-openai.sh start gpt-4o"
        echo "  ./agent-tars-openai.sh request gpt-4o 'Help me write a Python script'"
        echo "  ./agent-tars-openai.sh silent gpt-4o 'List all files in current directory'"
        ;;
esac