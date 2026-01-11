import { db } from "./db";
import { transactions, type Transaction, type InsertTransaction, type StatsResponse } from "@shared/schema";
import { desc, eq, sql } from "drizzle-orm";

export interface IStorage {
  getTransactions(limit?: number, blockchain?: string): Promise<Transaction[]>;
  getTransactionByHash(hash: string): Promise<Transaction | undefined>;
  createTransaction(tx: InsertTransaction): Promise<Transaction>;
  getStats(): Promise<StatsResponse>;
}

export class DatabaseStorage implements IStorage {
  async getTransactions(limit: number = 50, blockchain?: string): Promise<Transaction[]> {
    let query = db.select().from(transactions);
    if (blockchain) {
      query = db.select().from(transactions).where(eq(transactions.blockchain, blockchain));
    }
    return await query.orderBy(desc(transactions.timestamp)).limit(limit);
  }

  async getTransactionByHash(hash: string): Promise<Transaction | undefined> {
    const [tx] = await db.select().from(transactions).where(eq(transactions.hash, hash));
    return tx;
  }

  async createTransaction(tx: InsertTransaction): Promise<Transaction> {
    const [newTx] = await db.insert(transactions).values(tx).returning();
    return newTx;
  }

  async getStats(): Promise<StatsResponse> {
    // In a real app, this would aggregate data from the last 24h
    // For this MVP with mock data, we'll calculate from all available data
    const result = await db.select({
      totalVolume: sql<number>`sum(cast(${transactions.amountUsd} as numeric))`,
      largestTx: sql<number>`max(cast(${transactions.amountUsd} as numeric))`,
      count: sql<number>`count(*)`
    }).from(transactions);

    const stats = result[0];
    
    return {
      totalVolume24h: Number(stats.totalVolume) || 0,
      largestTx24h: Number(stats.largestTx) || 0,
      activeWhales24h: Math.floor((Number(stats.count) || 0) / 2) // Approximation for demo
    };
  }
}

export const storage = new DatabaseStorage();
