import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import axios from "axios";

// CoinGecko Simulation/Proxy
async function getTokenMetadata(symbol: string) {
  try {
    // In a real app, we'd use the CoinGecko ID
    // For this MVP, we'll return a simulation that mirrors real metadata
    const metadataMap: Record<string, any> = {
      'BTC': { logo: 'https://assets.coingecko.com/coins/images/1/small/bitcoin.png', mcap: '1.8T', change: '+1.2%' },
      'ETH': { logo: 'https://assets.coingecko.com/coins/images/279/small/ethereum.png', mcap: '450B', change: '-0.5%' },
      'SOL': { logo: 'https://assets.coingecko.com/coins/images/4128/small/solana.png', mcap: '85B', change: '+4.8%' },
      'USDT': { logo: 'https://assets.coingecko.com/coins/images/325/small/tether.png', mcap: '120B', change: '0.0%' },
      'USDC': { logo: 'https://assets.coingecko.com/coins/images/6319/small/usd-coin.png', mcap: '35B', change: '0.0%' }
    };
    return metadataMap[symbol] || { logo: null, mcap: 'N/A', change: '0.0%' };
  } catch (e) {
    return { logo: null, mcap: 'N/A', change: '0.0%' };
  }
}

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
    tokenLogo: `https://assets.coingecko.com/coins/images/${symbol === 'BTC' ? '1' : symbol === 'ETH' ? '279' : '4128'}/small/${symbol.toLowerCase()}.png`,
    marketData: JSON.stringify({ mcap: "1.2T", change24h: "+2.5%" }),
    enrichmentStatus: 'enriched'
  };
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
