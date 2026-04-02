import { useGame } from "@/context/GameContext";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { CheckCircle2, XCircle, Trophy, ArrowRight, PlayCircle } from "lucide-react";
import { useEffect, useState } from "react";

export default function RoundEndScreen() {
  const { state, dispatch } = useGame();
  const [showConfetti, setShowConfetti] = useState(false);

  const currentTeam = state.teams[state.currentTeamIndex];
  
  useEffect(() => {
    if (state.cardsCorrectThisRound >= 5) {
      setShowConfetti(true);
      const timer = setTimeout(() => setShowConfetti(false), 3000);
      return () => clearTimeout(timer);
    }
    return;
  }, [state.cardsCorrectThisRound]);

  const handleNext = () => {
    dispatch({ type: "NEXT_TEAM" });
  };

  const sortedTeams = [...state.teams].sort((a, b) => b.score - a.score);
  const nextTeamIndex = state.currentTeamIndex + 1;
  const isRoundOver = nextTeamIndex >= state.teams.length;
  
  const nextTeamName = isRoundOver 
    ? state.teams[0].name 
    : state.teams[nextTeamIndex].name;
    
  const nextActionLabel = isRoundOver
    ? `START ROUND ${state.currentRound + 1}`
    : `NEXT: ${nextTeamName}`;

  // If game is over, the NEXT_TEAM action will push us to game-end
  const isGameOverNext = isRoundOver && state.currentRound >= state.totalRounds;
  const finalActionLabel = isGameOverNext ? "SEE FINAL RESULTS" : nextActionLabel;

  return (
    <div className="flex flex-col h-full min-h-[100dvh] bg-background relative overflow-hidden">
      {/* CSS Confetti Overlay */}
      {showConfetti && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-50 flex justify-center">
          {Array.from({ length: 50 }).map((_, i) => (
            <div 
              key={i}
              className="confetti-piece"
              style={{
                left: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 2}s`,
                backgroundColor: ['#4F46E5', '#10B981', '#F59E0B', '#E11D48', '#8B5CF6'][Math.floor(Math.random() * 5)]
              }}
            />
          ))}
        </div>
      )}

      <div className="p-6 pt-12 text-center space-y-2 bg-card border-b border-border/50 relative z-10">
        <h1 className="text-3xl font-extrabold text-foreground">Time's Up!</h1>
        <p className="text-lg text-muted-foreground font-medium">
          {currentTeam.name}'s turn is over
        </p>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-8 pb-32">
        {/* Round Stats */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card rounded-3xl border-2 border-border p-6 shadow-sm space-y-6"
        >
          <h2 className="text-sm font-bold text-muted-foreground uppercase tracking-wider text-center">Round Performance</h2>
          <div className="flex justify-around items-center">
            <div className="flex flex-col items-center">
              <div className="w-16 h-16 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center mb-2 border border-emerald-500/20">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div className="text-3xl font-black text-foreground">{state.cardsCorrectThisRound}</div>
              <div className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Got It</div>
            </div>
            
            <div className="w-px h-16 bg-border/50" />
            
            <div className="flex flex-col items-center">
              <div className="w-16 h-16 rounded-full bg-destructive/10 text-destructive flex items-center justify-center mb-2 border border-destructive/20">
                <XCircle className="w-8 h-8" />
              </div>
              <div className="text-3xl font-black text-foreground">{state.cardsSkippedThisRound}</div>
              <div className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Skipped</div>
            </div>
          </div>
        </motion.div>

        {/* Current Standings */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="space-y-4"
        >
          <h2 className="text-sm font-bold text-muted-foreground uppercase tracking-wider pl-2">Current Standings</h2>
          <div className="space-y-2">
            {sortedTeams.map((team, idx) => (
              <div 
                key={team.name} 
                className={`flex items-center justify-between p-4 rounded-xl border-2 transition-colors ${
                  team.name === currentTeam.name ? 'border-primary bg-primary/5' : 'border-border/50 bg-card'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                    idx === 0 ? 'bg-amber-400/20 text-amber-500' : 'bg-secondary text-muted-foreground'
                  }`}>
                    {idx === 0 ? <Trophy className="w-4 h-4" /> : idx + 1}
                  </div>
                  <span className="font-bold text-lg">{team.name}</span>
                </div>
                <div className="text-2xl font-black tabular-nums">{team.score}</div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Sticky Bottom Action */}
      <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-background via-background to-transparent pt-12">
        <Button 
          className="w-full h-16 text-xl rounded-2xl shadow-xl shadow-primary/20 font-bold group"
          onClick={handleNext}
        >
          {isGameOverNext ? <Trophy className="w-6 h-6 mr-2" /> : <PlayCircle className="w-6 h-6 mr-2" />}
          {finalActionLabel}
          {!isGameOverNext && <ArrowRight className="w-6 h-6 ml-auto group-hover:translate-x-1 transition-transform" />}
        </Button>
      </div>
    </div>
  );
}
