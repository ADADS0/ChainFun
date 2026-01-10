import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface StatsCardProps {
  title: string;
  value: string;
  subValue?: string;
  icon: ReactNode;
  trend?: "up" | "down" | "neutral";
}

export function StatsCard({ title, value, subValue, icon, trend }: StatsCardProps) {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-card border border-border p-6 transition-all hover:border-primary/20 hover:shadow-lg hover:shadow-primary/5 group">
      <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity text-primary">
        {icon}
      </div>
      
      <div className="relative z-10">
        <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-2">{title}</h3>
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-bold text-white font-display tracking-tight text-glow">{value}</span>
        </div>
        {subValue && (
          <p className="mt-2 text-sm text-muted-foreground font-mono">
            {subValue}
          </p>
        )}
      </div>
      
      {/* Decorative gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
    </div>
  );
}
