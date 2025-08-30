#!/usr/bin/env node

/**
 * Patch Agent TARS to support GPT-5
 * This script modifies the Agent TARS core to use max_completion_tokens for GPT-5 models
 */

const fs = require('fs');
const path = require('path');

const CORE_FILE = '/Users/iangreenberg/.nvm/versions/node/v24.3.0/lib/node_modules/@agent-tars/cli/node_modules/@agent-tars/core/dist/index.js';

console.log('Patching Agent TARS for GPT-5 compatibility...');

// Read the file
let content = fs.readFileSync(CORE_FILE, 'utf8');

// Save backup
const backupFile = CORE_FILE + '.backup';
if (!fs.existsSync(backupFile)) {
    fs.writeFileSync(backupFile, content);
    console.log('✓ Backup created:', backupFile);
}

// Patch 1: Modify the main request options setting
content = content.replace(
    'requestOptions.max_tokens = this.maxTokens;',
    `// GPT-5 compatibility patch
    if (resolvedModel.model && (resolvedModel.model.includes('gpt-5') || resolvedModel.model.includes('gpt-4.1'))) {
        requestOptions.max_completion_tokens = this.maxTokens;
        console.log('[GPT-5 Patch] Using max_completion_tokens instead of max_tokens');
    } else {
        requestOptions.max_tokens = this.maxTokens;
    }`
);

// Patch 2: Modify the JSON response format request
content = content.replace(
    'max_tokens: 25,',
    `max_tokens: 25, max_completion_tokens: 25, // GPT-5 compatibility`
);

// Patch 3: Modify the general max_tokens parameters
content = content.replace(
    /max_tokens: maxTokens \?\? void 0,/g,
    `max_tokens: maxTokens ?? void 0,
                    max_completion_tokens: maxTokens ?? void 0, // GPT-5 compatibility`
);

// Patch 4: Modify body max_tokens
content = content.replace(
    'max_tokens: body.max_tokens ?? void 0,',
    `max_tokens: body.max_tokens ?? void 0,
                    max_completion_tokens: body.max_tokens ?? body.max_completion_tokens ?? void 0, // GPT-5 compatibility`
);

// Write the patched file
fs.writeFileSync(CORE_FILE, content);

console.log('✓ Agent TARS patched successfully!');
console.log('\nPatches applied:');
console.log('  1. Main request options now support max_completion_tokens for GPT-5');
console.log('  2. JSON response format requests support both parameters');
console.log('  3. General max_tokens parameters duplicated as max_completion_tokens');
console.log('  4. Body parameters support both max_tokens and max_completion_tokens');
console.log('\nNow you can run Agent TARS with GPT-5!');