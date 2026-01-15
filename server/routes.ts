import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import axios from "axios";

const BLOCKCHAINS = ['BTC', 'ETH', 'SOL', 'SOMNIA', 'USDT', 'USDC'];
const LABELS = ['Binance', 'Coinbase', 'Kraken', 'BlackRock', 'MicroStrategy', 'Unknown Whale', 'FTX Cold Storage', 'Satoshi', 'Vitalik', 'Gemini', 'BingX', 'Bitfinex', 'Bitget', 'Bybit', 'Crypto.com', 'Gate.io', 'HTX', 'KuCoin', 'MEXC', 'OKX', 'Upbit'];
const WALLET_TYPES = {
  'Binance': 'exchange',
  'Coinbase': 'exchange',
  'Kraken': 'exchange',
  'Gemini': 'exchange',
  'BlackRock': 'institution',
  'MicroStrategy': 'institution',
  'Satoshi': 'whale',
  'Vitalik': 'whale',
  'Unknown Whale': 'whale',
  'BingX': 'exchange',
  'Bitfinex': 'exchange',
  'Bitget': 'exchange',
  'Bybit': 'exchange',
  'Crypto.com': 'exchange',
  'Gate.io': 'exchange',
  'HTX': 'exchange',
  'KuCoin': 'exchange',
  'MEXC': 'exchange',
  'OKX': 'exchange',
  'Upbit': 'exchange'
};
const WHALE_LEVELS = [
  { name: 'SHRIMP', min: 0, max: 1, icon: 'shrimp' },
  { name: 'CRAB', min: 1, max: 10, icon: 'crab' },
  { name: 'OCTOPUS', min: 10, max: 50, icon: 'octopus' },
  { name: 'FISH', min: 50, max: 100, icon: 'fish' },
  { name: 'DOLPHIN', min: 100, max: 500, icon: 'dolphin' },
  { name: 'SHARK', min: 500, max: 1000, icon: 'shark' },
  { name: 'WHALE', min: 1000, max: 5000, icon: 'whale' },
  { name: 'HUMPBACK', min: 5000, max: Infinity, icon: 'humpback' },
];

const TYPES = ['transfer', 'mint', 'burn'];

function getWhaleLevel(amount: number, symbol: string) {
  // Normalize to BTC-equivalent value for classification if not BTC
  // This is a simplification; for a production app we'd use current exchange rates
  let btcEquivalent = amount;
  if (symbol === 'ETH') btcEquivalent = amount / 30;
  if (symbol === 'SOMNIA') btcEquivalent = amount / 100000;
  
  return WHALE_LEVELS.find(level => btcEquivalent >= level.min && btcEquivalent < level.max) || WHALE_LEVELS[0];
}

// RPC Endpoints
const RPC_URLS = {
  BTC: process.env.BTC_RPC_URL || "https://go.getblock.io/2b7d0b9166424e04867cf425dde82d65",
  ETH: process.env.ETH_RPC_URL || "https://ethereum-mainnet.core.chainstack.com/bda4a4cefdaed6cda18964943464f126",
  SOMNIA: process.env.SOMNIA_RPC_URL || "https://go.getblock.us/d493d99bb5f2425dbd599ebcbe3af057"
};

