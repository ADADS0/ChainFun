import { useQuery } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";

// GET /api/transactions
export function useTransactions(params?: { limit?: number; blockchain?: string }) {
  return useQuery({
    queryKey: [api.transactions.list.path, params],
    queryFn: async () => {
      const url = buildUrl(api.transactions.list.path);
      const searchParams = new URLSearchParams();
      if (params?.limit) searchParams.set("limit", String(params.limit));
      if (params?.blockchain) searchParams.set("blockchain", params.blockchain);
      
      const fullUrl = `${url}?${searchParams.toString()}`;
      const res = await fetch(fullUrl);
      if (!res.ok) throw new Error("Failed to fetch transactions");
      return api.transactions.list.responses[200].parse(await res.json());
    },
    refetchInterval: 5000, // Poll every 5s for "live" feel
  });
}

// GET /api/transactions/:hash
export function useTransaction(hash: string) {
  return useQuery({
    queryKey: [api.transactions.get.path, hash],
    queryFn: async () => {
      const url = buildUrl(api.transactions.get.path, { hash });
      const res = await fetch(url);
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch transaction details");
      return api.transactions.get.responses[200].parse(await res.json());
    },
  });
}

// GET /api/stats
export function useStats() {
  return useQuery({
    queryKey: [api.transactions.stats.path],
    queryFn: async () => {
      const res = await fetch(api.transactions.stats.path);
      if (!res.ok) throw new Error("Failed to fetch stats");
      return api.transactions.stats.responses[200].parse(await res.json());
    },
    refetchInterval: 10000,
  });
}
