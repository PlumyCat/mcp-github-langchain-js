import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { GitHubCookbookClient } from './github-client';
import { searchLangChainTool, handleSearchLangChain } from './tools/search';

class LangChainJSMCPServer {
  private server: Server;
  private githubClient: GitHubCookbookClient;

  constructor() {
    this.server = new Server(
      {
        name: 'langchainjs-mcp-server',
        version: '0.1.0',
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.githubClient = new GitHubCookbookClient(process.env.GITHUB_TOKEN);
    this.setupHandlers();
  }

  private setupHandlers() {
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: [
          searchLangChainTool,
          // Ajouter d'autres outils ici
        ],
      };
    });

    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      switch (request.params.name) {
        case 'search_langchain':
          return handleSearchLangChain(request.params.arguments, this.githubClient);
        
        default:
          throw new Error(`Unknown tool: ${request.params.name}`);
      }
    });
  }

  async run() {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.error('LangChainJS MCP server running on stdio');
  }
}

const server = new LangChainJSMCPServer();
server.run().catch(console.error);
