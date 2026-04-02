import { useState } from "react";
import { useGame } from "@/context/GameContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight, ArrowLeft, Settings2, Users, Search } from "lucide-react";

const TOPICS = [
  { id: "animals", label: "Animals", icon: "🦁" },
  { id: "movies", label: "Movies & TV", icon: "🍿" },
  { id: "sports", label: "Sports", icon: "⚽️" },
  { id: "food", label: "Food & Drink", icon: "🍕" },
  { id: "people", label: "Famous People", icon: "⭐" },
  { id: "places", label: "Places", icon: "🌍" },
  { id: "science", label: "Science", icon: "🔬" },
  { id: "history", label: "History", icon: "🏛️" },
  { id: "custom", label: "Custom...", icon: "✨" },
];

export default function SetupScreen() {
  const { state, dispatch } = useGame();
  const [step, setStep] = useState(1);

  // Local state for setup
  const [numTeams, setNumTeams] = useState(2);
  const [teamNames, setTeamNames] = useState<string[]>(["Team 1", "Team 2"]);
  const [topic, setTopic] = useState("");
  const [customTopic, setCustomTopic] = useState("");
  const [difficulty, setDifficulty] = useState<"Easy" | "Medium" | "Hard">("Medium");
  const [timerDuration, setTimerDuration] = useState(60);
  const [totalRounds, setTotalRounds] = useState(3);

  const handleNumTeamsChange = (n: number) => {
    setNumTeams(n);
    setTeamNames(Array.from({ length: n }).map((_, i) => teamNames[i] || `Team ${i + 1}`));
  };

  const handleTeamNameChange = (index: number, name: string) => {
    const newNames = [...teamNames];
    newNames[index] = name;
    setTeamNames(newNames);
  };

  const handleGenerate = () => {
    const finalTopic = topic === "custom" ? customTopic : TOPICS.find(t => t.id === topic)?.label || "";
    dispatch({
      type: "UPDATE_SETTINGS",
      payload: {
        teams: teamNames.map(name => ({ name: name || "Unnamed Team", score: 0 })),
        topic: finalTopic,
        difficulty,
        timerDuration,
        totalRounds,
      }
    });
    dispatch({ type: "START_LOADING" });
  };

  return (
    <div className="flex flex-col h-full min-h-[100dvh] bg-background">
      {/* Header */}
      <header className="px-6 pt-12 pb-4 flex items-center border-b border-border/50 sticky top-0 bg-background/80 backdrop-blur z-10">
        <Button 
          variant="ghost" 
          size="icon" 
          className="mr-3" 
          onClick={() => step > 1 ? setStep(step - 1) : dispatch({ type: "NEW_GAME" })}
        >
          <ArrowLeft className="w-6 h-6" />
        </Button>
        <div className="flex-1">
          <div className="text-sm font-bold text-primary uppercase tracking-wider mb-1">
            Step {step} of 3
          </div>
          <div className="flex gap-1">
            <div className={`h-1.5 flex-1 rounded-full ${step >= 1 ? 'bg-primary' : 'bg-secondary'}`} />
            <div className={`h-1.5 flex-1 rounded-full ${step >= 2 ? 'bg-primary' : 'bg-secondary'}`} />
            <div className={`h-1.5 flex-1 rounded-full ${step >= 3 ? 'bg-primary' : 'bg-secondary'}`} />
          </div>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto px-6 py-8 pb-32">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <div className="flex items-center gap-3 text-2xl font-extrabold">
                <Users className="text-primary w-7 h-7" />
                <h2>Teams</h2>
              </div>
              
              <div className="space-y-4">
                <Label className="text-base text-muted-foreground font-semibold">How many teams?</Label>
                <div className="flex flex-wrap gap-2">
                  {[2, 3, 4, 5, 6].map(n => (
                    <Button
                      key={n}
                      variant={numTeams === n ? "default" : "outline"}
                      className={`rounded-full px-6 py-6 text-lg font-bold shadow-sm transition-all ${numTeams === n ? 'shadow-primary/20 scale-105' : 'hover:bg-secondary'}`}
                      onClick={() => handleNumTeamsChange(n)}
                    >
                      {n}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="space-y-4 pt-4">
                <Label className="text-base text-muted-foreground font-semibold">Team Names</Label>
                <div className="space-y-3">
                  {Array.from({ length: numTeams }).map((_, i) => (
                    <Input
                      key={i}
                      value={teamNames[i] || ""}
                      onChange={(e) => handleTeamNameChange(i, e.target.value)}
                      placeholder={`Team ${i + 1}`}
                      maxLength={20}
                      className="h-14 text-lg rounded-xl border-border/60 bg-card focus-visible:ring-primary shadow-sm"
                    />
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <div className="flex items-center gap-3 text-2xl font-extrabold">
                <Search className="text-primary w-7 h-7" />
                <h2>Select Topic</h2>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {TOPICS.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setTopic(t.id)}
                    className={`aspect-square flex flex-col items-center justify-center p-2 rounded-2xl border-2 transition-all ${
                      topic === t.id 
                        ? 'border-primary bg-primary/10 scale-[1.02] shadow-md shadow-primary/10' 
                        : 'border-border/60 bg-card hover:bg-secondary hover:border-border'
                    }`}
                  >
                    <span className="text-3xl mb-2">{t.icon}</span>
                    <span className="text-xs font-semibold text-center leading-tight">{t.label}</span>
                  </button>
                ))}
              </div>

              {topic === "custom" && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }} 
                  animate={{ opacity: 1, height: "auto" }}
                  className="space-y-3"
                >
                  <Label className="text-base text-foreground font-bold">Custom Topic</Label>
                  <Input
                    value={customTopic}
                    onChange={(e) => setCustomTopic(e.target.value)}
                    placeholder="e.g. 90s Sitcoms"
                    maxLength={60}
                    className="h-14 text-lg rounded-xl border-primary bg-primary/5 focus-visible:ring-primary"
                    autoFocus
                  />
                </motion.div>
              )}
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <div className="flex items-center gap-3 text-2xl font-extrabold">
                <Settings2 className="text-primary w-7 h-7" />
                <h2>Settings</h2>
              </div>

              <div className="space-y-4 bg-secondary/50 p-5 rounded-2xl border border-border/50">
                <Label className="text-base font-bold">Difficulty</Label>
                <div className="flex flex-col gap-2">
                  {(["Easy", "Medium", "Hard"] as const).map(d => (
                    <label key={d} className={`flex items-center p-4 rounded-xl border-2 cursor-pointer transition-all ${difficulty === d ? 'border-primary bg-primary/5' : 'border-transparent bg-card hover:bg-card/80'}`}>
                      <input 
                        type="radio" 
                        name="difficulty" 
                        value={d} 
                        checked={difficulty === d} 
                        onChange={() => setDifficulty(d)}
                        className="hidden"
                      />
                      <div className="flex-1">
                        <div className="font-bold text-lg">{d}</div>
                        <div className="text-xs text-muted-foreground mt-0.5">
                          {d === "Easy" && "Simple, everyday items"}
                          {d === "Medium" && "Moderately challenging"}
                          {d === "Hard" && "Tricky, obscure items"}
                        </div>
                      </div>
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${difficulty === d ? 'border-primary' : 'border-muted-foreground'}`}>
                        {difficulty === d && <div className="w-2.5 h-2.5 bg-primary rounded-full" />}
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <Label className="text-base font-bold">Round Timer</Label>
                <div className="flex gap-2">
                  {[30, 60, 90].map(t => (
                    <Button
                      key={t}
                      variant={timerDuration === t ? "default" : "outline"}
                      className={`flex-1 h-14 rounded-xl text-base font-bold ${timerDuration === t ? 'shadow-md shadow-primary/20' : ''}`}
                      onClick={() => setTimerDuration(t)}
                    >
                      {t} sec
                    </Button>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <Label className="text-base font-bold">Number of Rounds</Label>
                <div className="flex gap-2">
                  {[1, 2, 3, 5].map(r => (
                    <Button
                      key={r}
                      variant={totalRounds === r ? "default" : "outline"}
                      className={`flex-1 h-14 rounded-xl text-base font-bold ${totalRounds === r ? 'shadow-md shadow-primary/20' : ''}`}
                      onClick={() => setTotalRounds(r)}
                    >
                      {r}
                    </Button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Sticky Bottom Bar */}
      <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-background via-background to-transparent pt-12">
        {step < 3 ? (
          <Button 
            className="w-full h-16 text-xl rounded-2xl shadow-xl font-bold group"
            disabled={step === 2 && !topic}
            onClick={() => setStep(step + 1)}
          >
            NEXT
            <ChevronRight className="w-6 h-6 ml-2 group-hover:translate-x-1 transition-transform" />
          </Button>
        ) : (
          <Button 
            className="w-full h-16 text-xl rounded-2xl shadow-xl shadow-primary/20 font-extrabold bg-primary hover:bg-primary/90 text-white animate-in slide-in-from-bottom-4"
            onClick={handleGenerate}
          >
            GENERATE CARDS
          </Button>
        )}
      </div>
    </div>
  );
}
