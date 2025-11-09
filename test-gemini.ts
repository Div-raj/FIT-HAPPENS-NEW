// Test script for Gemini API - Run with: npx tsx test-gemini.ts
import 'dotenv/config';
import { generateMotivationalMessages } from './services/gemini.js';

async function testGemini() {
    console.log('🧪 Testing Gemini API...\n');
    console.log('API Key:', process.env.GEMINI_API_KEY ? '✅ Loaded' : '❌ Not found');
    console.log('Model: gemini-2.5-flash\n');
    
    if (!process.env.GEMINI_API_KEY) {
        console.error('❌ Error: GEMINI_API_KEY not found in environment variables.');
        console.log('Make sure you have a .env file with GEMINI_API_KEY set.');
        process.exit(1);
    }
    
    try {
        console.log('🔄 Generating motivational messages...\n');
        const messages = await generateMotivationalMessages();
        
        console.log('✅ Success! Generated motivational messages:\n');
        messages.forEach((msg, index) => {
            console.log(`  ${index + 1}. ${msg}`);
        });
        console.log('\n✨ Gemini API is working correctly!');
    } catch (error: any) {
        console.error('\n❌ Error testing Gemini API:');
        console.error(error.message || error);
        if (error.stack) {
            console.error('\nStack trace:');
            console.error(error.stack);
        }
        process.exit(1);
    }
}

testGemini();
