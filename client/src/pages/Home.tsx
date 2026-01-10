import { useTransactions, useStats } from "@/hooks/use-transactions";
import { TransactionTable } from "@/components/TransactionTable";
import { StatsCard } from "@/components/StatsCard";
import { Activity, ArrowUpRight, DollarSign, TrendingUp } from "lucide-react";
import bannerImg from "@assets/image_1768056333611.png";

export default function Home() {
  const { data: transactions, isLoading: isLoadingTx } = useTransactions({ limit: 10 });
  const { data: stats } = useStats();

  return (
    <div className="space-y-8 animate-enter">
      {/* Hero / Banner Section */}
      <div className="relative overflow-hidden rounded-2xl border border-white/10 shadow-2xl">
        <div className="absolute inset-0 bg-gradient-to-r from-background/90 via-background/60 to-transparent z-10" />
        <img src={bannerImg} alt="Banner" className="w-full h-48 object-cover object-center opacity-60" />
        <div className="absolute inset-0 z-20 p-8 flex flex-col justify-center">
          <h2 className="text-3xl md:text-4xl font-bold font-display text-white mb-2">
            Track the <span className="text-primary">Whales</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-xl">
            Real-time monitoring of high-value cryptocurrency transactions across Bitcoin, Ethereum, and Solana.
          </p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatsCard
          title="24h Volume"
          value={`$${stats?.totalVolume24h ? (stats.totalVolume24h / 1000000).toFixed(1) + 'M' : '0'}`}
          subValue="Total value moved across tracked chains"
          icon={<DollarSign className="w-12 h-12" />}
        />
        <StatsCard
          title="Largest Transaction"
          value={`$${stats?.largestTx24h ? (stats.largestTx24h / 1000000).toFixed(1) + 'M' : '0'}`}
          subValue="Highest value single transfer"
          icon={<ArrowUpRight className="w-12 h-12" />}
        />
        <StatsCard
          title="Active Whales"
          value={stats?.activeWhales24h?.toString() || "0"}
          subValue="Unique large wallets active today"
          icon={<Activity className="w-12 h-12" />}
        />
      </div>

      {/* Main Content Area */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-bold text-white flex items-center gap-2">
            <TrendingUp className="text-primary w-5 h-5" />
            Live Transactions
          </h3>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            Auto-refreshing every 5s
          </div>
        </div>
        
        <TransactionTable 
          transactions={transactions || []} 
          isLoading={isLoadingTx} 
        />
      </div>
    </div>
  );
}
