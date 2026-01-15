import { useRoute, useLocation } from "wouter";
import { useTransaction } from "@/hooks/use-transactions";
import { 
  ArrowLeft, 
  Copy, 
  CheckCircle2, 
  Share2, 
  Wallet, 
  Calendar, 
  Twitter,
  Database,
  Shield,
  Zap,
  Check,
  ExternalLink
} from "lucide-react";
import { Link } from "wouter";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function TransactionDetail() {
  const [, params] = useRoute("/tx/:hash");
  const [, setLocation] = useLocation();
  const hash = params?.hash || "";
  const { data: tx, isLoading } = useTransaction(hash);
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  const getWhaleIcon = (level: string) => {
    switch (level.toUpperCase()) {
      case 'SHRIMP': return '🦐';
      case 'CRAB': return '🦀';
      case 'OCTOPUS': return '🐙';
      case 'FISH': return '🐟';
      case 'DOLPHIN': return '🐬';
      case 'SHARK': return '🦈';
      case 'WHALE': return '🐋';
      case 'HUMPBACK': return '🐳';
      default: return '🦐';
    }
  };

  const calculateWhaleLevel = (amount: number, symbol: string) => {
    let btcEq = amount;
    if (symbol === 'ETH') btcEq = amount / 30;
    if (symbol === 'SOMNIA') btcEq = amount / 100000;

    if (btcEq < 1) return 'SHRIMP';
    if (btcEq < 10) return 'CRAB';
    if (btcEq < 50) return 'OCTOPUS';
    if (btcEq < 100) return 'FISH';
    if (btcEq < 500) return 'DOLPHIN';
    if (btcEq < 1000) return 'SHARK';
    if (btcEq < 5000) return 'WHALE';
    return 'HUMPBACK';
  };

  const copyToClipboard = async (text: string, label: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    toast({
      title: "Copied!",
      description: `${label} copied to clipboard`,
    });
    setTimeout(() => setCopied(false), 2000);
  };

  const shareOnX = () => {
    if (!tx?.xAlertText) return;
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(tx.xAlertText)}`;
    window.open(url, "_blank");
  };

  const getExplorerUrl = (blockchain: string, hash: string) => {
    switch (blockchain) {
      case 'BTC': return `https://www.blockchain.com/explorer/transactions/btc/${hash}`;
      case 'ETH': return `https://etherscan.io/tx/${hash}`;
      case 'SOMNIA': return `https://explorer.somnia.network/tx/${hash}`;
      default: return `#`;
    }
  };

  const getAddressUrl = (blockchain: string, address: string) => {
    switch (blockchain) {
      case 'BTC': return `https://www.blockchain.com/explorer/addresses/btc/${address}`;
      case 'ETH': return `https://etherscan.io/address/${address}`;
      case 'SOMNIA': return `https://explorer.somnia.network/address/${address}`;
      default: return `#`;
    }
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

  const marketData = tx.marketData ? JSON.parse(tx.marketData) : null;

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between">
        <Button 
          variant="ghost" 
          onClick={() => setLocation("/")}
          size="sm"
          className="hover-elevate"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Dashboard
        </Button>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => copyToClipboard(tx.xAlertText || "", "Alert text")}
            className="hover-elevate"
          >
            {copied ? <Check className="mr-2 h-4 w-4" /> : <Copy className="mr-2 h-4 w-4" />}
            Copy for X
          </Button>
          <Button 
            variant="default" 
            size="sm" 
            onClick={shareOnX}
            className="bg-[#1DA1F2] hover:bg-[#1a91da] text-white hover-elevate"
          >
            <Twitter className="mr-2 h-4 w-4" />
            Post on X
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card className="overflow-hidden border-primary/10">
            <CardHeader className="bg-muted/30 pb-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  {tx.tokenLogo && (
                    <img src={tx.tokenLogo} alt={tx.symbol} className="w-8 h-8 rounded-full border border-primary/20" />
                  )}
                  <div>
                    <CardTitle className="text-xl flex items-center gap-2">
                      <span className="text-2xl font-bold">{Number(tx.amount).toLocaleString(undefined, { maximumFractionDigits: 4 })}</span>
                      <span className="text-muted-foreground">{tx.symbol}</span>
                      <Badge variant="outline" className="text-xs uppercase ml-2">
                        {tx.blockchain}
                      </Badge>
                      <Badge variant="secondary" className="text-[10px] bg-primary/10 text-primary border-primary/20 gap-1 ml-2">
                        {getWhaleIcon(calculateWhaleLevel(Number(tx.amount), tx.symbol))} {calculateWhaleLevel(Number(tx.amount), tx.symbol)}
                      </Badge>
                    </CardTitle>
                    <p 
                      className="text-sm text-muted-foreground font-mono hover:text-primary hover:underline cursor-pointer transition-colors mt-1"
                      onClick={() => window.open(getExplorerUrl(tx.blockchain, tx.hash), '_blank')}
                    >
                      {tx.hash}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-primary">
                    ${Number(tx.amountUsd).toLocaleString()}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Estimated Value
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-6 space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground uppercase tracking-wider font-semibold">
                    <Database className="w-4 h-4" /> From
                  </div>
                  <div className="p-4 rounded-lg bg-muted/20 border border-primary/5">
                    <div className="font-bold text-lg mb-1 flex items-center gap-2">
                      {tx.fromLabel && (
                        <div className="w-5 h-5 rounded-sm bg-white/10 flex items-center justify-center overflow-hidden border border-white/5 p-0.5">
                          <img 
                            src={`https://logo.clearbit.com/${tx.fromLabel.toLowerCase().replace(/\s+/g, '')}.com`} 
                            onError={(e) => {
                              const target = e.currentTarget;
                              const label = tx.fromLabel?.toLowerCase().replace(/\s+/g, '');
                              if (label === 'binance') target.src = 'https://assets.coingecko.com/markets/images/52/small/binance.png';
                              else if (label === 'coinbase') target.src = 'https://assets.coingecko.com/markets/images/23/small/coinbase.png';
                              else if (label === 'kraken') target.src = 'https://assets.coingecko.com/markets/images/29/small/kraken.png';
                              else target.style.display = 'none';
                            }}
                            className="w-full h-full object-contain"
                            alt=""
                          />
                        </div>
                      )}
                      {tx.fromLabel || "Unknown Whale"}
                    </div>
                    <div 
                      className="text-sm font-mono text-muted-foreground break-all hover:text-primary hover:underline cursor-pointer transition-colors"
                      onClick={() => window.open(getAddressUrl(tx.blockchain, tx.fromAddress), '_blank')}
                    >
                      {tx.fromAddress}
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground uppercase tracking-wider font-semibold">
                    <Shield className="w-4 h-4" /> To
                  </div>
                  <div className="p-4 rounded-lg bg-muted/20 border border-primary/5">
                    <div className="font-bold text-lg mb-1 flex items-center gap-2">
                      {tx.toLabel && (
                        <div className="w-5 h-5 rounded-sm bg-white/10 flex items-center justify-center overflow-hidden border border-white/5 p-0.5">
                          <img 
                            src={`https://logo.clearbit.com/${tx.toLabel.toLowerCase().replace(/\s+/g, '')}.com`} 
                            onError={(e) => {
                              const target = e.currentTarget;
                              const label = tx.toLabel?.toLowerCase().replace(/\s+/g, '');
                              if (label === 'binance') target.src = 'https://assets.coingecko.com/markets/images/52/small/binance.png';
                              else if (label === 'coinbase') target.src = 'https://assets.coingecko.com/markets/images/23/small/coinbase.png';
                              else if (label === 'kraken') target.src = 'https://assets.coingecko.com/markets/images/29/small/kraken.png';
                              else target.style.display = 'none';
                            }}
                            className="w-full h-full object-contain"
                            alt=""
                          />
                        </div>
                      )}
                      {tx.toLabel || "Unknown Wallet"}
                      {tx.toType && (
                        <Badge variant="secondary" className="text-[10px] h-4">
                          {tx.toType}
                        </Badge>
                      )}
                    </div>
                    <div 
                      className="text-sm font-mono text-muted-foreground break-all hover:text-primary hover:underline cursor-pointer transition-colors"
                      onClick={() => window.open(getAddressUrl(tx.blockchain, tx.toAddress), '_blank')}
                    >
                      {tx.toAddress}
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-primary/5">
                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
                  <Zap className="w-4 h-4" /> Market Context
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="p-3 rounded-md bg-muted/10">
                    <div className="text-xs text-muted-foreground mb-1">Market Cap</div>
                    <div className="font-bold">{marketData?.mcap || "N/A"}</div>
                  </div>
                  <div className="p-3 rounded-md bg-muted/10">
                    <div className="text-xs text-muted-foreground mb-1">24h Change</div>
                    <div className={`font-bold ${marketData?.change24h?.startsWith('+') ? 'text-green-500' : 'text-red-500'}`}>
                      {marketData?.change24h || "0.0%"}
                    </div>
                  </div>
                  <div className="p-3 rounded-md bg-muted/10">
                    <div className="text-xs text-muted-foreground mb-1">Type</div>
                    <Badge className="mt-1 capitalize" variant="outline">{tx.transactionType}</Badge>
                  </div>
                  <div className="p-3 rounded-md bg-muted/10">
                    <div className="text-xs text-muted-foreground mb-1">Time</div>
                    <div className="text-sm">{new Date(tx.timestamp).toLocaleString()}</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="border-primary/10">
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2">
                <Share2 className="w-4 h-4" /> X Alert Preview
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="p-4 rounded-lg bg-[#15202B] text-white font-sans whitespace-pre-wrap text-sm border border-white/10">
                {tx.xAlertText}
              </div>
              <Button 
                variant="outline" 
                className="w-full mt-4 hover-elevate"
                onClick={shareOnX}
              >
                <Twitter className="mr-2 h-4 w-4 text-[#1DA1F2]" />
                Share Analysis
              </Button>
            </CardContent>
          </Card>

          <Card className="bg-primary/5 border-primary/20">
            <CardContent className="pt-6">
              <p className="text-xs text-muted-foreground leading-relaxed italic">
                This transaction has been verified on-chain. Large transfers between wallets and exchanges can indicate significant market movements. Use this data for institutional research.
              </p>
              <Button 
                variant="ghost" 
                size="sm" 
                className="mt-2 p-0 h-auto text-xs text-primary hover:underline hover:bg-transparent"
                onClick={() => window.open(getExplorerUrl(tx.blockchain, tx.hash), '_blank')}
              >
                View on Explorer <ExternalLink className="ml-1 h-3 w-3" />
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
