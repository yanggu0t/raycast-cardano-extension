/**
 * Cardano Provider Type Definitions
 * Defines common interfaces and types for all providers
 */

/**
 * Search result type
 * Can be transaction, address, block, etc.
 */
export enum SearchResultType {
  Transaction = "transaction",
  Address = "address",
  Block = "block",
  Policy = "policy",
  Pool = "pool",
  Token = "token",
  Unknown = "unknown",
}

/**
 * Search result interface
 */
export interface SearchResult {
  /** Result type */
  type: SearchResultType;
  /** Query value */
  value: string;
  /** Browser URL */
  url: string;
  /** Additional description (optional) */
  description?: string;
}

/**
 * Provider interface
 * All Cardano providers must implement this interface
 */
export interface CardanoProvider {
  /** Provider name */
  readonly name: string;
  /** Provider icon (optional) */
  readonly icon?: string;
  /** Provider website URL */
  readonly baseUrl: string;

  /**
   * Search method
   * @param query - Search query (can be transaction ID, address, block ID, etc.)
   * @returns Search result
   */
  search(query: string): Promise<SearchResult>;

  /**
   * Get browser URL
   * @param query - Search query
   * @param type - Result type (optional, can be specified if type is known)
   * @returns Browser URL
   */
  getBrowserUrl(query: string, type?: SearchResultType): string;
}

/**
 * Provider configuration
 */
export interface ProviderConfig {
  /** Whether this provider is enabled */
  enabled: boolean;
  /** API endpoint (optional) */
  apiEndpoint?: string;
}
