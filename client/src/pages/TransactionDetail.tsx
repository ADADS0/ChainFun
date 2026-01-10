import { useRoute } from "wouter";
import { useTransaction } from "@/hooks/use-transactions";
import { ArrowLeft, Copy, CheckCircle2, Share2, Wallet, Calendar, Twitter } from "lucide-react";
import { Link } from "wouter";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";

export default function TransactionDetail() {
  const [, params] = useRoute("/tx/:hash");
  const hash = params?.hash || "";
  const { data: tx, isLoading } = useTransaction(hash);
  const { toast } = useToast();

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied!",
      description: `${label} copied to clipboard`,
    });
  };

  if (isLoading) {
    return <div className="flex items-center justify-center h-[60vh] text-primary animate-pulse">Loading Details...</div>;
  }

  if (!tx) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-bold text-white mb-4">Transaction Not Found</h2>
        <Link href="/" className="text-primary hover:underline">Return to Dashboard</Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto animate-enter pb-10">
      <Link href="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors mb-6">
        <ArrowLeft className="w-4 h-4" />
        Back to Dashboard
      </Link>

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold font-display text-white mb-2">Transaction Details</h1>
          <div className="flex items-center gap-2 text-sm text-muted-foreground font-mono bg-card/50 px-3 py-1 rounded-full border border-white/5 w-fit">
            <span>{tx.blockchain} Network</span>
            <span className="w-1 h-1 rounded-full bg-white/20" />
            <span className="truncate max-w-[200px] md:max-w-md text-white/80">{tx.hash}</span>
            <button 
              className="text-primary hover:text-primary/80 transition-colors ml-2" 
              title="Copy Hash"
              onClick={() => copyToClipboard(tx.hash, "Hash")}
            >
              <Copy className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
        <div className="hidden md:flex flex-col items-end">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-green-500/10 text-green-400 text-sm font-medium border border-green-500/20">
            <CheckCircle2 className="w-4 h-4" />
            Confirmed
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Main Info Card */}
        <div className="md:col-span-2 space-y-6">
          <div className="bg-card rounded-2xl border border-border p-6 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-32 bg-primary/5 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none" />
            
            <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-6">Transfer Summary</h3>
            
            <div className="flex flex-col items-center justify-center py-8 relative">
              <div className="absolute left-6 top-6 flex items-center gap-2">
                {tx.tokenLogo && (
                  <img src={tx.tokenLogo} className="w-8 h-8 rounded-full bg-white/5" alt={tx.symbol} />
                )}
                <span className="text-sm font-bold text-white">{tx.symbol}</span>
              </div>
              <div className="text-center z-10">
                <p className="text-5xl font-bold text-white tracking-tight text-glow mb-2">
                  {Number(tx.amount).toLocaleString()} {tx.symbol}
                </p>
                <p className="text-xl text-muted-foreground font-mono">
                  ${Number(tx.amountUsd).toLocaleString()} USD
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-8 pt-8 border-t border-white/5">
              <div className="p-4 rounded-xl bg-background/50 border border-white/5">
                <div className="flex items-center gap-2 mb-3 text-muted-foreground">
                  <Wallet className="w-4 h-4" />
                  <span className="text-xs font-bold uppercase">From</span>
                </div>
                <p className="text-white font-medium mb-1">{tx.fromLabel || "Unknown Wallet"}</p>
                <p className="text-xs text-muted-foreground font-mono break-all">{tx.fromAddress}</p>
              </div>

              <div className="p-4 rounded-xl bg-background/50 border border-white/5">
                <div className="flex items-center gap-2 mb-3 text-muted-foreground">
                  <Wallet className="w-4 h-4" />
                  <span className="text-xs font-bold uppercase">To</span>
                </div>
                <p className="text-white font-medium mb-1">{tx.toLabel || "Unknown Wallet"}</p>
                <p className="text-xs text-muted-foreground font-mono break-all">{tx.toAddress}</p>
              </div>
            </div>
          </div>

          {/* X-Ready Alert Section */}
          {tx.xAlertText && (
            <div className="bg-card rounded-2xl border border-border p-6 shadow-xl">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                  <Twitter className="w-4 h-4 text-[#1DA1F2]" />
                  X-Ready Alert
                </h3>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => copyToClipboard(tx.xAlertText!, "Alert text")}
                  className="gap-2"
                >
                  <Copy className="w-3.5 h-3.5" />
                  Copy for X
                </Button>
              </div>
              <div className="bg-background/50 border border-white/5 rounded-xl p-4 font-sans text-sm text-white/90 whitespace-pre-wrap">
                {tx.xAlertText}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar Info */}
        <div className="space-y-6">
          <div className="bg-card rounded-2xl border border-border p-6">
            <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-4">Meta Data</h3>
            
            <ul className="space-y-4">
              <li className="flex flex-col gap-1">
                <span className="text-xs text-muted-foreground flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  Timestamp
                </span>
                <span className="text-sm text-white font-mono">
                  {format(new Date(tx.timestamp), "PPpp")}
                </span>
              </li>
              <li className="flex flex-col gap-1">
                <span className="text-xs text-muted-foreground">Transaction Type</span>
                <span className="text-sm text-white capitalize px-2 py-0.5 rounded bg-white/5 w-fit border border-white/5">
                  {tx.transactionType}
                </span>
              </li>
              <li className="flex flex-col gap-1">
                <span className="text-xs text-muted-foreground">Network Fee</span>
                <span className="text-sm text-white font-mono">0.00045 {tx.symbol} (Est.)</span>
              </li>
            </ul>

            <button className="w-full mt-6 py-2.5 rounded-lg border border-border hover:bg-white/5 transition-colors text-sm font-medium flex items-center justify-center gap-2 text-muted-foreground hover:text-white">
              <Share2 className="w-4 h-4" />
              Share Transaction
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
