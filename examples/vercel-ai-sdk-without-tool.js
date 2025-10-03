import { anthropic } from '@ai-sdk/anthropic';
import { generateText, experimental_createMCPClient, stepCountIs } from 'ai';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { PipedreamClient } from '@pipedream/sdk';
import 'dotenv/config';
import dotenv from 'dotenv';

dotenv.config();

// Environment variables
const PIPEDREAM_CLIENT_ID = process.env.PIPEDREAM_CLIENT_ID;
const PIPEDREAM_CLIENT_SECRET = process.env.PIPEDREAM_CLIENT_SECRET;
const PIPEDREAM_PROJECT_ID = process.env.PIPEDREAM_PROJECT_ID';
const PIPEDREAM_ENVIRONMENT = process.env.PIPEDREAM_ENVIRONMENT || 'development';


async function runSimpleAISDK() {

  // Initialize Pipedream SDK client
  const pd = new PipedreamClient({
    projectEnvironment: PIPEDREAM_ENVIRONMENT,
    clientId: PIPEDREAM_CLIENT_ID,
    clientSecret: PIPEDREAM_CLIENT_SECRET,
    projectId: PIPEDREAM_PROJECT_ID
  });

  console.log()


  // Get access token for MCP authentication
  const accessToken = await pd.rawAccessToken;
  const externalUserId = 'local-dev-user';
  const appSlug = 'notion'; // The app you want to use

  const userQuery = 'Find my most recent Notion page and summarize it';
  console.log(`💬 User query: "${userQuery}"\n`);

  try {
    const result = await generateText({
      model: anthropic('claude-sonnet-4-20250514'),
      messages: [
        {
          role: 'user',
          content: userQuery
        }
      ],
      maxTokens: 100
    });

    console.log('✅ Response received:\n');
    console.log('🤖 AI Response:', result.text);

    console.log('\n📊 Usage:');
    console.log(`  Prompt tokens: ${result.usage.promptTokens}`);
    console.log(`  Completion tokens: ${result.usage.completionTokens}`);
    console.log(`  Total tokens: ${result.usage.totalTokens}`);

  } catch (error) {
    console.error('\n❌ Error:', error.message);
    if (error.response) {
      console.error('Response data:', error.response.data);
    }
  }
}

// Run the example
runSimpleAISDK().catch(console.error);
