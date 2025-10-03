import { openai } from '@ai-sdk/openai';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { PipedreamClient } from '@pipedream/sdk';
import { convertToModelMessages, experimental_createMCPClient, generateText, stepCountIs } from 'ai';

import dotenv from 'dotenv';
import 'dotenv/config';

dotenv.config();

// Environment variables
const PIPEDREAM_CLIENT_ID = process.env.PIPEDREAM_CLIENT_ID;
const PIPEDREAM_CLIENT_SECRET = process.env.PIPEDREAM_CLIENT_SECRET;
const PIPEDREAM_PROJECT_ID = process.env.PIPEDREAM_PROJECT_ID;
const PIPEDREAM_ENVIRONMENT = process.env.PIPEDREAM_ENVIRONMENT;

async function runAIWithMCP() {
  // Initialize Pipedream SDK client
  const pd = new PipedreamClient({
    projectEnvironment: PIPEDREAM_ENVIRONMENT,
    clientId: PIPEDREAM_CLIENT_ID,
    clientSecret: PIPEDREAM_CLIENT_SECRET,
    projectId: PIPEDREAM_PROJECT_ID
  });

  // Get access token for MCP authentication
  const accessToken = await pd.rawAccessToken;
  const externalUserId = 'local-dev-user'; // Your user's unique ID
  const appSlug = 'google_calendar'; // The app you want to use

  // Create MCP transport with authentication headers
  const transport = new StreamableHTTPClientTransport(
    new URL('https://remote.mcp.pipedream.net'),
    {
      requestInit: {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'x-pd-project-id': PIPEDREAM_PROJECT_ID,
          'x-pd-environment': PIPEDREAM_ENVIRONMENT,
          'x-pd-external-user-id': externalUserId,
          'x-pd-app-slug': appSlug,
        }
      }
    }
  );

  // Create MCP client using AI SDK
  const mcpClient = await experimental_createMCPClient({
    transport,
  });

  const messages = [
    {
      id: 'system-1',
      role: 'system',
      parts: [
        { type: 'text', text: 'You are a helpful assistant that can use Pipedream tools to help users with their tasks.' },
      ],
    },
    {
      id: 'user-1',
      role: 'user',
      parts: [
        { type: 'text', text: 'List my upcoming calendar events for the next 7 days given today is october 3 2025' },
      ],
    },
  ];

  try {
    // Generate response with tools available from MCP
    const result = await generateText({
      model: openai('gpt-4o'),
      // Convert UI messages (with parts) into model messages required by generateText
      messages: convertToModelMessages(messages),
      tools: await mcpClient.tools(), // Automatically loads all available tools
      stopWhen: stepCountIs(5), // Equivalent to allowing up to 5 tool-call steps
    });

    console.log('AI Response:', result.text);
    
    // Log any tool calls that were made
    if (result.toolCalls.length > 0) {
      console.log('\nTool calls made:');
      result.toolCalls.forEach((toolCall, index) => {
        console.log(`${index + 1}. ${toolCall.toolName}`);
        console.log(`   Input: ${JSON.stringify(toolCall.input, null, 2)}`);
      });
      
      console.log('\nTool results:');
      result.toolResults.forEach((toolResult, index) => {
        console.log(`${index + 1}. ${JSON.stringify(toolResult.output, null, 2)}`);
      });
    }
  } finally {
    // Clean up MCP client
    await mcpClient.close();
  }
}

// Run the example
runAIWithMCP().catch(console.error);