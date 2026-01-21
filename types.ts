
export interface NewsSummary {
  date: string;
  content: string;
  sources: { title: string; uri: string }[];
  sentimentScore: number;
  timestamp: number; // For sorting
  type: 'daily' | 'monthly';
}

export interface Settings {
  whatsappNumber: string;
  preferredTime: string;
  categories: string[];
}

export enum AppTab {
  DASHBOARD = 'dashboard',
  MONTHLY = 'monthly',
  SETTINGS = 'settings',
  ARCHIVE = 'archive'
}
