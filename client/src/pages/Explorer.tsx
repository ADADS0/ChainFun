import { useState } from "react";
import { useTransactions } from "@/hooks/use-transactions";
import { TransactionTable } from "@/components/TransactionTable";
import { 
  Filter, 
  Search, 
  Activity, 
  Building2, 
  Gem, 
  ShieldCheck, 
  ArrowUpRight,
  Layers
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

export default function Explorer() {
  const [activeFilter, setActiveFilter] = useState<string | undefined>(undefined);
  const [whaleFilter, setWhaleFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const { data: transactions, isLoading } = useTransactions({ 
    limit: 50,
    blockchain: activeFilter 
  });

  const filters = [
    { id: undefined, label: "All Chains" },
    { id: "BTC", label: "Bitcoin" },
    { id: "ETH", label: "Ethereum" },
    { id: "SOMNIA", label: "Somnia" },
  ];

  const whaleFilters = [
    { id: "all", label: "All Sizes", icon: "🌐" },
    { id: "shrimp", label: "Shrimp (<1 BTC)", icon: "🦐" },
    { id: "crab", label: "Crab (1-10 BTC)", icon: "🦀" },
    { id: "octopus", label: "Octopus (10-50 BTC)", icon: "🐙" },
    { id: "fish", label: "Fish (50-100 BTC)", icon: "🐟" },
    { id: "dolphin", label: "Dolphin (100-500 BTC)", icon: "🐬" },
    { id: "shark", label: "Shark (500-1K BTC)", icon: "🦈" },
    { id: "whale", label: "Whale (1K-5K BTC)", icon: "🐋" },
    { id: "humpback", label: "Humpback (>5K BTC)", icon: "🐳" },
  ];

  const filteredTransactions = transactions?.filter(tx => {
    const matchesSearch = tx.hash.toLowerCase().includes(search.toLowerCase()) ||
                         tx.fromLabel?.toLowerCase().includes(search.toLowerCase()) ||
                         tx.toLabel?.toLowerCase().includes(search.toLowerCase());
    
    if (whaleFilter === "all") return matchesSearch;
    
    let btcEq = Number(tx.amount);
    if (tx.symbol === 'ETH') btcEq = Number(tx.amount) / 30;
    if (tx.symbol === 'SOMNIA') btcEq = Number(tx.amount) / 100000;
    
    switch(whaleFilter) {
      case 'shrimp': return matchesSearch && btcEq < 1;
      case 'crab': return matchesSearch && btcEq >= 1 && btcEq < 10;
      case 'octopus': return matchesSearch && btcEq >= 10 && btcEq < 50;
      case 'fish': return matchesSearch && btcEq >= 50 && btcEq < 100;
      case 'dolphin': return matchesSearch && btcEq >= 100 && btcEq < 500;
      case 'shark': return matchesSearch && btcEq >= 500 && btcEq < 1000;
      case 'whale': return matchesSearch && btcEq >= 1000 && btcEq < 5000;
      case 'humpback': return matchesSearch && btcEq >= 5000;
      default: return matchesSearch;
    }
  });

  const stats = [
    { label: "Active Nodes", value: "1,248", icon: Activity, color: "text-blue-500" },
    { label: "Institutional", value: "42", icon: Building2, color: "text-purple-500" },
    { label: "Whale Alerts", value: "856", icon: Gem, color: "text-amber-500" },
    { label: "Verified", value: "100%", icon: ShieldCheck, color: "text-green-500" },
  ];

  return (
    <div className="p-4 md:p-6 space-y-6 animate-enter">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-display text-white mb-2">Institutional Explorer</h1>
          <p className="text-muted-foreground">Monitoring high-value movements across the ecosystem</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="bg-primary/5 border-primary/20 text-primary py-1 px-3">
            <Activity className="w-3 h-3 mr-2 animate-pulse" />
            Live Network Status: Operational
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="bg-card/50 border-white/5 hover:border-primary/20 transition-all hover-elevate">
            <CardHeader className="p-4 pb-2">
              <stat.icon className={cn("w-4 h-4", stat.color)} />
            </CardHeader>
            <CardContent className="p-4 pt-0">
              <div className="text-2xl font-bold text-white">{stat.value}</div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider">{stat.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex flex-col md:flex-row md:items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Search by wallet address or transaction hash..." 
            className="pl-10 bg-card border-border rounded-xl py-3 text-sm focus:outline-none focus:ring-1 focus:ring-primary/50 transition-all placeholder:text-muted-foreground/50"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        
        <div className="flex flex-wrap items-center gap-2 bg-card border border-border p-1.5 rounded-xl">
          {filters.map((filter) => (
            <button
              key={filter.label}
              onClick={() => setActiveFilter(filter.id)}
              className={cn(
                "px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200",
                activeFilter === filter.id
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-white hover:bg-white/5"
              )}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 bg-card/30 border border-white/5 p-2 rounded-xl overflow-x-auto no-scrollbar">
        {whaleFilters.map((wf) => (
          <button
            key={wf.id}
            onClick={() => setWhaleFilter(wf.id)}
            className={cn(
              "px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5",
              whaleFilter === wf.id
                ? "bg-primary/20 text-primary border border-primary/30"
                : "text-muted-foreground hover:text-white bg-white/5 border border-transparent"
            )}
          >
            <span>{wf.icon}</span>
            {wf.label}
          </button>
        ))}
      </div>

      <Card className="border-white/5 bg-card/30 backdrop-blur-sm overflow-hidden">
        <CardHeader className="border-b border-white/5 bg-muted/20">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-primary" />
            <CardTitle className="text-sm font-medium">Global Transaction Ledger</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <TransactionTable 
            transactions={filteredTransactions || []} 
            isLoading={isLoading} 
          />
          {!isLoading && filteredTransactions?.length === 0 && (
            <div className="p-20 text-center">
              <p className="text-muted-foreground">No transactions matching your criteria</p>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex items-center justify-center p-4">
        <p className="text-xs text-muted-foreground flex items-center gap-2">
          Data provided by Real-Time RPC Nodes & CoinGecko Intelligence 
          <ArrowUpRight className="w-3 h-3" />
        </p>
      </div>
    </div>
  );
}
