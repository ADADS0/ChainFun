import { Link, useLocation } from "wouter";
import { LayoutDashboard, List, PieChart, Twitter } from "lucide-react";
import logoImg from "@assets/image_1768056312720.png";
import { cn } from "@/lib/utils";

export function Navigation() {
  const [location] = useLocation();

  const navItems = [
    { href: "/", label: "Dashboard", icon: LayoutDashboard },
    { href: "/explorer", label: "Explorer", icon: List },
    { href: "/analytics", label: "Analytics", icon: PieChart },
  ];

  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-64 border-r border-border bg-card/50 backdrop-blur-xl hidden lg:flex flex-col">
      <div className="p-6 flex items-center gap-3 border-b border-white/5">
        <img src={logoImg} alt="ChainFund Whale" className="w-10 h-10 rounded-lg shadow-lg shadow-primary/20" />
        <h1 className="text-xl font-bold tracking-tight text-white font-display">
          ChainFund <span className="text-primary">Live</span>
        </h1>
      </div>

      <nav className="flex-1 px-4 py-6 space-y-2">
        {navItems.map((item) => {
          const isActive = location === item.href;
          const Icon = item.icon;
          
          return (
            <Link 
              key={item.href} 
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group",
                isActive 
                  ? "bg-primary/10 text-primary font-medium shadow-sm shadow-primary/5" 
                  : "text-muted-foreground hover:text-foreground hover:bg-white/5"
              )}
            >
              <Icon className={cn("w-5 h-5", isActive ? "text-primary" : "group-hover:text-primary transition-colors")} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-6 space-y-4 border-t border-white/5">
        <a 
          href="https://x.com/SwasimmD14750" 
          target="_blank" 
          rel="noopener noreferrer"
          className="flex items-center gap-3 px-4 py-2 rounded-lg text-sm text-muted-foreground hover:text-white hover:bg-white/5 transition-all group"
        >
          <Twitter className="w-4 h-4 text-[#1DA1F2] group-hover:scale-110 transition-transform" />
          Follow on X
        </a>

        <div className="bg-gradient-to-br from-primary/20 to-transparent p-4 rounded-xl border border-primary/10">
          <p className="text-xs font-mono text-primary mb-1">LIVE FEED STATUS</p>
          <div className="flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500"></span>
            </span>
            <span className="text-sm font-medium text-white">Connected</span>
          </div>
        </div>
      </div>
    </aside>
  );
}

export function MobileHeader() {
  return (
    <header className="lg:hidden h-16 border-b border-border bg-card flex items-center px-4 justify-between sticky top-0 z-50">
      <div className="flex items-center gap-3">
        <img src={logoImg} alt="ChainFund Whale" className="w-8 h-8 rounded-md" />
        <span className="font-bold text-white font-display">ChainFund</span>
      </div>
      {/* Mobile menu trigger would go here - simplified for this output */}
    </header>
  );
}
