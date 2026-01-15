# ChainFund Live Tracker

## Overview

ChainFund is a real-time cryptocurrency whale transaction tracking platform, similar to Whale Alert. The application monitors and displays large on-chain transactions across multiple blockchains (Bitcoin, Ethereum, Solana, Somnia), enriches them with market data and wallet labels, and provides analytics dashboards for traders and investors.

The platform features a live transaction feed, multi-chain explorer with filtering capabilities, whale classification system (from Shrimp to Humpback based on transaction size), and the ability to share whale alerts on social media.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack React Query for server state with automatic polling (5-10 second intervals for live updates)
- **Styling**: Tailwind CSS with custom dark theme (navy blue and gold color scheme), shadcn/ui components
- **Build Tool**: Vite with path aliases (@/ for client, @shared/ for shared code)
- **UI Components**: Radix UI primitives wrapped with shadcn/ui, Recharts for data visualization

### Backend Architecture
- **Runtime**: Node.js with Express
- **Language**: TypeScript with ESM modules
- **API Structure**: RESTful endpoints under /api prefix
  - GET /api/transactions - List transactions with optional blockchain filter
  - GET /api/transactions/:hash - Get single transaction details
  - GET /api/stats - Get aggregated 24h statistics
- **Development**: Vite middleware for HMR during development

### Data Layer
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Schema Location**: shared/schema.ts (shared between client and server)
- **Migrations**: Drizzle Kit with migrations stored in /migrations
- **Database**: PostgreSQL (connection via DATABASE_URL environment variable)

### Key Design Patterns
- **Shared Types**: Schema and route definitions in /shared directory for type safety across client/server
- **Storage Abstraction**: IStorage interface in server/storage.ts allows swapping storage implementations
- **Whale Classification**: Configurable thresholds per blockchain with BTC-equivalent normalization
- **Wallet Labeling**: Static mapping of known exchange/institution addresses with type classification

### Project Structure
```
├── client/          # React frontend
│   └── src/
│       ├── components/  # UI components including shadcn/ui
│       ├── pages/       # Route pages (Home, Explorer, Analytics, TransactionDetail)
│       ├── hooks/       # Custom hooks for data fetching
│       └── lib/         # Utilities and query client
├── server/          # Express backend
│   ├── routes.ts    # API route handlers
│   ├── storage.ts   # Database operations
│   └── db.ts        # Drizzle database connection
├── shared/          # Shared between client/server
│   ├── schema.ts    # Drizzle schema definitions
│   └── routes.ts    # API route contracts with Zod schemas
└── migrations/      # Database migrations
```

## External Dependencies

### Database
- **PostgreSQL**: Primary data store for transactions and statistics
- **Connection**: Via DATABASE_URL environment variable, managed through Drizzle ORM

### Blockchain Data Sources (Planned)
- **Blockchain.info WebSocket API**: Real-time Bitcoin transaction monitoring
- **Public RPC endpoints**: For Ethereum and other EVM chains
- **CoinGecko API**: Token metadata, logos, and real-time pricing

### Third-Party APIs (Referenced in Requirements)
- **Exchange Wallet Labels**: Static dataset of known exchange addresses (Binance, Coinbase, Kraken, etc.)
- **Institutional Labels**: Known institution wallets (BlackRock, MicroStrategy)

### Frontend Dependencies
- **Radix UI**: Accessible component primitives
- **Recharts**: Chart library for analytics visualizations
- **date-fns**: Date formatting utilities
- **class-variance-authority**: Component variant management
- **Axios**: HTTP client for external API calls

### Build & Development
- **Vite**: Frontend bundling with React plugin
- **esbuild**: Server bundling for production
- **tsx**: TypeScript execution for development
- **Drizzle Kit**: Database schema management and migrations