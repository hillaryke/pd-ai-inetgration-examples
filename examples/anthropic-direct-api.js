import Anthropic from "@anthropic-ai/sdk";
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { PipedreamClient } from '@pipedream/sdk';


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

  const anthropic = new Anthropic();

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
  const mcpClient = new Client({ name: "mcp-client-v1", version: "1.0.0" });
  await mcpClient.connect(transport);

  const toolsResult = await mcpClient.listTools();
  const tools = toolsResult.tools.map((tool) => {
    return {
      name: tool.name,
      description: tool.description,
      input_schema: tool.inputSchema,
    }
  });

  const messages = [
    {
      role: 'user',
      content: 'List my upcoming calendar events for the next 7 days given today is october 3 2025',
    },
  ];


  try {
    // Generate response with tools available from MCP
    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-5',
      max_tokens: 1024,
      system: "You are a helpful assistant that can use Pipedream tools to help users with their tasks.",
      // Convert UI messages (with parts) into model messages required by generateText
      messages: messages,
      tools: tools, // Automatically loads all available tools
    });

    console.log('AI Response:', response);
  } finally {
    // Clean up MCP client
    await mcpClient.close();
  }
}

// Run the example
runAIWithMCP().catch(console.error);