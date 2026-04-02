import { useEffect, useState } from "react";
import { useGame } from "@/context/GameContext";
import { getCachedTopics } from "@/lib/helpers";
import { Button } from "@/components/ui/button";
import { Sparkles, History, WifiOff, PartyPopper } from "lucide-react";
import { motion } from "framer-motion";

export default function HomeScreen() {
  const { dispatch } = useGame();
  const [cachedTopics, setCachedTopics] = useState<string[]>([]);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  useEffect(() => {
    setCachedTopics(getCachedTopics());
    
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="flex flex-col h-full min-h-[100dvh] p-6 pt-16 pb-8 justify-between relative bg-background"
    >
      <div className="flex-1 flex flex-col items-center justify-center space-y-8">
        
        {/* Logo / Hero Area */}
        <div className="text-center space-y-4">
          <div className="mx-auto w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center shadow-inner mb-6 relative">
            <PartyPopper className="w-12 h-12 text-primary" />
            <motion.div 
              animate={{ rotate: [0, 5, -5, 0] }} 
              transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
              className="absolute -top-2 -right-2 bg-amber-400 rounded-full p-2 text-white shadow-lg"
            >
              <Sparkles className="w-4 h-4" />
            </motion.div>
          </div>
          
          <h1 className="text-4xl font-extrabold tracking-tight text-foreground">
            Charades <span className="text-primary">AI</span>
          </h1>
          <p className="text-muted-foreground text-lg max-w-[280px] mx-auto leading-tight">
            Generate cards on ANY topic with the power of AI.
          </p>
        </div>

        {/* Offline Banner */}
        {isOffline && (
          <div className="w-full flex items-center justify-center gap-2 bg-destructive/10 text-destructive px-4 py-3 rounded-xl border border-destructive/20 font-medium">
            <WifiOff className="w-5 h-5" />
            <span>Offline Mode - using cached topics</span>
          </div>
        )}

        {/* Recent Topics */}
        {cachedTopics.length > 0 && (
          <div className="w-full pt-8">
            <div className="flex items-center gap-2 mb-3 text-muted-foreground font-semibold px-1">
              <History className="w-4 h-4" />
              <span className="text-sm uppercase tracking-wider">Recent Topics</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {cachedTopics.map(t => (
                <div key={t} className="bg-secondary text-secondary-foreground px-4 py-2 rounded-full text-sm font-medium border border-border shadow-sm">
                  {t}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Action */}
      <div className="w-full mt-auto space-y-6 pt-10">
        <Button 
          size="lg" 
          className="w-full h-16 text-xl rounded-2xl shadow-xl shadow-primary/20 hover:scale-[1.02] transition-transform active:scale-[0.98] font-bold"
          onClick={() => dispatch({ type: "START_SETUP" })}
        >
          START GAME
        </Button>
        <p className="text-center text-xs text-muted-foreground font-medium">
          Powered by AI · Free to play
        </p>
      </div>
    </motion.div>
  );
}
