import { ArrowRight, Bitcoin, Box, Coins, ExternalLink, Twitter, ArrowUpRight, ArrowDownLeft, Repeat, Zap } from "lucide-react";
import { useLocation } from "wouter";
import { formatDistanceToNow } from "date-fns";
import type { TransactionResponse } from "@shared/routes";
import { Badge } from "@/components/ui/badge";

interface TransactionTableProps {
  transactions: TransactionResponse[];
  isLoading: boolean;
  limit?: number;
}

export function TransactionTable({ transactions, isLoading, limit }: TransactionTableProps) {
  const [, setLocation] = useLocation();
  const items = limit ? transactions.slice(0, limit) : transactions;

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="h-16 bg-card/50 animate-pulse rounded-xl border border-white/5" />
        ))}
      </div>
    );
  }

  if (transactions.length === 0) {
    return (
      <div className="text-center py-20 text-muted-foreground bg-card/30 rounded-xl border border-dashed border-white/10">
        <Box className="w-12 h-12 mx-auto mb-3 opacity-20" />
        <p>No transactions found</p>
      </div>
    );
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'mint': return <ArrowDownLeft className="w-3 h-3 text-green-500" />;
      case 'burn': return <ArrowUpRight className="w-3 h-3 text-red-500" />;
      default: return <Repeat className="w-3 h-3 text-blue-500" />;
    }
  };

  const getExplorerUrl = (tx: TransactionResponse) => {
    switch (tx.blockchain) {
      case 'BTC': return `https://www.blockchain.com/explorer/transactions/btc/${tx.hash}`;
      case 'ETH': return `https://etherscan.io/tx/${tx.hash}`;
      case 'SOMNIA': return `https://explorer.somnia.network/tx/${tx.hash}`;
      default: return `#`;
    }
  };

  const getAddressUrl = (tx: TransactionResponse, address: string) => {
    switch (tx.blockchain) {
      case 'BTC': return `https://www.blockchain.com/explorer/addresses/btc/${address}`;
      case 'ETH': return `https://etherscan.io/address/${address}`;
      case 'SOMNIA': return `https://explorer.somnia.network/address/${address}`;
      default: return `#`;
    }
  };

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-white/5 bg-white/[0.02]">
              <th className="px-6 py-4 text-left text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Network</th>
              <th className="px-6 py-4 text-left text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Tx Hash</th>
              <th className="px-6 py-4 text-left text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Amount</th>
              <th className="px-6 py-4 text-left text-[10px] font-bold text-muted-foreground uppercase tracking-wider">From / To</th>
              <th className="px-6 py-4 text-right text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Time</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {items.map((tx) => (
              <tr 
                key={tx.hash} 
                className="group hover:bg-white/[0.02] transition-colors cursor-pointer active-elevate-2"
                onClick={() => setLocation(`/tx/${tx.hash}`)}
              >
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center gap-2">
                    {tx.tokenLogo && (
                      <img src={tx.tokenLogo} alt={tx.symbol} className="w-4 h-4 rounded-full" />
                    )}
                    <Badge variant="outline" className="text-[10px] font-mono border-primary/20 bg-primary/5">
                      {tx.blockchain}
                    </Badge>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center gap-2">
                    <span 
                      className="text-sm font-mono text-primary/80 group-hover:text-primary transition-colors underline-offset-4 hover:underline"
                      onClick={(e) => {
                        e.stopPropagation();
                        window.open(getExplorerUrl(tx), '_blank');
                      }}
                    >
                      {tx.hash.substring(0, 8)}...
                    </span>
                    {tx.xAlertText && (
                      <Twitter className="w-3 h-3 text-[#1DA1F2] opacity-80" />
                    )}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex flex-col">
                    <span className="text-sm font-bold text-white tabular-nums group-hover:text-primary transition-colors">
                      {Number(tx.amount).toLocaleString()} {tx.symbol}
                    </span>
                    <span className="text-xs text-muted-foreground tabular-nums">
                      ${Number(tx.amountUsd).toLocaleString()}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center gap-3 text-sm">
                    <div className="flex flex-col max-w-[120px]">
                      <span 
                        className="text-foreground truncate font-medium group-hover:text-white transition-colors hover:text-primary hover:underline cursor-pointer flex items-center gap-1.5"
                        onClick={(e) => {
                          e.stopPropagation();
                          window.open(getAddressUrl(tx, tx.fromAddress), '_blank');
                        }}
                      >
                        {tx.fromLabel && (
                          <img 
                            src={`https://logo.clearbit.com/${tx.fromLabel.toLowerCase().replace(/\s+/g, '')}.com`} 
                            onError={(e) => (e.currentTarget.style.display = 'none')}
                            className="w-3.5 h-3.5 rounded-sm"
                            alt=""
                          />
                        )}
                        {tx.fromLabel || tx.fromAddress.substring(0, 6) + "..."}
                      </span>
                    </div>
                    <div className="p-1 rounded-full bg-muted/30 group-hover:bg-primary/20 transition-colors">
                      {getTypeIcon(tx.transactionType)}
                    </div>
                    <div className="flex flex-col max-w-[120px]">
                      <span 
                        className="text-foreground truncate font-medium group-hover:text-white transition-colors hover:text-primary hover:underline cursor-pointer flex items-center gap-1.5"
                        onClick={(e) => {
                          e.stopPropagation();
                          window.open(getAddressUrl(tx, tx.toAddress), '_blank');
                        }}
                      >
                        {tx.toLabel && (
                          <img 
                            src={`https://logo.clearbit.com/${tx.toLabel.toLowerCase().replace(/\s+/g, '')}.com`}
                            onError={(e) => (e.currentTarget.style.display = 'none')}
                            className="w-3.5 h-3.5 rounded-sm"
                            alt=""
                          />
                        )}
                        {tx.toLabel || tx.toAddress.substring(0, 6) + "..."}
                      </span>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right">
                  <div className="flex flex-col items-end gap-1">
                    <span className="text-xs font-mono text-muted-foreground">
                      {formatDistanceToNow(new Date(tx.timestamp), { addSuffix: true })}
                    </span>
                    <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity text-primary" />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function BlockchainIcon({ chain }: { chain: string }) {
  const style = "w-8 h-8 rounded-full flex items-center justify-center bg-background border border-border";
  
  if (chain === "BTC") return <div className={`${style} text-orange-500`}><Bitcoin className="w-5 h-5" /></div>;
  if (chain === "ETH") return <div className={`${style} text-blue-400`}><Coins className="w-5 h-5" /></div>;
  if (chain === "SOL") return <div className={`${style} text-purple-500`}><Coins className="w-5 h-5" /></div>;
  if (chain === "SOMNIA") return <div className={`${style} text-green-400`}><Zap className="w-5 h-5" /></div>;
  
  return <div className={`${style} text-muted-foreground`}><Box className="w-5 h-5" /></div>;
}
