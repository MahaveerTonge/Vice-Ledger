export type ChapterId = 'ch1' | 'ch2' | 'ch3' | 'ch4' | 'ch5';

export type ItemCategory =
  | 'missable'
  | 'side-quest'
  | 'loot-weapon'
  | 'vehicle'
  | 'collectible'
  | 'exploration';

export type ItemUrgency = 'critical-cutoff' | 'mission-window' | 'optional';

export type LinkSourceType = 'youtube' | 'reddit' | 'guide' | 'map' | 'other';

export interface ResourceLink {
  id: string;
  label: string;
  url: string;
  sourceType: LinkSourceType;
  chapterId?: ChapterId;
  note?: string;
  addedAt: string;
}

export interface GuideItem {
  id: string;
  chapterId: ChapterId;
  stageGroup: string;
  stageOrder: number;
  title: string;
  category: ItemCategory;
  urgency: ItemUrgency;
  cutoffLabel: string;
  location: string;
  reward: string;
  tip: string;
  isCustom?: boolean;
  createdAt?: string;
}

export interface ChapterDefinition {
  id: ChapterId;
  number: number;
  title: string;
  region: string;
  missionCount: number;
  cutoffMission: string;
  cutoffSummary: string;
  financialOrSaveNote: string;
  bannerImage: string;
  fallbackGradient: string;
}

export interface SaveSlotEntry {
  id: string;
  slotNumber: number;
  kind: 'permanent' | 'rotating';
  defaultLabel: string;
  chapterId?: ChapterId;
  checkpointNote: string;
  isLogged: boolean;
  updatedAt?: string;
}

export interface PlaythroughState {
  version: number;
  unlockedChapters: ChapterId[];
  completedIds: string[];
  customItems: GuideItem[];
  itemNotes: Record<string, string>;
  itemLinks: Record<string, ResourceLink[]>;
  vaultLinks: ResourceLink[];
  saveSlots: SaveSlotEntry[];
}

export type ActiveView =
  | { type: 'chapter'; chapterId: ChapterId }
  | { type: 'links' }
  | { type: 'saves' };
