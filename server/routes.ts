import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { crypto } from "crypto";

// Mock Data Generator
const BLOCKCHAINS = ['BTC', 'ETH', 'SOL', 'USDT', 'USDC'];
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

function generateRandomTx() {
  const symbol = BLOCKCHAINS[Math.floor(Math.random() * BLOCKCHAINS.length)];
  const blockchain = ['USDT', 'USDC'].includes(symbol) ? 'ETH' : symbol;
  const amount = Math.random() * 1000 + 50; 
  const price = symbol === 'BTC' ? 95000 : symbol === 'ETH' ? 3500 : symbol === 'SOL' ? 150 : 1;
  const amountUsd = amount * price;

  const fromAddress = '0x' + Math.random().toString(16).substring(2, 42);
  const fromLabel = Math.random() > 0.5 ? LABELS[Math.floor(Math.random() * LABELS.length)] : null;
  const fromType = fromLabel ? WALLET_TYPES[fromLabel as keyof typeof WALLET_TYPES] : 'whale';
  
  const toAddress = '0x' + Math.random().toString(16).substring(2, 42);
  const toLabel = Math.random() > 0.5 ? LABELS[Math.floor(Math.random() * LABELS.length)] : null;
  const toType = toLabel ? WALLET_TYPES[toLabel as keyof typeof WALLET_TYPES] : 'whale';
  
  const hash = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);

  const toLabelStr = toLabel ? ` to ${toLabel}` : ` to ${toAddress.substring(0, 6)}...${toAddress.substring(toAddress.length - 4)}`;
  const fromLabelStr = fromLabel ? ` from ${fromLabel}` : ` from ${fromAddress.substring(0, 6)}...${fromAddress.substring(fromAddress.length - 4)}`;
  
  const xAlertText = `🚨 WHALE ALERT 🚨\n\n${amount.toFixed(2)} #${symbol} (${amountUsd.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}) transferred${fromLabelStr}${toLabelStr}\n\nBlockchain: #${blockchain}\nTx: https://chainfund.live/tx/${hash}`;

  return {
    hash,
    blockchain,
    symbol,
    amount: amount.toFixed(4),
    amountUsd: amountUsd.toFixed(2),
    fromAddress,
    fromLabel,
    toAddress,
    toLabel,
    toType,
    transactionType: TYPES[Math.floor(Math.random() * TYPES.length)],
    xAlertText,
    tokenLogo: `https://api.coingecko.com/api/v3/coins/${symbol.toLowerCase()}/logo`,
    marketData: JSON.stringify({ mcap: "1.2T", change24h: "+2.5%" }),
  };
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Start background generator
  setInterval(async () => {
    try {
      if (Math.random() > 0.3) { // 70% chance to generate a tx every interval
        await storage.createTransaction(generateRandomTx());
      }
    } catch (e) {
      console.error("Failed to generate mock tx:", e);
    }
  }, 3000); // New tx every 3 seconds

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
