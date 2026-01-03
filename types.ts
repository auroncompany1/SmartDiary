
export enum Mood {
  HAPPY = 'Mutlu',
  SAD = 'Üzgün',
  EXCITED = 'Heyecanlı',
  STRESSED = 'Stresli',
  PEACEFUL = 'Huzurlu',
  NEUTRAL = 'Normal'
}

export interface MoodTheme {
  bg: string;
  accent: string;
  text: string;
  icon: string;
  ambientDesc: string;
}

export interface Memory {
  id: string;
  timestamp: number;
  audioUrl?: string;
  transcript: string;
  mood: Mood;
  moodConfidence: number;
  location?: string;
  weather?: string;
  ambientSoundSuggested?: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}
