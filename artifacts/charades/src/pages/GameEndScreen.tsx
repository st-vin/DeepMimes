import { useGame } from "@/context/GameContext";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { Trophy, Medal, RotateCcw, Home } from "lucide-react";
import { useEffect, useState } from "react";

export default function GameEndScreen() {
  const { state, dispatch } = useGame();
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    setShowConfetti(true);
    const timer = setTimeout(() => setShowConfetti(false), 5000);
    return () => clearTimeout(timer);
  }, []);

  const sortedTeams = [...state.teams].sort((a, b) => b.score - a.score);
  const highestScore = sortedTeams[0].score;
  const winners = sortedTeams.filter(t => t.score === highestScore);
  const isTie = winners.length > 1;

  return (
    <div className="flex flex-col h-full min-h-[100dvh] bg-background relative overflow-hidden">
      {/* CSS Confetti Overlay */}
      {showConfetti && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-50 flex justify-center">
          {Array.from({ length: 100 }).map((_, i) => (
            <div 
              key={i}
              className="confetti-piece"
              style={{
                left: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 3}s`,
                backgroundColor: ['#4F46E5', '#10B981', '#F59E0B', '#E11D48', '#8B5CF6', '#3B82F6'][Math.floor(Math.random() * 6)],
                width: `${Math.random() * 10 + 5}px`,
                height: `${Math.random() * 20 + 10}px`,
              }}
            />
          ))}
        </div>
      )}

      <div className="flex-1 overflow-y-auto pb-32">
        {/* Winner Header */}
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", bounce: 0.5 }}
          className="pt-16 pb-10 px-6 text-center space-y-4 bg-gradient-to-b from-primary/10 to-transparent relative"
        >
          <div className="w-24 h-24 bg-amber-400 text-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl shadow-amber-400/20 border-4 border-white dark:border-card">
            <Trophy className="w-12 h-12" />
          </div>
          
          <h1 className="text-4xl font-black text-foreground tracking-tight leading-none uppercase">
            {isTie ? "IT'S A TIE!" : `${winners[0].name} WINS!`}
          </h1>
          
          <p className="text-muted-foreground font-semibold">
            {isTie 
              ? `${winners.map(w => w.name).join(" & ")} tied with ${highestScore} points`
              : `With an amazing ${highestScore} points`}
          </p>
        </motion.div>

        {/* Final Scoreboard */}
        <div className="px-6 space-y-4">
          <h2 className="text-sm font-bold text-muted-foreground uppercase tracking-wider text-center mb-6">Final Scoreboard</h2>
          
          <div className="space-y-3">
            {sortedTeams.map((team, idx) => {
              const isWinner = team.score === highestScore;
              return (
                <motion.div 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  key={team.name} 
                  className={`flex items-center justify-between p-4 rounded-2xl border-2 ${
                    isWinner 
                      ? 'border-amber-400/50 bg-amber-400/10 shadow-sm' 
                      : 'border-border/50 bg-card'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-base ${
                      isWinner 
                        ? 'bg-amber-400 text-white shadow-inner' 
                        : 'bg-secondary text-muted-foreground'
                    }`}>
                      {isWinner ? <Medal className="w-5 h-5" /> : idx + 1}
                    </div>
                    <span className={`font-bold text-xl ${isWinner ? 'text-amber-600 dark:text-amber-400' : 'text-foreground'}`}>
                      {team.name}
                    </span>
                  </div>
                  <div className={`text-3xl font-black tabular-nums ${isWinner ? 'text-amber-600 dark:text-amber-400' : 'text-muted-foreground'}`}>
                    {team.score}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Sticky Bottom Actions */}
      <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-background via-background to-transparent pt-12 space-y-3">
        <Button 
          className="w-full h-16 text-xl rounded-2xl shadow-xl shadow-primary/20 font-bold group"
          onClick={() => dispatch({ type: "PLAY_AGAIN" })}
        >
          <RotateCcw className="w-6 h-6 mr-2 group-hover:-rotate-180 transition-transform duration-500" />
          PLAY AGAIN
        </Button>
        <Button 
          variant="outline"
          className="w-full h-16 text-lg rounded-2xl border-2 font-bold bg-card"
          onClick={() => dispatch({ type: "NEW_GAME" })}
        >
          <Home className="w-5 h-5 mr-2 text-muted-foreground" />
          MAIN MENU
        </Button>
      </div>
    </div>
  );
}
