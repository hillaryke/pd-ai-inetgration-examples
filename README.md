# AI SDK + Pipedream MCP Demo

Simple demos showing Pipedream MCP integration with:
- ✅ **Vercel AI SDK** + GPT-4o (`vercel-ai-sdk-tool.js`) - **Working!**
- ✅ **Anthropic SDK** + Claude Sonnet 4 (`anthropic-demo.js`) - **Working!**
- ✅ **Anthropic Direct API** + Claude Sonnet 4.5 (`anthropic-direct-api.js`) - **Working!**
- ✅ **OpenAI SDK** + GPT-5 (`openai-demo.js`) - **Working!**

**TL;DR:** All SDKs now support MCP integration with Pipedream!

## Comparison

| SDK | Status | Command | Notes |
|-----|--------|---------|-------|
| **Vercel AI SDK** | ✅ Working | `npm run start:vercel-ai-sdk` | Uses `experimental_createMCPClient` - recommended! |
| **Anthropic SDK** | ✅ Working | `npm run start:anthropic` | Uses `mcp_servers` with beta API |
| **Anthropic Direct API** | ✅ Working | `npm run start:anthropic-direct` | Uses native tool use with MCP client |
| **OpenAI SDK** | ✅ Working | `npm run start:openai` | Uses `responses.create` with MCP tools |

## Setup

1. Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

2. Fill in your credentials in `.env`:
- `PIPEDREAM_CLIENT_ID` - Your Pipedream client ID
- `PIPEDREAM_CLIENT_SECRET` - Your Pipedream client secret
- `PIPEDREAM_PROJECT_ID` - Your Pipedream project ID
- `PIPEDREAM_ENVIRONMENT` - development or production (default: development)
- `ANTHROPIC_API_KEY` - Your Anthropic API key (for Vercel AI SDK demo)
- `OPENAI_API_KEY` - Your OpenAI API key (for OpenAI SDK demo)

3. Install dependencies (already done):
```bash
npm install
```

## Run

### Vercel AI SDK Demo (GPT-4o)

```bash
npm run start:vercel-ai-sdk
```

This runs the Vercel AI SDK example that:
1. Connects to Pipedream MCP with Google Calendar app
2. Uses GPT-4o to process the query
3. Automatically calls available MCP tools
4. Shows the tool calls, results, and usage stats

### Anthropic SDK Demo (Claude Sonnet 4)

```bash
npm run start:anthropic
```

This demo shows Anthropic's native MCP support using the `mcp_servers` parameter:
1. Connects to Pipedream MCP with Notion app
2. Uses Claude Sonnet 4 to process the query
3. Automatically calls available MCP tools
4. Shows the tool calls and results

### Anthropic Direct API Demo (Claude Sonnet 4.5)

```bash
npm run start:anthropic-direct
```

This demo shows Anthropic's direct API with manual tool handling:
1. Connects to Pipedream MCP with Google Calendar app
2. Uses Claude Sonnet 4.5 with native tool use
3. Manually handles tool calls and responses
4. Shows detailed logging of the conversation flow

### OpenAI SDK Demo (GPT-5)

```bash
npm run start:openai
```

This demo shows OpenAI's MCP support using the `responses.create` API:
1. Connects to Pipedream MCP with Notion app
2. Uses GPT-5 to process the query
3. Automatically calls available MCP tools
4. Shows the tool calls and results

**Note:** To get actual data back, the user (`local-dev-user`) needs to connect their Google Calendar account via Pipedream Connect. The demos will still work and show that tools are being called even without a connected account.

## How it works

### Vercel AI SDK Approach (`vercel-ai-sdk-tool.js`)
Uses:
- `@ai-sdk/openai` - OpenAI provider for AI SDK
- `ai` - Vercel AI SDK with `experimental_createMCPClient`
- `@modelcontextprotocol/sdk` - MCP transport
- `@pipedream/sdk` - Pipedream authentication

The key is `experimental_createMCPClient` which automatically:
- Converts MCP tools to AI SDK format
- Handles tool execution
- Returns results to the LLM

No manual tool conversion needed!

### Anthropic SDK Approach (`anthropic-demo.js`)
Uses Anthropic's native MCP support:
- Pass MCP server URL and headers directly in the `mcp_servers` array
- No need for SDK wrappers or tool conversion
- Uses the `beta.messages.create` API with `mcp_servers` parameter

The Anthropic SDK now supports MCP through the beta API with `mcp_servers` parameter.

### Anthropic Direct API Approach (`anthropic-direct-api.js`)
Uses Anthropic's direct API with manual tool handling:
- Manually defines tools from MCP server
- Handles tool calls and responses in conversation flow
- Uses the standard `messages.create` API with `tools` parameter
- Provides detailed logging of the entire conversation

This approach gives you full control over the tool calling process and conversation flow.

### OpenAI SDK Approach (`openai-demo.js`)
Uses OpenAI's MCP support:
- Pass MCP server URL and headers directly in the `tools` array
- Uses the `responses.create` API with MCP tools
- OpenAI handles the MCP protocol natively

The OpenAI SDK now supports MCP through the `responses.create` API with `type: 'mcp'` tools.

## What the demos demonstrate

✅ **Successfully shows:**
- Creating MCP client with Pipedream authentication
- Loading tools from Pipedream (Google Calendar, Notion, etc.)
- LLM automatically choosing the right tools
- Tools being called by the AI SDKs
- Complete integration between all three SDKs and MCP

📝 **Output shows:**
- Available tools are loaded
- Tools are called with appropriate names and parameters
- Complete end-to-end flow works for all SDKs

💡 **To get actual data:**
- User needs to connect their accounts via Pipedream Connect
- Google Calendar demo works with connected calendar
- Notion demo works with connected Notion workspace
- All demos show tool calls even without connected accounts
