export interface CookbookExample {
  name: string;
  path: string;
  type: 'file' | 'dir';
  download_url?: string;
  html_url: string;
  content?: string;
}

export interface CookbookCategory {
  name: string;
  path: string;
  examples: CookbookExample[];
}

export interface SearchResult {
  examples: CookbookExample[];
  total: number;
}