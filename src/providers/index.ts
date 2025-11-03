/**
 * Cardano Providers Export Module
 * Centrally manages all available Cardano blockchain explorer providers
 */

export { CardanoScanProvider } from "./cardano-scan";
export { CExplorerProvider } from "./cexplorer";
export type { CardanoProvider, SearchResult, ProviderConfig } from "./types";
export { SearchResultType, SearchResultType as CardanoSearchResultType } from "./types";

import { CardanoProvider } from "./types";
import { CardanoScanProvider } from "./cardano-scan";
import { CExplorerProvider } from "./cexplorer";

/**
 * Get all available providers
 * @returns Array of all provider instances
 */
export function getAllProviders(): CardanoProvider[] {
  return [new CardanoScanProvider(), new CExplorerProvider()];
}

/**
 * Get provider by name
 * @param name - Provider name
 * @returns Provider instance, or undefined if not found
 */
export function getProviderByName(name: string): CardanoProvider | undefined {
  const providers = getAllProviders();
  return providers.find((p) => p.name.toLowerCase() === name.toLowerCase());
}
