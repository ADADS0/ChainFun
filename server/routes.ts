import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import axios from "axios";

const BLOCKCHAINS = ['BTC', 'ETH', 'SOL', 'SOMNIA', 'USDT', 'USDC'];
const LABELS = ['Binance', 'Coinbase', 'Kraken', 'BlackRock', 'MicroStrategy', 'Unknown Whale', 'FTX Cold Storage', 'Satoshi', 'Vitalik', 'Gemini'];
const WALLET_TYPES = {
  'Binance': 'exchange',
  'Coinbase': 'exchange',
  'Kraken': 'exchange',
  'Gemini': 'exchange',
  'BlackRock': 'institution',
  'MicroStrategy': 'institution',
  'Satoshi': 'whale',
  'Vitalik': 'whale',
  'Unknown Whale': 'whale'
};
const TYPES = ['transfer', 'mint', 'burn'];

// RPC Endpoints
const RPC_URLS = {
  BTC: process.env.BTC_RPC_URL || "https://go.getblock.io/2b7d0b9166424e04867cf425dde82d65",
  ETH: process.env.ETH_RPC_URL || "https://ethereum-mainnet.core.chainstack.com/bda4a4cefdaed6cda18964943464f126",
  SOMNIA: process.env.SOMNIA_RPC_URL || "https://go.getblock.us/d493d99bb5f2425dbd599ebcbe3af057"
};

// Monitor Service
async function fetchLatestTransactions(blockchain: string) {
  try {
    const url = RPC_URLS[blockchain as keyof typeof RPC_URLS];
    if (!url) return [];

    let payload: any = {};
    if (blockchain === 'ETH' || blockchain === 'SOMNIA') {
      payload = {
        jsonrpc: "2.0",
        method: "eth_getBlockByNumber",
        params: ["latest", true],
        id: 1
      };
    } else if (blockchain === 'BTC') {
      payload = {
        jsonrpc: "2.0",
        method: "getbestblockhash",
        params: [],
        id: 1
      };
    }

    const response = await axios.post(url, payload);
    const result = response.data.result;

    if (blockchain === 'BTC') {
      const blockResponse = await axios.post(url, {
        jsonrpc: "2.0",
        method: "getblock",
        params: [result, 2],
        id: 1
      });
      return (blockResponse.data.result.tx || []).slice(0, 10).map((tx: any) => ({
        hash: tx.txid,
        blockchain: 'BTC',
        symbol: 'BTC',
        amount: (tx.vout?.reduce((acc: number, v: any) => acc + (v.value || 0), 0) || 0).toString(),
        fromAddress: tx.vin?.[0]?.txid || 'Coinbase',
        toAddress: tx.vout?.[0]?.scriptPubKey?.address || 'Unknown',
        type: 'transfer'
      }));
    }

    if (result && result.transactions) {
      return result.transactions.slice(0, 10).map((tx: any) => ({
        hash: tx.hash,
        blockchain,
        symbol: blockchain,
        amount: (parseInt(tx.value, 16) / 1e18).toString(),
        fromAddress: tx.from,
        toAddress: tx.to || 'Contract Creation',
        type: 'transfer'
      }));
    }
    return [];
  } catch (e) {
    console.error(`Failed to fetch ${blockchain} txs:`, e);
    return [];
  }
}

// Update seed/interval to enrich data
async function enrichTransaction(tx: any) {
  const metadata = await getTokenMetadata(tx.symbol);
  return {
    ...tx,
    tokenLogo: metadata.logo,
    marketData: JSON.stringify({ mcap: metadata.mcap, change24h: metadata.change }),
    enrichmentStatus: 'enriched'
  };
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Start background monitor
  setInterval(async () => {
    try {
      const chains = ['BTC', 'ETH', 'SOMNIA'];
      for (const chain of chains) {
        const realTxs = await fetchLatestTransactions(chain);
        
        for (const txData of realTxs) {
          const prices: Record<string, number> = { 'BTC': 95000, 'ETH': 3500, 'SOMNIA': 1 };
          const price = prices[txData.symbol] || 1;
          const amountValue = parseFloat(txData.amount);
          const amountUsd = amountValue * price;

          // Store all real transactions to ensure data is "live"
          const metadata = await getTokenMetadata(txData.symbol);
          try {
            await storage.createTransaction({
              hash: txData.hash,
              blockchain: txData.blockchain,
              symbol: txData.symbol,
              amount: txData.amount,
              amountUsd: amountUsd.toFixed(2),
              fromAddress: txData.fromAddress,
              toAddress: txData.toAddress,
              transactionType: 'transfer',
              tokenLogo: metadata.logo,
              marketData: JSON.stringify({ mcap: metadata.mcap, change24h: metadata.change }),
              enrichmentStatus: 'enriched',
              xAlertText: `🚨 LIVE ALERT 🚨\n\n${amountValue.toFixed(4)} #${txData.symbol} ($${amountUsd.toLocaleString()}) detected on ${txData.blockchain}\n\nTx: ${txData.hash}`
            });
          } catch (dbErr) {
            // Likely duplicate hash, skip
          }
        }
      }
    } catch (e) {
      console.error("Failed to process background tasks:", e);
    }
  }, 15000); // Poll every 15 seconds

  app.get(api.transactions.list.path, async (req, res) => {
    const limit = Number(req.query.limit) || 50;
    const blockchain = req.query.blockchain as string | undefined;
    const txs = await storage.getTransactions(limit, blockchain);
    res.json(txs);
  });

  app.get(api.transactions.get.path, async (req, res) => {
    const tx = await storage.getTransactionByHash(req.params.hash);
    if (!tx) {
      return res.status(404).json({ message: 'Transaction not found' });
    }
    res.json(tx);
  });

  app.get(api.transactions.stats.path, async (req, res) => {
    const stats = await storage.getStats();
    res.json(stats);
  });

  return httpServer;
}

// Seed initial data
async function seed() {
  const existing = await storage.getTransactions(1);
  if (existing.length === 0) {
    console.log("Seeding initial transactions...");
    for (let i = 0; i < 20; i++) {
      await storage.createTransaction(generateRandomTx());
    }
  }
}

seed().catch(console.error);
