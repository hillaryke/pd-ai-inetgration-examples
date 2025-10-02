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
const PIPEDREAM_PROJECT_ID = process.env.PIPEDREAM_PROJECT_ID || 'proj_e5sjmL3';
const PIPEDREAM_ENVIRONMENT = process.env.PIPEDREAM_ENVIRONMENT || 'development';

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
  const externalUserId = 'local-dev-user';
  const appSlug = 'google_calendar'; // The app you want to use

  console.log('🚀 Initializing Pipedream MCP with Claude Sonnet 4...');
  console.log(`📱 Using app: ${appSlug}`);
  console.log(`👤 User ID: ${externalUserId}\n`);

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

  console.log('✅ MCP client created successfully\n');

  // Get available tools
  const tools = await mcpClient.tools();
  console.log(`🔧 Available tools: ${Object.keys(tools).length}`);
  console.log(`   Tools: ${Object.keys(tools).join(', ')}\n`);

  const userQuery = 'Get my upcoming events for the next 2 days';
  console.log(`💬 User query: "${userQuery}"\n`);

  try {
    // Generate response with tools available from MCP
    const result = await generateText({
      model: anthropic('claude-sonnet-4-20250514'),
      messages: [
        {
          role: 'system',
          content: 'You are a helpful assistant that can use Pipedream tools to help users with their tasks. You MUST use the available tools to complete user requests - do not just explain what you would do.'
        },
        {
          role: 'user',
          content: userQuery
        }
      ],
      tools, // Use the tools we already fetched
      maxSteps: 5, // Allow up to 5 tool-call steps
    });

    console.log('🤖 AI Response:', result.text);
    console.log('\n---\n');

    // Log any tool calls that were made
    if (result.steps && result.steps.length > 1) {
      console.log(`🔧 Tool calls made (${result.steps.length - 1} step(s)):\n`);

      result.steps.forEach((step, index) => {
        if (index === 0) return; // Skip initial step

        if (step.toolCalls && step.toolCalls.length > 0) {
          step.toolCalls.forEach((toolCall) => {
            console.log(`  ${index}. ${toolCall.toolName}`);
            console.log(`     Input: ${JSON.stringify(toolCall.args, null, 2)}`);
          });
        }

        if (step.toolResults && step.toolResults.length > 0) {
          step.toolResults.forEach((toolResult) => {
            console.log(`     Result: ${JSON.stringify(toolResult.result, null, 2).substring(0, 200)}...`);
          });
        }
        console.log('');
      });
    }

    console.log('\n📊 Usage:');
    console.log(`  Prompt tokens: ${result.usage.promptTokens}`);
    console.log(`  Completion tokens: ${result.usage.completionTokens}`);
    console.log(`  Total tokens: ${result.usage.totalTokens}`);

  } finally {
    // Clean up MCP client
    await mcpClient.close();
    console.log('\n✅ MCP client closed');
  }
}

// Run the example
runAIWithMCP().catch(console.error);
