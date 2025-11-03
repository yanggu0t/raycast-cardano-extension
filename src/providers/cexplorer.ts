import fetch from "node-fetch";
import { CardanoProvider, SearchResult, SearchResultType } from "./types";

/**
 * CExplorer API search response interface
 */
interface CExplorerSearchResponse {
  data?: {
    type?: string;
    [key: string]: any;
  };
}

/**
 * CExplorer Provider
 * Uses CExplorer.io API for search
 * API Documentation: https://beta.cexplorer.io/api
 */
export class CExplorerProvider implements CardanoProvider {
  readonly name = "CExplorer";
  readonly icon = "🔎";
  readonly baseUrl = "https://beta.cexplorer.io";
  private readonly apiBaseUrl = "https://api-mainnet-stage.cexplorer.io/v1";

  /**
   * Search Cardano data
   * @param query - Search query (transaction ID, address, block, etc.)
   * @returns Search result
   */
  async search(query: string): Promise<SearchResult> {
    try {
      // Call CExplorer API
      const apiUrl = `${this.apiBaseUrl}/misc/search?query=${encodeURIComponent(query)}`;
      const response = await fetch(apiUrl, {
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`API request failed: ${response.statusText}`);
      }

      const data = (await response.json()) as CExplorerSearchResponse;

      // Determine type based on API response
      let type = SearchResultType.Unknown;
      if (data.data?.type) {
        type = this.mapApiTypeToSearchType(data.data.type);
      } else {
        // If API doesn't return type, use local detection
        type = this.detectType(query);
      }

      return {
        type,
        value: query,
        url: this.getBrowserUrl(query, type),
        description: `View ${this.getTypeLabel(type)} on ${this.name}`,
      };
    } catch (error) {
      console.error(`CExplorer search error:`, error);

      // If API fails, use local detection and return search URL
      const type = this.detectType(query);
      return {
        type,
        value: query,
        url: this.getBrowserUrl(query, type),
        description: `Search on ${this.name}`,
      };
    }
  }

  /**
   * Get browser URL
   * @param query - Search query
   * @param type - Result type (optional)
   * @returns Browser URL
   */
  getBrowserUrl(query: string, type?: SearchResultType): string {
    if (type) {
      // Build specific URL based on type
      const typePathMap: Record<SearchResultType, string> = {
        [SearchResultType.Transaction]: "tx",
        [SearchResultType.Address]: "address",
        [SearchResultType.Block]: "block",
        [SearchResultType.Policy]: "policy",
        [SearchResultType.Pool]: "pool",
        [SearchResultType.Token]: "token",
        [SearchResultType.Unknown]: "search",
      };

      const path = typePathMap[type];
      if (path === "search") {
        return `${this.baseUrl}/search?query=${encodeURIComponent(query)}`;
      }
      return `${this.baseUrl}/${path}/${encodeURIComponent(query)}`;
    }

    // If type not specified, use search page
    return `${this.baseUrl}/search?query=${encodeURIComponent(query)}`;
  }

  /**
   * Map API returned type to SearchResultType
   * @param apiType - API returned type string
   * @returns SearchResultType
   */
  private mapApiTypeToSearchType(apiType: string): SearchResultType {
    const typeMap: Record<string, SearchResultType> = {
      transaction: SearchResultType.Transaction,
      tx: SearchResultType.Transaction,
      address: SearchResultType.Address,
      block: SearchResultType.Block,
      policy: SearchResultType.Policy,
      pool: SearchResultType.Pool,
      token: SearchResultType.Token,
    };

    return typeMap[apiType.toLowerCase()] || SearchResultType.Unknown;
  }

  /**
   * Detect query type
   * Determines possible type based on query string format
   * @param query - Search query
   * @returns Detected type
   */
  private detectType(query: string): SearchResultType {
    const trimmedQuery = query.trim();

    // Transaction ID: 64 hexadecimal characters
    if (/^[a-fA-F0-9]{64}$/.test(trimmedQuery)) {
      return SearchResultType.Transaction;
    }

    // Address: starts with addr or stake
    if (/^(addr|stake|Ae2|DdzFF)[a-zA-Z0-9]+$/.test(trimmedQuery)) {
      return SearchResultType.Address;
    }

    // Policy ID: 56 hexadecimal characters
    if (/^[a-fA-F0-9]{56}$/.test(trimmedQuery)) {
      return SearchResultType.Policy;
    }

    // Block number: pure digits
    if (/^\d+$/.test(trimmedQuery)) {
      return SearchResultType.Block;
    }

    // Pool ID: starts with pool
    if (/^pool[a-zA-Z0-9]+$/.test(trimmedQuery)) {
      return SearchResultType.Pool;
    }

    return SearchResultType.Unknown;
  }

  /**
   * Get type label
   * @param type - Result type
   * @returns Type label
   */
  private getTypeLabel(type: SearchResultType): string {
    const labels: Record<SearchResultType, string> = {
      [SearchResultType.Transaction]: "transaction",
      [SearchResultType.Address]: "address",
      [SearchResultType.Block]: "block",
      [SearchResultType.Policy]: "policy",
      [SearchResultType.Pool]: "stake pool",
      [SearchResultType.Token]: "token",
      [SearchResultType.Unknown]: "result",
    };
    return labels[type];
  }
}
