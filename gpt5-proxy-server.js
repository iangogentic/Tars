#!/usr/bin/env node

/**
 * GPT-5 API Proxy Server
 * Translates max_tokens to max_completion_tokens for GPT-5 compatibility
 */

const http = require('http');
const https = require('https');
const url = require('url');

const OPENAI_API_KEY = process.env.OPENAI_API_KEY || 'YOUR_OPENAI_API_KEY';
const PROXY_PORT = 8001;
const OPENAI_BASE_URL = 'https://api.openai.com';

// GPT-5 models that require parameter translation
const GPT5_MODELS = ['gpt-5', 'gpt-5-mini', 'gpt-5-nano'];

function isGPT5Model(model) {
  return GPT5_MODELS.some(m => model && model.includes(m));
}

function translateRequest(body) {
  try {
    const data = JSON.parse(body);
    
    // Check if this is a GPT-5 model request
    if (isGPT5Model(data.model)) {
      // Translate max_tokens to max_completion_tokens
      if (data.max_tokens !== undefined) {
        data.max_completion_tokens = data.max_tokens;
        delete data.max_tokens;
        console.log(`[Proxy] Translated max_tokens (${data.max_completion_tokens}) to max_completion_tokens for GPT-5`);
      }
      
      // Add GPT-5 specific parameters if needed
      if (!data.reasoning_effort) {
        data.reasoning_effort = 'medium'; // Default reasoning effort
      }
    }
    
    return JSON.stringify(data);
  } catch (error) {
    console.error('[Proxy] Error translating request:', error);
    return body;
  }
}

const server = http.createServer((req, res) => {
  console.log(`[Proxy] ${req.method} ${req.url}`);
  
  // Set CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  
  // Handle preflight requests
  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }
  
  let body = '';
  
  req.on('data', chunk => {
    body += chunk.toString();
  });
  
  req.on('end', () => {
    // Parse the target URL
    const targetUrl = new URL(req.url, OPENAI_BASE_URL);
    
    // Translate request body for GPT-5 models
    const translatedBody = translateRequest(body);
    
    // Forward the request to OpenAI
    const options = {
      hostname: 'api.openai.com',
      port: 443,
      path: targetUrl.pathname + targetUrl.search,
      method: req.method,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': req.headers.authorization || `Bearer ${OPENAI_API_KEY}`,
        'Content-Length': Buffer.byteLength(translatedBody)
      }
    };
    
    // Handle streaming responses
    if (req.headers.accept && req.headers.accept.includes('text/event-stream')) {
      options.headers['Accept'] = 'text/event-stream';
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');
    }
    
    const proxyReq = https.request(options, (proxyRes) => {
      console.log(`[Proxy] Response status: ${proxyRes.statusCode}`);
      
      // Forward response headers
      Object.keys(proxyRes.headers).forEach(key => {
        res.setHeader(key, proxyRes.headers[key]);
      });
      
      res.writeHead(proxyRes.statusCode);
      
      // Stream the response
      proxyRes.pipe(res);
    });
    
    proxyReq.on('error', (error) => {
      console.error('[Proxy] Request error:', error);
      res.writeHead(502);
      res.end(JSON.stringify({ error: 'Proxy error', details: error.message }));
    });
    
    proxyReq.write(translatedBody);
    proxyReq.end();
  });
});

server.listen(PROXY_PORT, () => {
  console.log(`
╔════════════════════════════════════════════════════╗
║           GPT-5 API Proxy Server                    ║
║                                                      ║
║  Proxy running on: http://localhost:${PROXY_PORT}           ║
║  Target: ${OPENAI_BASE_URL}              ║
║                                                      ║
║  This proxy translates:                             ║
║  - max_tokens → max_completion_tokens for GPT-5     ║
║  - Adds reasoning_effort parameter                  ║
║                                                      ║
║  To use with Agent TARS:                           ║
║  agent-tars start \\                                ║
║    --model.provider openai \\                      ║
║    --model.id gpt-5 \\                             ║
║    --model.baseURL http://localhost:${PROXY_PORT} \\        ║
║    --model.apiKey "your-key"                       ║
╚════════════════════════════════════════════════════╝
  `);
});