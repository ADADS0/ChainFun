import { pgTable, text, serial, numeric, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const transactions = pgTable("transactions", {
  id: serial("id").primaryKey(),
  hash: text("hash").notNull().unique(),
  blockchain: text("blockchain").notNull(), // BTC, ETH, SOL
  symbol: text("symbol").notNull(),         // BTC, ETH, USDT, USDC
  amount: numeric("amount").notNull(),
  amountUsd: numeric("amount_usd").notNull(),
  fromAddress: text("from_address").notNull(),
  fromLabel: text("from_label"),            // e.g. "Binance", "Unknown Whale"
  toAddress: text("to_address").notNull(),
  toLabel: text("to_label"),
  toType: text("to_type"),                  // exchange, institution, whale
  transactionType: text("transaction_type").notNull(), // transfer, mint, burn
  xAlertText: text("x_alert_text"),
  tokenLogo: text("token_logo"),            // CoinGecko logo URL
  marketData: text("market_data"),          // JSON blob for market cap, price change
  enrichmentStatus: text("enrichment_status").default("pending"), // pending, enriched, failed
  timestamp: timestamp("timestamp").defaultNow().notNull(),
});

export const insertTransactionSchema = createInsertSchema(transactions).omit({ 
  id: true,
  timestamp: true 
});

export type Transaction = typeof transactions.$inferSelect;
export type InsertTransaction = z.infer<typeof insertTransactionSchema>;

// API Types
export type TransactionResponse = Transaction;

export interface StatsResponse {
  totalVolume24h: number;
  largestTx24h: number;
  activeWhales24h: number;
}
