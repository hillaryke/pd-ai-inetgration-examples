import { PipedreamClient } from "@pipedream/sdk";
import dotenv from 'dotenv';
import 'dotenv/config';
import OpenAI from 'openai';

dotenv.config();

// Environment variables
const PIPEDREAM_CLIENT_ID = process.env.PIPEDREAM_CLIENT_ID;
const PIPEDREAM_CLIENT_SECRET = process.env.PIPEDREAM_CLIENT_SECRET;
const PIPEDREAM_PROJECT_ID = process.env.PIPEDREAM_PROJECT_ID;
const PIPEDREAM_ENVIRONMENT = process.env.PIPEDREAM_ENVIRONMENT;
 
// Initialize the Pipedream SDK client
const pd = new PipedreamClient({
  projectEnvironment: PIPEDREAM_ENVIRONMENT,
  clientId: PIPEDREAM_CLIENT_ID,
  clientSecret: PIPEDREAM_CLIENT_SECRET,
  projectId: PIPEDREAM_PROJECT_ID
});
 
// Find the app to use for the MCP server
// For this example, we'll use Notion
const apps = await pd.apps.list({ q: "notion" });
const appSlug = apps.data[0].nameSlug; // e.g., "notion"
 
// Get access token for MCP server auth
const accessToken = await pd.rawAccessToken;
 
// Send the unique ID that you use to identify this user in your system
const externalUserId = 'local-dev-user'; // Used in MCP URL to identify the user
 
// Initialize OpenAI client
const openaiClient = new OpenAI();
 
// Make the OpenAI request with the MCP server
const response = await openaiClient.responses.create({
  model: 'gpt-5',
  tools: [
    {
      type: 'mcp',
      server_label: appSlug,
      server_description: 'Pipedream MCP server',
      server_url: `https://remote.mcp.pipedream.net`,
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "x-pd-project-id": PIPEDREAM_PROJECT_ID,
        "x-pd-environment": PIPEDREAM_ENVIRONMENT,
        "x-pd-external-user-id": externalUserId,
        "x-pd-app-slug": appSlug,
      },
      require_approval: 'never'
    }
  ],
  input: 'Summarize my most recently created Notion doc for me and help draft an email to our customers'
});
 
console.log(response);