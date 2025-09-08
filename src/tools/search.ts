import { Tool } from '@modelcontextprotocol/sdk/types.js';
import { GitHubCookbookClient } from '../github-client';

export const searchLangChainTool: Tool = {
    name: 'search_langchain',
    description: 'Search for examples and code in the LangChainJS GitHub repository',
    inputSchema: {
        type: 'object',
        properties: {
            query: {
                type: 'string',
                description: 'Search query for finding relevant examples (TS/JS/MD)',
            },
        },
        required: ['query'],
    },
};

export async function handleSearchLangChain(
    args: any,
    githubClient: GitHubCookbookClient
) {
    const { query } = args;

    try {
        const results = await githubClient.searchExamples(query);

        return {
            content: [
                {
                    type: 'text',
                    text: `Found ${results.total} results in LangChainJS for "${query}":\n\n` +
                        results.examples.map(example =>
                            `- **${example.name}** (${example.path})\n  ${example.html_url}`
                        ).join('\n\n'),
                },
            ],
        };
    } catch (error) {
        return {
            content: [
                {
                    type: 'text',
                    text: `Error searching LangChainJS: ${error instanceof Error ? error.message : String(error)
                        }`,
                },
            ],
            isError: true,
        };
    }
}
