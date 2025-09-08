import { Octokit } from '@octokit/rest';
import { CookbookExample, SearchResult } from './types';

export class GitHubCookbookClient {
    private octokit: Octokit;
    private readonly owner = 'langchain-ai';
    private readonly repo = 'langchainjs';

    constructor(token?: string) {
        this.octokit = new Octokit({
            auth: token, // Optionnel pour les requêtes publiques
        });
    }

    async searchExamples(query: string): Promise<SearchResult> {
        try {
            const response = await this.octokit.rest.search.code({
                q: `${query} repo:${this.owner}/${this.repo} extension:ts extension:js extension:md`,
                per_page: 20,
            });

            const examples: CookbookExample[] = response.data.items.map(item => ({
                name: item.name,
                path: item.path,
                type: 'file',
                html_url: item.html_url,
                download_url: item.git_url,
            }));

            return {
                examples,
                total: response.data.total_count,
            };
        } catch (error) {
            console.error('Error searching examples:', error);
            throw error;
        }
    }

    async getFileContent(path: string): Promise<string> {
        try {
            const response = await this.octokit.rest.repos.getContent({
                owner: this.owner,
                repo: this.repo,
                path: path,
            });

            if ('content' in response.data) {
                return Buffer.from(response.data.content, 'base64').toString('utf-8');
            }
            throw new Error('File content not available');
        } catch (error) {
            console.error('Error fetching file content:', error);
            throw error;
        }
    }

    async listDirectory(path: string = ''): Promise<CookbookExample[]> {
        try {
            const response = await this.octokit.rest.repos.getContent({
                owner: this.owner,
                repo: this.repo,
                path: path,
            });

            if (Array.isArray(response.data)) {
                return response.data.map(item => ({
                    name: item.name,
                    path: item.path,
                    type: item.type as 'file' | 'dir',
                    html_url: item.html_url ?? '',
                    download_url: item.download_url || undefined,
                }));
            }
            return [];
        } catch (error) {
            console.error('Error listing directory:', error);
            throw error;
        }
    }
}