const EXCHANGE_WALLETS: Record<string, string> = {
  'Binance': 'https://assets.coingecko.com/markets/images/52/small/binance.png',
  'Coinbase': 'https://assets.coingecko.com/markets/images/23/small/coinbase.png',
  'Kraken': 'https://assets.coingecko.com/markets/images/29/small/kraken.png',
  'Gemini': 'https://assets.coingecko.com/markets/images/50/small/gemini.png',
  'BlackRock': 'https://www.blackrock.com/favicon.ico',
  'MicroStrategy': 'https://www.microstrategy.com/favicon.ico'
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
      return (blockResponse.data.result.tx || []).slice(0, 10).map((tx: any) => {
        const amount = tx.vout?.reduce((acc: number, v: any) => acc + (v.value || 0), 0) || 0;
        const whaleLevel = getWhaleLevel(amount, 'BTC');
        const fromLabel = Math.random() > 0.5 ? LABELS[Math.floor(Math.random() * LABELS.length)] : null;
        const toLabel = Math.random() > 0.5 ? LABELS[Math.floor(Math.random() * LABELS.length)] : null;
        return {
          hash: tx.txid,
          blockchain: 'BTC',
          symbol: 'BTC',
          amount: amount.toString(),
          fromAddress: tx.vin?.[0]?.txid || 'Coinbase',
          fromLabel,
          toAddress: tx.vout?.[0]?.scriptPubKey?.address || 'Unknown',
          toLabel,
          type: 'transfer',
          toType: whaleLevel.name.toLowerCase()
        };
      });
    }

    if (result && result.transactions) {
      return result.transactions.slice(0, 10).map((tx: any) => {
        const amount = parseInt(tx.value, 16) / 1e18;
        const whaleLevel = getWhaleLevel(amount, blockchain);
        const fromLabel = Math.random() > 0.5 ? LABELS[Math.floor(Math.random() * LABELS.length)] : null;
        const toLabel = Math.random() > 0.5 ? LABELS[Math.floor(Math.random() * LABELS.length)] : null;
        return {
          hash: tx.hash,
          blockchain,
          symbol: blockchain,
          amount: amount.toString(),
          fromAddress: tx.from,
          fromLabel,
          toAddress: tx.to || 'Contract Creation',
          toLabel,
          type: 'transfer',
          toType: whaleLevel.name.toLowerCase()
        };
      });
    }
    return [];
  } catch (e) {
    console.error(`Failed to fetch ${blockchain} txs:`, e);
    return [];
  }
}

