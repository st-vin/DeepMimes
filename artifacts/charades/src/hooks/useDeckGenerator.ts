import { useState, useCallback } from "react";
import { slugify } from "@/lib/helpers";

interface CachedDeck {
  topic: string;
  difficulty: string;
  cards: string[];
  timestamp: number;
}

export function useDeckGenerator() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generateDeck = useCallback(
    async (topic: string, difficulty: "Easy" | "Medium" | "Hard"): Promise<string[] | null> => {
      setIsGenerating(true);
      setError(null);
      
      const cacheKey = `charades_cache_${slugify(topic)}_${difficulty.toLowerCase()}`;
      
      try {
        if (!navigator.onLine) {
          // Offline mode - try cache
          const cached = localStorage.getItem(cacheKey);
          if (cached) {
            const parsed: CachedDeck = JSON.parse(cached);
            setIsGenerating(false);
            return parsed.cards;
          }
          throw new Error("You are offline and this topic is not cached.");
        }

        const response = await fetch("/api/charades/generate-deck", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ topic, difficulty }),
        });

        if (!response.ok) {
          let apiMessage = "Failed to generate cards from AI.";
          try {
            const errorData = await response.json();
            if (
              errorData &&
              typeof errorData === "object" &&
              "message" in errorData &&
              typeof errorData.message === "string" &&
              errorData.message.trim()
            ) {
              apiMessage = errorData.message;
            }
          } catch {
            // Keep generic fallback when response body is not JSON.
          }
          throw new Error(apiMessage);
        }

        const data = await response.json();
        
        if (!data.cards || !Array.isArray(data.cards)) {
          throw new Error("Invalid response format from AI.");
        }

        // Cache the successful result
        const deckToCache: CachedDeck = {
          topic,
          difficulty,
          cards: data.cards,
          timestamp: Date.now(),
        };
        
        localStorage.setItem(cacheKey, JSON.stringify(deckToCache));
        
        // Evict older caches if > 3
        evictOldCaches();

        setIsGenerating(false);
        return data.cards;
      } catch (err: any) {
        // Try cache fallback on error
        const cached = localStorage.getItem(cacheKey);
        if (cached) {
          const parsed: CachedDeck = JSON.parse(cached);
          setIsGenerating(false);
          return parsed.cards;
        }

        setError(err.message || "An unexpected error occurred");
        setIsGenerating(false);
        return null;
      }
    },
    []
  );

  return { generateDeck, isGenerating, error };
}

function evictOldCaches() {
  try {
    const keys = Object.keys(localStorage).filter(k => k.startsWith("charades_cache_"));
    if (keys.length > 3) {
      const caches = keys.map(k => {
        const item = localStorage.getItem(k);
        return { key: k, timestamp: item ? JSON.parse(item).timestamp : 0 };
      });
      caches.sort((a, b) => a.timestamp - b.timestamp);
      
      // Remove oldest
      const toRemove = caches.slice(0, caches.length - 3);
      toRemove.forEach(c => localStorage.removeItem(c.key));
    }
  } catch (e) {
    console.error("Failed to evict caches", e);
  }
}
