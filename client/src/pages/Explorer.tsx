import { useState } from "react";
import { useTransactions } from "@/hooks/use-transactions";
import { TransactionTable } from "@/components/TransactionTable";
import { Filter, Search } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Explorer() {
  const [activeFilter, setActiveFilter] = useState<string | undefined>(undefined);
  const { data: transactions, isLoading } = useTransactions({ 
    limit: 50,
    blockchain: activeFilter 
  });

  const filters = [
    { id: undefined, label: "All Chains" },
    { id: "BTC", label: "Bitcoin" },
    { id: "ETH", label: "Ethereum" },
    { id: "SOL", label: "Solana" },
  ];

  return (
    <div className="space-y-6 animate-enter">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold font-display text-white mb-1">Explorer</h2>
          <p className="text-muted-foreground">Browse historical whale movements.</p>
        </div>

        {/* Filter Bar */}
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

      <div className="relative">
        {/* Simple search input mock */}
        <div className="absolute left-4 top-3.5 z-10 pointer-events-none">
          <Search className="w-4 h-4 text-muted-foreground" />
        </div>
        <input 
          type="text" 
          placeholder="Search by wallet address or transaction hash..." 
          className="w-full bg-card border border-border rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all placeholder:text-muted-foreground/50 mb-6"
        />
      </div>

      <div className="bg-card rounded-xl border border-border overflow-hidden">
        <div className="p-4 border-b border-white/5 flex items-center justify-between">
          <h3 className="font-medium text-white flex items-center gap-2">
            <Filter className="w-4 h-4 text-primary" />
            Recent Transactions
          </h3>
          <span className="text-xs text-muted-foreground font-mono">
            Showing last 50
          </span>
        </div>
        
        <TransactionTable 
          transactions={transactions || []} 
          isLoading={isLoading} 
        />
      </div>
    </div>
  );
}