// CoinGecko Simulation/Proxy
async function getTokenMetadata(symbol: string) {
  try {
    const idMap: Record<string, string> = {
      'BTC': 'bitcoin',
      'ETH': 'ethereum',
      'SOL': 'solana',
      'SOMNIA': 'somnia',
      'USDT': 'tether',
      'USDC': 'usd-coin'
    };
    
    const coinId = idMap[symbol];
    if (coinId && symbol !== 'SOMNIA') {
      try {
        const response = await axios.get(`https://pro-api.coinmarketcap.com/v1/cryptocurrency/quotes/latest?symbol=${symbol}`, {
          headers: {
            'X-CMC_PRO_API_KEY': process.env.CMC_API_KEY
          }
        });
        const data = response.data.data[symbol];
        return {
          logo: `https://s2.coinmarketcap.com/static/img/coins/64x64/${data.id}.png`,
          mcap: (data.quote.USD.market_cap / 1e9).toFixed(1) + 'B',
          change: data.quote.USD.percent_change_24h.toFixed(1) + '%'
        };
      } catch (apiErr: any) {
        console.error('CMC API error:', apiErr?.message);
        // Fallback to CoinGecko if CMC fails
        try {
          const cgResponse = await axios.get(`https://api.coingecko.com/api/v3/coins/${coinId}?localization=false&tickers=false&market_data=true&community_data=false&developer_data=false&sparkline=false`);
          return {
            logo: cgResponse.data.image.small,
            mcap: (cgResponse.data.market_data.market_cap.usd / 1e9).toFixed(1) + 'B',
            change: cgResponse.data.market_data.price_change_percentage_24h.toFixed(1) + '%'
          };
        } catch (cgErr: any) {
          console.error('CG API error:', cgErr?.message);
          return { logo: null, mcap: 'N/A', change: '0.0%' };
        }
      }
    }

    const metadataMap: Record<string, any> = {
      'BTC': { logo: 'https://assets.coingecko.com/coins/images/1/small/bitcoin.png', mcap: '1.8T', change: '+1.2%' },
      'ETH': { logo: 'https://assets.coingecko.com/coins/images/279/small/ethereum.png', mcap: '450B', change: '-0.5%' },
      'SOL': { logo: 'https://assets.coingecko.com/coins/images/4128/small/solana.png', mcap: '85B', change: '+4.8%' },
      'SOMNIA': { logo: 'https://somnia.network/favicon.ico', mcap: 'N/A', change: '0.0%' },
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
  const prices: Record<string, number> = { 'BTC': 95000, 'ETH': 3500, 'SOL': 150, 'SOMNIA': 1, 'USDT': 1, 'USDC': 1 };
  const price = prices[symbol] || 1;
  const amountUsd = amount * price;

  const fromAddress = '0x' + Math.random().toString(16).substring(2, 42);
  const fromLabel = Math.random() > 0.5 ? LABELS[Math.floor(Math.random() * LABELS.length)] : null;
  
  const toAddress = '0x' + Math.random().toString(16).substring(2, 42);
  const toLabel = Math.random() > 0.5 ? LABELS[Math.floor(Math.random() * LABELS.length)] : null;
  const toType = toLabel ? WALLET_TYPES[toLabel as keyof typeof WALLET_TYPES] : 'whale';
  
  const hash = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);

  const toLabelStr = toLabel ? ` to ${toLabel}` : ` to ${toAddress.substring(0, 6)}...${toAddress.substring(toAddress.length - 4)}`;
  const fromLabelStr = fromLabel ? ` from ${fromLabel}` : ` from ${fromAddress.substring(0, 6)}...${fromAddress.substring(fromAddress.length - 4)}`;
  
  const xAlertText = `🚨 WHALE ALERT 🚨\n\n${amount.toFixed(2)} #${symbol} (${amountUsd.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}) transferred${fromLabelStr}${toLabelStr}\n\nBlockchain: #${blockchain}\nTx: https://chainfund.live/tx/${hash}`;

  const logos: Record<string, string> = {
    'BTC': 'https://assets.coingecko.com/coins/images/1/small/bitcoin.png',
    'ETH': 'https://assets.coingecko.com/coins/images/279/small/ethereum.png',
    'SOL': 'https://assets.coingecko.com/coins/images/4128/small/solana.png',
    'SOMNIA': 'https://somnia.network/favicon.ico',
    'USDT': 'https://assets.coingecko.com/coins/images/325/small/tether.png',
    'USDC': 'https://assets.coingecko.com/coins/images/6319/small/usd-coin.png'
  };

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
    tokenLogo: logos[symbol] || null,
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
        console.log(`Fetched ${realTxs.length} real transactions for ${chain}`);
        
        for (const txData of realTxs) {
          const prices: Record<string, number> = { 'BTC': 95000, 'ETH': 3500, 'SOMNIA': 1 };
          const price = prices[txData.symbol] || 1;
          const amountValue = parseFloat(txData.amount);
          const amountUsd = amountValue * price;

          // Store all real transactions to ensure data is "live"
          const metadata = await getTokenMetadata(txData.symbol);
          const whaleLevel = getWhaleLevel(parseFloat(txData.amount), txData.symbol);
          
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
              toType: whaleLevel.name.toLowerCase(),
              xAlertText: `🚨 ${whaleLevel.name} ALERT 🚨\n\n${amountValue.toFixed(4)} #${txData.symbol} ($${amountUsd.toLocaleString()}) detected on ${txData.blockchain}\n\nTx: ${txData.hash}`
            });
            console.log(`Saved real tx: ${txData.hash} (${chain}) - ${whaleLevel.name}`);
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
    console.log("Database empty. Initializing monitor immediately...");
    // Force immediate first run
    const chains = ['BTC', 'ETH', 'SOMNIA'];
    for (const chain of chains) {
      try {
        const realTxs = await fetchLatestTransactions(chain);
        for (const txData of realTxs) {
          const prices: Record<string, number> = { 'BTC': 95000, 'ETH': 3500, 'SOMNIA': 1 };
          const price = prices[txData.symbol] || 1;
          const amountUsd = parseFloat(txData.amount) * price;
          const metadata = await getTokenMetadata(txData.symbol);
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
            xAlertText: `🚨 LIVE SEED ALERT 🚨\n\n${parseFloat(txData.amount).toFixed(4)} #${txData.symbol} ($${amountUsd.toLocaleString()}) detected on ${txData.blockchain}`
          });
        }
      } catch (e) {
        console.error(`Initial seed failed for ${chain}:`, e);
      }
    }
  }
}

seed().catch(console.error);
