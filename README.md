# Agent TARS with GPT-5 Support

A collection of tools and patches to enable Agent TARS CLI to work with OpenAI's GPT-5 models.

## Overview

Agent TARS is a multimodal AI agent stack from ByteDance. This repository contains patches and helper scripts to make it compatible with GPT-5's API requirements.

## Files

- `agent-tars-openai.sh` - Helper script to run Agent TARS with OpenAI models
- `patch-agent-tars.js` - Patches Agent TARS core to support GPT-5 parameter requirements
- `gpt5-proxy-server.js` - Proxy server that translates API parameters for GPT-5 compatibility
- `playwright-test-gpt5.js` - Automated test script for verifying the integration

## GPT-5 Compatibility

GPT-5 requires different API parameters than GPT-4:
- Uses `max_completion_tokens` instead of `max_tokens`
- Only supports `temperature=1` (no other values)
- Includes optional `reasoning_effort` parameter

## Setup

1. Install Agent TARS:
```bash
npm install -g @agent-tars/cli
```

2. Set your OpenAI API key:
```bash
export OPENAI_API_KEY='your-api-key-here'
```

3. Apply the patch (optional):
```bash
node patch-agent-tars.js
```

4. Run Agent TARS with GPT-5:
```bash
./agent-tars-openai.sh start gpt-5
```

## Available Models

- gpt-5
- gpt-5-mini
- gpt-5-nano
- gpt-4o (recommended for stability)
- gpt-4o-mini
- gpt-4-turbo
- gpt-3.5-turbo

## Usage Examples

### Interactive UI
```bash
./agent-tars-openai.sh start gpt-5
```

### Direct Request
```bash
./agent-tars-openai.sh request gpt-5 "Help me write a Python script"
```

### Silent Mode
```bash
./agent-tars-openai.sh silent gpt-5 "List all files in current directory"
```

## Proxy Server (Alternative Approach)

If patching doesn't work, you can use the proxy server:

```bash
node gpt5-proxy-server.js
```

Then configure Agent TARS to use the proxy:
```bash
agent-tars start \
  --model.provider openai \
  --model.id gpt-5 \
  --model.baseURL http://localhost:8001 \
  --model.apiKey "your-key"
```

## Testing

Run the Playwright test to verify the integration:

```bash
npm install playwright
node playwright-test-gpt5.js
```

## License

Agent TARS is licensed under Apache License 2.0 by ByteDance.

## Note

GPT-5 was released in August 2025. Make sure you have access to the GPT-5 API through your OpenAI account.