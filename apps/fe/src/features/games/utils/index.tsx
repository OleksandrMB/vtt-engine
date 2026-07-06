export const formatLastPlayed = (lastPlayed: string | Date): string =>
  lastPlayed instanceof Date ? lastPlayed.toLocaleDateString() : lastPlayed
