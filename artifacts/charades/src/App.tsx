import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { GameProvider, useGame } from "@/context/GameContext";
import { useEffect } from "react";

// Pages
import HomeScreen from "@/pages/HomeScreen";
import SetupScreen from "@/pages/SetupScreen";
import LoadingScreen from "@/pages/LoadingScreen";
import GameScreen from "@/pages/GameScreen";
import RoundEndScreen from "@/pages/RoundEndScreen";
import GameEndScreen from "@/pages/GameEndScreen";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient();

function GameRouter() {
  const { state } = useGame();
  const [, setLocation] = useLocation();

  // Sync route with game phase
  useEffect(() => {
    switch (state.phase) {
      case "home":
        setLocation("/");
        break;
      case "setup":
        setLocation("/setup");
        break;
      case "loading":
        setLocation("/loading");
        break;
      case "playing":
        setLocation("/game");
        break;
      case "round-end":
        setLocation("/round-end");
        break;
      case "game-end":
        setLocation("/game-end");
        break;
      // Error handled inline or redirects to setup
    }
  }, [state.phase, setLocation]);

  return (
    <Switch>
      <Route path="/" component={HomeScreen} />
      <Route path="/setup" component={SetupScreen} />
      <Route path="/loading" component={LoadingScreen} />
      <Route path="/game" component={GameScreen} />
      <Route path="/round-end" component={RoundEndScreen} />
      <Route path="/game-end" component={GameEndScreen} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <GameProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <div className="min-h-[100dvh] w-full bg-background flex justify-center text-foreground font-sans selection:bg-primary/20">
              <div className="w-full max-w-md bg-card shadow-2xl relative overflow-hidden flex flex-col border-x border-border/50">
                <GameRouter />
              </div>
            </div>
          </WouterRouter>
        </GameProvider>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
