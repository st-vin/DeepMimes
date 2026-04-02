import { useEffect, useState } from "react";
import { useGame } from "@/context/GameContext";
import { useDeckGenerator } from "@/hooks/useDeckGenerator";
import { Button } from "@/components/ui/button";
import { Loader2, AlertCircle, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const LOADING_MESSAGES = [
  "Summoning your cards...",
  "Waking up the AI...",
  "Cooking up something good...",
  "Thinking of tricky ones...",
  "Almost ready...",
];

export default function LoadingScreen() {
  const { state, dispatch } = useGame();
  const { generateDeck, isGenerating, error } = useDeckGenerator();
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    let mounted = true;
    
    async function fetchCards() {
      // Only fetch if we are supposed to be generating (prevents re-fetching if we came back from somewhere)
      if (state.phase !== "loading") return;
      
      const cards = await generateDeck(state.topic, state.difficulty);
      
      if (mounted && cards) {
        // Small artificial delay so the UI doesn't flash too fast
        setTimeout(() => {
          dispatch({ type: "DECK_GENERATED", payload: { deck: cards } });
        }, 1000);
      } else if (mounted && !cards && !error) {
        dispatch({ type: "API_ERROR", payload: "Failed to load cards" });
      }
    }

    fetchCards();

    return () => { mounted = false; };
  }, [state.topic, state.difficulty, state.phase]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!isGenerating) return;
    
    const interval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % LOADING_MESSAGES.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [isGenerating]);

  // If there's an error from the hook, trigger the reducer state update
  useEffect(() => {
    if (error) {
      dispatch({ type: "API_ERROR", payload: error });
    }
  }, [error, dispatch]);

  if (state.phase === "error" || error) {
    return (
      <div className="flex flex-col h-full min-h-[100dvh] items-center justify-center p-8 bg-background text-center space-y-6">
        <div className="w-20 h-20 bg-destructive/10 rounded-full flex items-center justify-center text-destructive mb-4">
          <AlertCircle className="w-10 h-10" />
        </div>
        <h2 className="text-2xl font-extrabold">Couldn't Generate Cards</h2>
        <p className="text-muted-foreground text-lg mb-8 max-w-xs mx-auto">
          {state.error || error || "Something went wrong while talking to the AI."}
        </p>
        <div className="w-full space-y-3 mt-8">
          <Button 
            className="w-full h-14 text-lg font-bold rounded-xl"
            onClick={() => dispatch({ type: "START_LOADING" })} // Re-triggers the generation via phase change
          >
            RETRY
          </Button>
          <Button 
            variant="outline" 
            className="w-full h-14 text-lg font-bold rounded-xl border-border/80"
            onClick={() => dispatch({ type: "START_SETUP" })}
          >
            Change Topic
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full min-h-[100dvh] items-center justify-center p-8 bg-background relative overflow-hidden">
      
      <div className="absolute inset-0 bg-primary/5 pattern-dots pointer-events-none opacity-50" />

      <div className="flex-1 flex flex-col items-center justify-center space-y-12 relative z-10 w-full">
        
        <div className="relative">
          <motion.div 
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 8, ease: "linear" }}
            className="w-32 h-32 rounded-full border-4 border-primary/20 border-t-primary border-r-primary shadow-xl shadow-primary/20"
          />
          <div className="absolute inset-0 flex items-center justify-center">
            <Sparkles className="w-10 h-10 text-primary animate-pulse" />
          </div>
        </div>

        <div className="text-center space-y-4 w-full">
          <AnimatePresence mode="wait">
            <motion.h3 
              key={messageIndex}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="text-2xl font-extrabold text-foreground h-8"
            >
              {LOADING_MESSAGES[messageIndex]}
            </motion.h3>
          </AnimatePresence>
          
          <div className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-secondary/80 backdrop-blur rounded-full text-sm font-bold text-secondary-foreground border border-border/50 shadow-sm mt-4">
            <span className="truncate max-w-[120px]">{state.topic}</span>
            <span className="w-1 h-1 bg-muted-foreground rounded-full" />
            <span className="text-primary">{state.difficulty}</span>
          </div>
        </div>
      </div>

      <div className="w-full mt-auto relative z-10">
        <Button 
          variant="ghost" 
          className="w-full h-14 text-muted-foreground font-bold hover:text-foreground"
          onClick={() => dispatch({ type: "START_SETUP" })}
        >
          Cancel
        </Button>
      </div>
    </div>
  );
}
