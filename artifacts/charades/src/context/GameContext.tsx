import { createContext, useContext, useReducer, ReactNode } from "react";

export interface Team {
  name: string;
  score: number;
}

export interface GameState {
  teams: Team[];
  currentRound: number;
  totalRounds: number;
  currentTeamIndex: number;
  topic: string;
  difficulty: "Easy" | "Medium" | "Hard";
  timerDuration: number;
  currentDeck: string[];
  currentCardIndex: number;
  phase: "home" | "setup" | "loading" | "playing" | "round-end" | "game-end" | "error";
  error?: string;
  cardsCorrectThisRound: number;
  cardsSkippedThisRound: number;
}

type GameAction =
  | { type: "START_SETUP" }
  | { type: "UPDATE_SETTINGS"; payload: Partial<GameState> }
  | { type: "START_LOADING" }
  | { type: "DECK_GENERATED"; payload: { deck: string[] } }
  | { type: "API_ERROR"; payload: string }
  | { type: "START_ROUND" }
  | { type: "SCORE_CARD"; payload: { correct: boolean } }
  | { type: "SKIP_CARD" }
  | { type: "TIME_UP" }
  | { type: "NEXT_TEAM" }
  | { type: "NEW_GAME" }
  | { type: "PLAY_AGAIN" };

const initialState: GameState = {
  teams: [
    { name: "Team 1", score: 0 },
    { name: "Team 2", score: 0 },
  ],
  currentRound: 1,
  totalRounds: 3,
  currentTeamIndex: 0,
  topic: "",
  difficulty: "Medium",
  timerDuration: 60,
  currentDeck: [],
  currentCardIndex: 0,
  phase: "home",
  cardsCorrectThisRound: 0,
  cardsSkippedThisRound: 0,
};

function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case "START_SETUP":
      return { ...state, phase: "setup" };
    case "UPDATE_SETTINGS":
      return { ...state, ...action.payload };
    case "START_LOADING":
      return { ...state, phase: "loading", error: undefined };
    case "DECK_GENERATED":
      return {
        ...state,
        currentDeck: action.payload.deck,
        phase: "playing",
        currentCardIndex: 0,
        cardsCorrectThisRound: 0,
        cardsSkippedThisRound: 0,
      };
    case "API_ERROR":
      return { ...state, phase: "error", error: action.payload };
    case "START_ROUND":
      return {
        ...state,
        phase: "playing",
        currentCardIndex: 0,
        cardsCorrectThisRound: 0,
        cardsSkippedThisRound: 0,
      };
    case "SCORE_CARD": {
      const isCorrect = action.payload.correct;
      const newTeams = [...state.teams];
      if (isCorrect) {
        newTeams[state.currentTeamIndex].score += 1;
      }
      
      const nextCardIndex = state.currentCardIndex + 1;
      // If we run out of cards, end round early
      if (nextCardIndex >= state.currentDeck.length) {
        return {
          ...state,
          teams: newTeams,
          cardsCorrectThisRound: state.cardsCorrectThisRound + (isCorrect ? 1 : 0),
          cardsSkippedThisRound: state.cardsSkippedThisRound + (isCorrect ? 0 : 1),
          phase: "round-end",
        };
      }
      
      return {
        ...state,
        teams: newTeams,
        currentCardIndex: nextCardIndex,
        cardsCorrectThisRound: state.cardsCorrectThisRound + (isCorrect ? 1 : 0),
        cardsSkippedThisRound: state.cardsSkippedThisRound + (isCorrect ? 0 : 1),
      };
    }
    case "SKIP_CARD": {
      const nextCardIndex = state.currentCardIndex + 1;
      if (nextCardIndex >= state.currentDeck.length) {
        return {
          ...state,
          cardsSkippedThisRound: state.cardsSkippedThisRound + 1,
          phase: "round-end",
        };
      }
      return {
        ...state,
        currentCardIndex: nextCardIndex,
        cardsSkippedThisRound: state.cardsSkippedThisRound + 1,
      };
    }
    case "TIME_UP":
      return { ...state, phase: "round-end" };
    case "NEXT_TEAM": {
      const nextTeamIndex = state.currentTeamIndex + 1;
      if (nextTeamIndex >= state.teams.length) {
        // Round is over for all teams
        const nextRound = state.currentRound + 1;
        if (nextRound > state.totalRounds) {
          // Game is completely over
          return { ...state, phase: "game-end" };
        }
        // Start next round
        return { ...state, currentTeamIndex: 0, currentRound: nextRound, phase: "loading" };
      }
      // Next team in current round
      return { ...state, currentTeamIndex: nextTeamIndex, phase: "loading" };
    }
    case "NEW_GAME":
      return { ...initialState };
    case "PLAY_AGAIN":
      return {
        ...state,
        teams: state.teams.map((t) => ({ ...t, score: 0 })),
        currentRound: 1,
        currentTeamIndex: 0,
        phase: "loading",
      };
    default:
      return state;
  }
}

const GameContext = createContext<{
  state: GameState;
  dispatch: React.Dispatch<GameAction>;
} | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(gameReducer, initialState);

  return (
    <GameContext.Provider value={{ state, dispatch }}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error("useGame must be used within GameProvider");
  }
  return context;
}
