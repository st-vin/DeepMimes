export function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')        // Replace spaces with -
    .replace(/[^\w\-]+/g, '')    // Remove all non-word chars
    .replace(/\-\-+/g, '-');     // Replace multiple - with single -
}

export function getCachedTopics(): string[] {
  try {
    const keys = Object.keys(localStorage);
    const topics: string[] = [];
    keys.forEach((key) => {
      if (key.startsWith("charades_cache_")) {
        const item = localStorage.getItem(key);
        if (item) {
          const parsed = JSON.parse(item);
          if (parsed.topic && !topics.includes(parsed.topic)) {
            topics.push(parsed.topic);
          }
        }
      }
    });
    return topics;
  } catch (e) {
    return [];
  }
}
