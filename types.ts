
export interface Clue {
  description: string;
  image: string;
}

export interface RoundData {
  locationName: string;
  locationType: 'CITY' | 'COUNTRY';
  clues: Clue[];
}

export interface CurrentRound extends RoundData {
  currentClueIndex: number;
}

export interface RevealData {
  summary: string;
  inspirationalImage: string;
  geographicImage: string;
}

export interface HistoryEntry {
  roundData: RoundData;
  pointsEarned: number;
  isCorrect: boolean;
  revealData: RevealData;
}

export type GameState = 'loading' | 'playing' | 'revealing' | 'error';
