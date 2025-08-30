const { chromium } = require('playwright');

(async () => {
    console.log('🚀 Testing Agent TARS GPT-5 Integration\n');
    
    const browser = await chromium.launch({ 
        headless: true // Run headless for automated testing
    });
    
    const context = await browser.newContext();
    const page = await context.newPage();
    
    // Enable console logging
    page.on('console', msg => {
        if (msg.type() === 'error') {
            console.log('❌ Browser Console Error:', msg.text());
        }
    });
    
    // Monitor network requests
    page.on('request', request => {
        if (request.url().includes('/api/') || request.url().includes('chat')) {
            console.log('→ Request:', request.method(), request.url());
        }
    });
    
    page.on('response', response => {
        if (response.url().includes('/api/') || response.url().includes('chat')) {
            console.log('← Response:', response.status(), response.url());
            if (response.status() >= 400) {
                response.text().then(text => {
                    console.log('   Error body:', text.substring(0, 200));
                }).catch(() => {});
            }
        }
    });
    
    try {
        console.log('📍 Navigating to http://localhost:8888...');
        await page.goto('http://localhost:8888', { 
            waitUntil: 'networkidle',
            timeout: 10000 
        });
        console.log('✅ Page loaded\n');
        
        // Take screenshot
        await page.screenshot({ path: 'agent-tars-loaded.png' });
        console.log('📸 Screenshot saved: agent-tars-loaded.png\n');
        
        // Find input field
        const selectors = [
            'textarea[placeholder*="message"]',
            'textarea[placeholder*="type"]',
            'textarea[placeholder*="ask"]',
            'input[type="text"][placeholder*="message"]',
            'textarea',
            'input[type="text"]'
        ];
        
        let inputField = null;
        for (const selector of selectors) {
            const element = page.locator(selector).first();
            if (await element.count() > 0) {
                inputField = element;
                console.log('✅ Found input field:', selector);
                break;
            }
        }
        
        if (inputField) {
            // Type test message
            const testMessage = 'Hello GPT-5! What model are you?';
            console.log(`\n📝 Typing: "${testMessage}"`);
            await inputField.fill(testMessage);
            
            // Find send button
            const buttonSelectors = [
                'button[type="submit"]',
                'button:has-text("Send")',
                'button:has-text("Submit")',
                'button[aria-label*="send"]',
                'button'
            ];
            
            let sendButton = null;
            for (const selector of buttonSelectors) {
                const btn = page.locator(selector).first();
                if (await btn.count() > 0) {
                    sendButton = btn;
                    console.log('✅ Found send button:', selector);
                    break;
                }
            }
            
            if (sendButton) {
                console.log('🔘 Clicking send button...\n');
                await sendButton.click();
            } else {
                console.log('⌨️ No send button found, pressing Enter...\n');
                await inputField.press('Enter');
            }
            
            // Wait for response
            console.log('⏳ Waiting for response...');
            await page.waitForTimeout(5000);
            
            // Check for errors
            const errorSelectors = ['.error', '[class*="error"]', '[role="alert"]'];
            for (const selector of errorSelectors) {
                const errors = await page.locator(selector).all();
                for (const error of errors) {
                    const text = await error.textContent();
                    if (text) {
                        console.log('⚠️ Error found:', text);
                    }
                }
            }
            
            // Take final screenshot
            await page.screenshot({ path: 'agent-tars-after-message.png' });
            console.log('\n📸 Final screenshot: agent-tars-after-message.png');
            
        } else {
            console.log('❌ No input field found!');
            
            // Log page structure
            const bodyText = await page.textContent('body');
            console.log('\nPage content:', bodyText.substring(0, 500));
        }
        
    } catch (error) {
        console.error('\n❌ Test error:', error.message);
        await page.screenshot({ path: 'agent-tars-error.png' });
    } finally {
        await browser.close();
        console.log('\n✅ Test completed');
    }
})();