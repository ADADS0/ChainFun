import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Navigation, MobileHeader } from "@/components/Navigation";
import Home from "@/pages/Home";
import Explorer from "@/pages/Explorer";
import Analytics from "@/pages/Analytics";
import TransactionDetail from "@/pages/TransactionDetail";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/explorer" component={Explorer} />
      <Route path="/analytics" component={Analytics} />
      <Route path="/tx/:hash" component={TransactionDetail} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="min-h-screen bg-background text-foreground flex flex-col lg:flex-row">
          <Navigation />
          
          <main className="flex-1 flex flex-col min-h-screen">
            <MobileHeader />
            <div className="flex-1 p-4 md:p-8 lg:ml-64 max-w-7xl w-full mx-auto">
              <Router />
            </div>
          </main>
          
          <Toaster />
        </div>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
