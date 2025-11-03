import { Action, ActionPanel, Icon, List, showToast, Toast, open } from "@raycast/api";
import { useState } from "react";
import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";
import { getAllProviders, SearchResultType } from "./providers";
import type { CardanoProvider, SearchResult } from "./providers";

// Create a QueryClient instance for caching
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Cache for 5 minutes
      staleTime: 5 * 60 * 1000,
      // Keep cache for 10 minutes
      gcTime: 10 * 60 * 1000,
      // Retry failed requests once
      retry: 1,
    },
  },
});

/**
 * Cardano Search Command with QueryClient Provider
 */
export default function Command() {
  return (
    <QueryClientProvider client={queryClient}>
      <CardanoSearchCommand />
    </QueryClientProvider>
  );
}

/**
 * Cardano Search Component
 * Allows users to search for transactions, addresses, blocks, and other data on the Cardano blockchain
 * Supports multiple blockchain explorer providers with caching via React Query
 */
function CardanoSearchCommand() {
  // Search query state
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Get all available providers
  const providers = getAllProviders();

  /**
   * Perform search across all providers
   * Results are automatically cached by query via React Query
   * @param query - Search query string
   * @returns Map of provider names to search results
   */
  async function performSearch(query: string): Promise<Map<string, SearchResult>> {
    const results = new Map<string, SearchResult>();

    // Execute search across all providers in parallel
    const searchPromises = providers.map(async (provider) => {
      try {
        const result = await provider.search(query);
        results.set(provider.name, result);
      } catch (error) {
        console.error(`${provider.name} search failed:`, error);
        // Even if search fails, provide basic search URL
        results.set(provider.name, {
          type: SearchResultType.Unknown,
          value: query,
          url: provider.getBrowserUrl(query),
          description: `Search on ${provider.name}`,
        });
      }
    });

    await Promise.all(searchPromises);
    return results;
  }

  /**
   * Use React Query to fetch and cache search results
   * Query key includes the search query for proper cache invalidation
   */
  const { data: searchResults, isLoading } = useQuery({
    queryKey: ["cardano-search", searchQuery],
    queryFn: () => performSearch(searchQuery),
    enabled: searchQuery.trim().length > 0,
    // Show previous data while fetching new results
    placeholderData: (previousData) => previousData,
  });

  /**
   * Open URL in browser
   * @param provider - Provider instance
   * @param result - Search result
   */
  async function openInBrowser(provider: CardanoProvider, result: SearchResult) {
    try {
      await open(result.url);
      await showToast({
        style: Toast.Style.Success,
        title: "Opened",
        message: `View on ${provider.name}`,
      });
    } catch (error) {
      await showToast({
        style: Toast.Style.Failure,
        title: "Cannot open browser",
        message: error instanceof Error ? error.message : String(error),
      });
    }
  }

  /**
   * Get icon for result type
   * @param type - Result type
   * @returns Icon
   */
  function getTypeIcon(type: string): Icon {
    const iconMap: Record<string, Icon> = {
      transaction: Icon.Receipt,
      address: Icon.House,
      block: Icon.Box,
      policy: Icon.Document,
      pool: Icon.Layers,
      token: Icon.Coins,
      unknown: Icon.MagnifyingGlass,
    };
    return iconMap[type] || Icon.MagnifyingGlass;
  }

  return (
    <List
      isLoading={isLoading}
      onSearchTextChange={setSearchQuery}
      searchBarPlaceholder="Enter Cardano transaction ID, address, block number, etc..."
      throttle
    >
      {searchResults && searchResults.size > 0 ? (
        providers.map((provider) => {
          const result = searchResults.get(provider.name);
          return (
            <List.Item
              key={provider.name}
              icon={provider.icon || Icon.Globe}
              title={provider.name}
              subtitle={result?.description || "Searching..."}
              accessories={
                result
                  ? [
                      {
                        icon: getTypeIcon(result.type),
                        text: result.type,
                      },
                    ]
                  : []
              }
              actions={
                result ? (
                  <ActionPanel>
                    <Action
                      title={`Open in ${provider.name}`}
                      icon={Icon.Globe}
                      onAction={() => openInBrowser(provider, result)}
                    />
                    <Action.CopyToClipboard
                      title="Copy URL"
                      content={result.url}
                      shortcut={{ modifiers: ["cmd"], key: "c" }}
                    />
                    <Action.CopyToClipboard
                      title="Copy Query"
                      content={result.value}
                      shortcut={{ modifiers: ["cmd", "shift"], key: "c" }}
                    />
                  </ActionPanel>
                ) : undefined
              }
            />
          );
        })
      ) : (
        <List.EmptyView
          icon={Icon.MagnifyingGlass}
          title="Search Cardano Blockchain"
          description="Enter a transaction ID, address, block number, or other Cardano data to start searching"
        />
      )}
    </List>
  );
}
