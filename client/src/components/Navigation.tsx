import { Link, useLocation } from "wouter";
import { LayoutDashboard, List, PieChart, Twitter, Zap, Layers, Building2, Globe, ShieldAlert, BarChart3, ChevronRight } from "lucide-react";
import logoImg from "@assets/image_1768056312720.png";
import bybitLogo from "@assets/bybit-logotype-250x250-transparent-darkmode-mono-1@2x-CDQ0uDAG_1768133409623.png";
import { cn } from "@/lib/utils";

export function Navigation() {
  const [location] = useLocation();

  const navItems = [
    { href: "/", label: "Intelligence", icon: Zap },
    { href: "/explorer", label: "Explorer", icon: Layers },
    { href: "/analytics", label: "Institutional", icon: Building2 },
    { href: "/global", label: "Global Flow", icon: Globe },
    { href: "/alerts", label: "Whale Alerts", icon: ShieldAlert },
  ];

  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-64 border-r border-border bg-card/50 backdrop-blur-xl hidden lg:flex flex-col">
      <div className="p-6 flex items-center gap-3 border-b border-white/5">
        <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shadow-lg shadow-primary/20">
          <Layers className="text-primary-foreground w-6 h-6" />
        </div>
        <div className="flex flex-col">
          <h1 className="text-lg font-bold tracking-tight text-white font-display leading-none uppercase">
            ChainFund <span className="text-primary block text-[10px] tracking-[0.2em] mt-1">Live Tracker</span>
          </h1>
        </div>
      </div>

      <nav className="flex-1 px-4 py-6 space-y-2">
        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest px-4 mb-2">Terminal</p>
        {navItems.map((item) => {
          const isActive = location === item.href;
          const Icon = item.icon;
          
          return (
            <Link 
              key={item.href} 
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group hover-elevate cursor-pointer",
                isActive 
                  ? "bg-primary/10 text-primary font-medium shadow-sm shadow-primary/5" 
                  : "text-muted-foreground hover:text-foreground hover:bg-white/5"
              )}
            >
              <Icon className={cn("w-5 h-5", isActive ? "text-primary" : "group-hover:text-primary transition-colors")} />
              <span className="flex-1">{item.label}</span>
              {isActive && <ChevronRight className="w-4 h-4" />}
            </Link>
          );
        })}

        <div className="pt-6 space-y-2">
          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest px-4 mb-2">Partners</p>
          <div className="px-4">
            <div className="h-11 rounded-xl flex items-center justify-center opacity-70 grayscale hover:grayscale-0 transition-all duration-300 cursor-pointer border border-white/5 hover:border-white/10">
              <img src={bybitLogo} alt="Bybit" className="h-4 invert" />
            </div>
          </div>
        </div>
      </nav>

      <div className="p-6 space-y-4 border-t border-white/5">
        <div className="p-4 rounded-2xl bg-primary/5 border border-primary/10 space-y-3">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-primary" />
            <span className="text-xs font-bold text-white uppercase tracking-wider font-display">Market Data</span>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between items-center text-[10px]">
              <span className="text-muted-foreground font-medium uppercase tracking-tighter">BTC Index</span>
              <span className="text-green-400 font-mono font-bold">$96,420.50</span>
            </div>
            <div className="flex justify-between items-center text-[10px]">
              <span className="text-muted-foreground font-medium uppercase tracking-tighter">ETH Index</span>
              <span className="text-red-400 font-mono font-bold">$3,412.15</span>
            </div>
            <div className="flex justify-between items-center text-[10px]">
              <span className="text-muted-foreground font-medium uppercase tracking-tighter">Somnia Index</span>
              <span className="text-blue-400 font-mono font-bold">$1.00</span>
            </div>
          </div>
        </div>

        <a 
          href="https://x.com/SwasimmD14750" 
          target="_blank" 
          rel="noopener noreferrer"
          className="flex items-center gap-3 px-4 py-2 rounded-lg text-sm text-muted-foreground hover:text-white hover:bg-white/5 transition-all group"
        >
          <Twitter className="w-4 h-4 text-[#1DA1F2] group-hover:scale-110 transition-transform" />
          Follow on X
        </a>
      </div>
    </aside>
  );
}

export function MobileHeader() {
  return (
    <header className="lg:hidden h-16 border-b border-border bg-card flex items-center px-4 justify-between sticky top-0 z-50">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
          <Layers className="text-primary-foreground w-5 h-5" />
        </div>
        <span className="font-bold text-white font-display uppercase tracking-tight">ChainFund</span>
      </div>
    </header>
  );
}
