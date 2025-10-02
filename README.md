# AI SDK + Pipedream MCP Demo

Simple demo of Vercel AI SDK with Pipedream MCP integration using Claude Sonnet 4.

## Setup

1. Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

2. Fill in your credentials in `.env`:
- `PIPEDREAM_CLIENT_ID` - Your Pipedream client ID
- `PIPEDREAM_CLIENT_SECRET` - Your Pipedream client secret
- `PIPEDREAM_PROJECT_ID` - Your Pipedream project ID (default: proj_e5sjmL3)
- `PIPEDREAM_ENVIRONMENT` - development or production (default: development)
- `ANTHROPIC_API_KEY` - Your Anthropic API key

3. Install dependencies (already done):
```bash
npm install
```

## Run

```bash
npm start
```

This will run a simple example that:
1. Connects to Pipedream MCP with Google Calendar app
2. Uses Claude Sonnet 4 to process the query
3. Automatically calls available MCP tools (using `toolChoice: 'required'`)
4. Shows the tool calls, results, and usage stats

**Note:** To get actual data back, the user (`local-dev-user`) needs to connect their Google Calendar account via Pipedream Connect. The demo will still work and show that tools are being called even without a connected account.

## How it works

The demo uses:
- `@ai-sdk/anthropic` - Anthropic provider for AI SDK
- `ai` - Vercel AI SDK with `experimental_createMCPClient`
- `@modelcontextprotocol/sdk` - MCP transport
- `@pipedream/sdk` - Pipedream authentication

The key is `experimental_createMCPClient` which automatically:
- Converts MCP tools to AI SDK format
- Handles tool execution
- Returns results to the LLM

No manual tool conversion needed!

## What the demo demonstrates

✅ **Successfully shows:**
- Creating MCP client with Pipedream authentication
- Loading tools from Pipedream (10 Google Calendar tools)
- LLM automatically choosing the right tool (`google_calendar-list-events`)
- Tool being called by the AI SDK
- Complete integration between AI SDK and MCP

📝 **Output shows:**
- Available tools are loaded
- Tool is called with appropriate name
- Complete end-to-end flow works

💡 **To get actual data:**
- User needs to connect their Google Calendar via Pipedream Connect
- Or use a different app that's already connected
