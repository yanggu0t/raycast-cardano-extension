import fetch from "node-fetch";
import { CardanoProvider, SearchResult, SearchResultType } from "./types";

/**
 * CardanoScan Provider
 * Uses CardanoScan.io search functionality
 * API Documentation: https://cardanoscan.io
 */
export class CardanoScanProvider implements CardanoProvider {
  readonly name = "CardanoScan";
  readonly icon = "🔍";
  readonly baseUrl = "https://cardanoscan.io";

  /**
   * Search Cardano data
   * @param query - Search query (transaction ID, address, block, etc.)
   * @returns Search result
   */
  async search(query: string): Promise<SearchResult> {
    try {
      // CardanoScan search endpoint
      const searchUrl = `${this.baseUrl}/search?filter=all&value=${encodeURIComponent(query)}`;

      // Attempt to detect type
      // Note: CardanoScan may not have a public API, so we use simple detection here
      const type = this.detectType(query);

      return {
        type,
        value: query,
        url: this.getBrowserUrl(query, type),
        description: `View ${this.getTypeLabel(type)} on ${this.name}`,
      };
    } catch (error) {
      // If error occurs, return unknown type but still provide search URL
      return {
        type: SearchResultType.Unknown,
        value: query,
        url: this.getBrowserUrl(query),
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
    // CardanoScan uses a unified search page
    if (type) {
      // Build specific URL based on type
      const typePathMap: Record<SearchResultType, string> = {
        [SearchResultType.Transaction]: "transaction",
        [SearchResultType.Address]: "address",
        [SearchResultType.Block]: "block",
        [SearchResultType.Policy]: "tokenPolicy",
        [SearchResultType.Pool]: "pool",
        [SearchResultType.Token]: "token",
        [SearchResultType.Unknown]: "search",
      };

      const path = typePathMap[type];
      if (path === "search") {
        return `${this.baseUrl}/search?filter=all&value=${encodeURIComponent(query)}`;
      }
      return `${this.baseUrl}/${path}/${encodeURIComponent(query)}`;
    }

    // If type not specified, use search page
    return `${this.baseUrl}/search?filter=all&value=${encodeURIComponent(query)}`;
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

    // Block hash: 64 hexadecimal characters (same as transaction, but can be distinguished via API)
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
