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
      messages: messages,
      tools: tools, // Automatically loads all available tools
    });

    console.log('🤖 Initial Claude response:');
    console.log('ID:', response.id);
    console.log('Role:', response.role);
    console.log('Model:', response.model);
    console.log('Stop reason:', response.stop_reason);
    console.log('Usage:', response.usage);
    console.log('Content:', JSON.stringify(response.content, null, 2));

    // Check if Claude wants to use any tools
    if (response.content && response.content.some(block => block.type === 'tool_use')) {
      console.log('\n🔧 Claude wants to use tools!');
      
      // Process each tool use
      for (const block of response.content) {
        if (block.type === 'tool_use') {
          console.log(`\n📞 Calling tool: ${block.name}`);
          console.log(`📝 Tool ID: ${block.id}`);
          console.log(`📝 Input:`, JSON.stringify(block.input, null, 2));
          
          // Call the MCP tool
          const toolResult = await mcpClient.callTool({
            name: block.name,
            arguments: block.input
          });
          
          console.log(`✅ Tool result:`, JSON.stringify(toolResult, null, 2));
          
          // Send the tool result back to Claude
          const followUpResponse = await anthropic.messages.create({
            model: 'claude-sonnet-4-5',
            max_tokens: 1024,
            system: "You are a helpful assistant that can use Pipedream tools to help users with their tasks.",
            messages: [
              ...messages,
              {
                role: 'assistant',
                content: response.content
              },
              {
                role: 'user',
                content: [
                  {
                    type: 'tool_result',
                    tool_use_id: block.id,
                    content: JSON.stringify(toolResult)
                  }
                ]
              }
            ],
            tools: tools
          });

          console.log('\n🎯 Final response with tool results:');
          console.log('ID:', followUpResponse.id);
          console.log('Role:', followUpResponse.role);
          console.log('Model:', followUpResponse.model);
          console.log('Stop reason:', followUpResponse.stop_reason);
          console.log('Usage:', followUpResponse.usage);
          console.log('Content:', JSON.stringify(followUpResponse.content, null, 2));
        }
      }
    } else {
      console.log('\n💭 Claude responded without using tools');
    }

  } finally {
    // Clean up MCP client
    await mcpClient.close();
  }
}

// Run the example
runAIWithMCP().catch(console.error);