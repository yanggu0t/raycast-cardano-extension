# Dashboard

A Raycast extension with utilities for monitoring your startup's growth and searching Cardano blockchain data.

## Commands

### Search Cardano Blockchain

Quickly search for transactions, addresses, blocks, and other data on the Cardano blockchain using multiple explorer providers.

## Cardano Search Features

- 🔍 **Multi-Provider Support**: Supports both CardanoScan and CExplorer blockchain explorers
- 🚀 **Quick Search**: Enter transaction ID, address, or block number for instant lookup
- 🎯 **Smart Type Detection**: Automatically identifies query type (transaction, address, block, etc.)
- 🌐 **One-Click Open**: Select a provider and open directly in browser
- 📋 **Copy Functions**: Copy URL and query content with keyboard shortcuts

### Supported Providers

#### CardanoScan

- Website: https://cardanoscan.io
- Icon: 🔍
- Features: User-friendly interface, detailed transaction information

#### CExplorer

- Website: https://beta.cexplorer.io
- API: https://api-mainnet-stage.cexplorer.io/v1
- Icon: 🔎
- Features: Public API support, advanced queries

### Usage

1. **Launch Command**

   - In Raycast, type "Search Cardano Blockchain"
   - Or use custom keyboard shortcut (configurable in Raycast settings)

2. **Enter Query**

   - Transaction ID: 64 hexadecimal characters
   - Address: Starts with `addr`, `stake`, or `Ae2`
   - Block Number: Pure digits
   - Policy ID: 56 hexadecimal characters
   - Pool ID: Starts with `pool`

3. **Select Provider**
   - After entering query, results from both providers are displayed
   - Press Enter to open selected provider in default browser
   - Use `Cmd+C` to copy URL
   - Use `Cmd+Shift+C` to copy query content

### Examples

Search Transaction:

```
46cbb2ba3b980c09800ac73e8cf7bc4ac477309e2f4800c3013279adcd6eaba9
```

Search Address:

```
addr1qxy7s3...
```

Search Block:

```
1234567
```

## Development

### Install Dependencies

```bash
npm install
```

### Development Mode

```bash
npm run dev
```

### Build

```bash
npm run build
```

### Lint Check

```bash
npm run lint
```

### Auto Fix

```bash
npm run fix-lint
```

## Project Structure

```
src/
├── daily-active-users.tsx      # Daily active users command
├── cardano-search.tsx          # Cardano search command
└── providers/                   # Cardano provider modules
    ├── types.ts                 # Type definitions
    ├── cardano-scan.ts          # CardanoScan provider
    ├── cexplorer.ts             # CExplorer provider
    └── index.ts                 # Export module
```

## Extending Cardano Providers

To add a new blockchain explorer provider:

1. Create a new provider file in `src/providers/`
2. Implement the `CardanoProvider` interface
3. Export the new provider in `src/providers/index.ts`
4. Add new instance in the `getAllProviders()` function

Example:

```typescript
import { CardanoProvider, SearchResult, SearchResultType } from "./types";

export class MyProvider implements CardanoProvider {
  readonly name = "My Provider";
  readonly icon = "🔍";
  readonly baseUrl = "https://example.com";

  async search(query: string): Promise<SearchResult> {
    // Implement search logic
  }

  getBrowserUrl(query: string, type?: SearchResultType): string {
    // Implement URL generation logic
  }
}
```

## License

MIT
