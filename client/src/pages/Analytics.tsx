import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { useStats } from "@/hooks/use-transactions";
import { ArrowUpRight, TrendingUp } from 'lucide-react';

export default function Analytics() {
  const { data: stats } = useStats();

  // Mock data for charts since we only have single stats points
  const volumeData = [
    { name: '00:00', volume: 4000 },
    { name: '04:00', volume: 3000 },
    { name: '08:00', volume: 2000 },
    { name: '12:00', volume: 2780 },
    { name: '16:00', volume: 1890 },
    { name: '20:00', volume: 2390 },
    { name: '24:00', volume: 3490 },
  ];

  return (
    <div className="space-y-8 animate-enter">
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl font-bold font-display text-white">Whale Analytics</h2>
        <p className="text-muted-foreground">Visualizing large capital movements over time.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Main Chart Card */}
        <div className="bg-card rounded-2xl border border-border p-6 shadow-xl lg:col-span-2">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <TrendingUp className="text-primary w-5 h-5" />
                24h Volume Trend
              </h3>
              <p className="text-sm text-muted-foreground mt-1">Aggregate transaction volume across all tracked chains</p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-white font-mono">
                ${stats?.totalVolume24h ? (stats.totalVolume24h / 1000000).toFixed(1) : '0'}M
              </p>
              <p className="text-xs text-green-400 flex items-center justify-end gap-1">
                <ArrowUpRight className="w-3 h-3" />
                +12.5% vs yesterday
              </p>
            </div>
          </div>
          
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={volumeData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis 
                  dataKey="name" 
                  stroke="#64748b" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false} 
                />
                <YAxis 
                  stroke="#64748b" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false}
                  tickFormatter={(value) => `$${value/1000}M`}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '8px' }}
                  itemStyle={{ color: '#fff' }}
                  cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                />
                <Bar dataKey="volume" radius={[4, 4, 0, 0]}>
                  {volumeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill="hsl(43, 96%, 64%)" opacity={0.8} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Secondary Info Card */}
        <div className="bg-card rounded-2xl border border-border p-6">
          <h3 className="font-bold text-white mb-4">Market Sentiment</h3>
          <div className="flex items-center gap-4 mb-4">
            <div className="h-2 flex-1 rounded-full bg-white/10 overflow-hidden flex">
              <div className="bg-green-500 w-[65%]" />
              <div className="bg-red-500 w-[35%]" />
            </div>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-green-400 font-medium">65% Buying</span>
            <span className="text-red-400 font-medium">35% Selling</span>
          </div>
          <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
            Whale activity suggests accumulation phase. Large wallets are moving funds off-exchange, typically a bullish signal for the medium term.
          </p>
        </div>

        <div className="bg-card rounded-2xl border border-border p-6">
          <h3 className="font-bold text-white mb-4">Top Active Chains</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 rounded-lg bg-background/50 border border-white/5">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-orange-500/20 text-orange-500 flex items-center justify-center font-bold text-xs">BTC</div>
                <span className="font-medium text-white">Bitcoin</span>
              </div>
              <span className="text-sm font-mono text-muted-foreground">$142M Vol</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg bg-background/50 border border-white/5">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-blue-500/20 text-blue-500 flex items-center justify-center font-bold text-xs">ETH</div>
                <span className="font-medium text-white">Ethereum</span>
              </div>
              <span className="text-sm font-mono text-muted-foreground">$98M Vol</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
