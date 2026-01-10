import { ArrowRight, Bitcoin, Box, Coins, ExternalLink, Twitter } from "lucide-react";
import { Link } from "wouter";
import { formatDistanceToNow } from "date-fns";
import type { TransactionResponse } from "@shared/routes";

interface TransactionTableProps {
  transactions: TransactionResponse[];
  isLoading: boolean;
  limit?: number;
}

export function TransactionTable({ transactions, isLoading, limit }: TransactionTableProps) {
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

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-white/5 bg-white/[0.02]">
              <th className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Blockchain</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Tx Hash</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Amount</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">From / To</th>
              <th className="px-6 py-4 text-right text-xs font-semibold text-muted-foreground uppercase tracking-wider">Time</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {items.map((tx) => (
              <tr key={tx.hash} className="group hover:bg-white/[0.02] transition-colors">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center gap-2">
                    <BlockchainIcon chain={tx.blockchain} />
                    <span className="font-medium text-sm text-foreground">{tx.blockchain}</span>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center gap-2">
                    <Link href={`/tx/${tx.hash}`} className="flex items-center gap-1.5 text-sm font-mono text-primary/80 hover:text-primary transition-colors">
                      {tx.hash.substring(0, 8)}...
                      <ExternalLink className="w-3 h-3 opacity-50" />
                    </Link>
                    {tx.xAlertText && (
                      <Twitter className="w-3 h-3 text-[#1DA1F2] opacity-80" title="X-Ready Alert Available" />
                    )}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex flex-col">
                    <span className="text-sm font-bold text-white tabular-nums">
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
                      <span className="text-foreground truncate font-medium" title={tx.fromLabel || tx.fromAddress}>
                        {tx.fromLabel || "Unknown Wallet"}
                      </span>
                      <span className="text-xs text-muted-foreground font-mono truncate opacity-60">
                        {tx.fromAddress.substring(0, 6)}...
                      </span>
                    </div>
                    <ArrowRight className="w-4 h-4 text-muted-foreground/50" />
                    <div className="flex flex-col max-w-[120px]">
                      <span className="text-foreground truncate font-medium" title={tx.toLabel || tx.toAddress}>
                        {tx.toLabel || "Unknown Wallet"}
                      </span>
                      <span className="text-xs text-muted-foreground font-mono truncate opacity-60">
                        {tx.toAddress.substring(0, 6)}...
                      </span>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right">
                  <span className="text-xs font-mono text-muted-foreground">
                    {formatDistanceToNow(new Date(tx.timestamp), { addSuffix: true })}
                  </span>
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
  
  return <div className={`${style} text-muted-foreground`}><Box className="w-5 h-5" /></div>;
}
