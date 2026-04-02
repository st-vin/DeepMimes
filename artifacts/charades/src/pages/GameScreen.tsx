import { useState, useEffect } from "react";
import { useGame } from "@/context/GameContext";
import { useTimer } from "@/hooks/useTimer";
import { Button } from "@/components/ui/button";
import { Check, X, AlertTriangle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function GameScreen() {
  const { state, dispatch } = useGame();
  const [showGetReady, setShowGetReady] = useState(true);

  const handleTimeUp = () => {
    if (navigator.vibrate) {
      navigator.vibrate(500);
    }
    dispatch({ type: "TIME_UP" });
  };

  const { timeLeft, isRunning, start, stop } = useTimer(state.timerDuration, handleTimeUp);

  useEffect(() => {
    if (!showGetReady && !isRunning) {
      start();
    }
    return () => stop();
  }, [showGetReady, isRunning, start, stop]);

  if (showGetReady) {
    return (
      <div className="flex flex-col h-full min-h-[100dvh] items-center justify-center p-8 bg-primary text-primary-foreground space-y-8 text-center cursor-pointer" onClick={() => setShowGetReady(false)}>
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", bounce: 0.5 }}
          className="space-y-6"
        >
          <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertTriangle className="w-12 h-12" />
          </div>
          <h2 className="text-3xl font-extrabold">{state.teams[state.currentTeamIndex].name}'s Turn</h2>
          <p className="text-xl font-medium opacity-90 max-w-[250px] mx-auto leading-tight">
            Keep the screen away from guessers!
          </p>
          <div className="pt-8">
            <div className="animate-pulse bg-white text-primary px-8 py-4 rounded-full font-bold text-xl inline-block shadow-lg">
              TAP TO START
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  const currentCard = state.currentDeck[state.currentCardIndex] || "No more cards!";
  const progressPercent = (timeLeft / state.timerDuration) * 100;
  
  const isWarning = timeLeft <= 10;
  const timerColor = isWarning ? "bg-destructive" : timeLeft <= state.timerDuration / 2 ? "bg-amber-500" : "bg-emerald-500";
  const timerTextColor = isWarning ? "text-destructive" : "text-foreground";

  return (
    <div className="flex flex-col h-full min-h-[100dvh] bg-background touch-none select-none">
      {/* Top Bar - Progress & Info */}
      <div className="w-full bg-card border-b border-border/50 shadow-sm relative z-10">
        <div className="h-2 w-full bg-secondary">
          <motion.div 
            className={`h-full ${timerColor} transition-colors duration-500`}
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        
        <div className="px-4 py-3 flex justify-between items-center">
          <div className="text-sm font-bold text-muted-foreground uppercase tracking-wider">
            Round {state.currentRound}/{state.totalRounds}
          </div>
          <div className="text-sm font-bold text-muted-foreground uppercase tracking-wider">
            Card {state.currentCardIndex + 1}/{state.currentDeck.length}
          </div>
        </div>
      </div>

      {/* Main Game Area */}
      <div className="flex-1 flex flex-col relative">
        
        {/* Timer & Score Display */}
        <div className="flex justify-between items-start px-6 pt-6 relative z-10">
          <div className="space-y-1">
            {state.teams.map((team, idx) => (
              <div key={idx} className={`text-sm font-bold ${idx === state.currentTeamIndex ? 'text-primary' : 'text-muted-foreground'}`}>
                {team.name}: {team.score}
              </div>
            ))}
          </div>
          
          <motion.div 
            animate={isWarning ? { scale: [1, 1.1, 1], color: "hsl(var(--destructive))" } : {}}
            transition={isWarning ? { repeat: Infinity, duration: 1 } : {}}
            className={`text-5xl font-black tabular-nums tracking-tighter ${timerTextColor}`}
          >
            {timeLeft}
          </motion.div>
        </div>

        {/* Card Display */}
        <div className="flex-1 flex items-center justify-center p-6 relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={state.currentCardIndex}
              initial={{ scale: 0.8, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 1.1, opacity: 0, y: -20 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
              className="w-full max-w-[320px] aspect-[4/3] bg-card border-2 border-border rounded-[2rem] shadow-2xl flex items-center justify-center p-8 text-center relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent pointer-events-none" />
              <h1 className="text-5xl sm:text-6xl font-extrabold tracking-tight leading-tight text-foreground break-words relative z-10">
                {currentCard}
              </h1>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Bottom Actions */}
      <div className="p-6 pt-0 flex gap-4 mt-auto">
        <Button
          variant="outline"
          className="flex-1 h-24 rounded-2xl border-4 border-destructive/20 text-destructive bg-destructive/5 hover:bg-destructive hover:text-destructive-foreground transition-colors group active:scale-[0.98]"
          onClick={() => dispatch({ type: "SKIP_CARD" })}
        >
          <div className="flex flex-col items-center">
            <X className="w-8 h-8 mb-1 group-hover:scale-125 transition-transform" strokeWidth={3} />
            <span className="font-extrabold text-lg tracking-wider uppercase">SKIP</span>
          </div>
        </Button>
        <Button
          className="flex-[1.5] h-24 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white shadow-xl shadow-emerald-500/20 group active:scale-[0.98]"
          onClick={() => dispatch({ type: "SCORE_CARD", payload: { correct: true } })}
        >
          <div className="flex flex-col items-center">
            <Check className="w-10 h-10 mb-1 group-hover:scale-125 transition-transform" strokeWidth={4} />
            <span className="font-extrabold text-xl tracking-wider uppercase">GOT IT</span>
          </div>
        </Button>
      </div>
    </div>
  );
}
