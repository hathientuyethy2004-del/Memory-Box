
export type AppStage = 'intro' | 'ready' | 'opening' | 'gift' | 'closing';

export interface GiftData {
  id: number;
  title: string;
  lines: string[];
  animationType: 'birth' | 'travel' | 'comfort' | 'dreams' | 'wish';
}
