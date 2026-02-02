
export type Category = 
  | '上装' | '短袖' | '长袖' | '背心' | '外套' 
  | '下装' | '短裤' | '长裤' | '半裙' 
  | '连衣裙' 
  | '羽毛球服' | '羽毛球服/上装' | '羽毛球服/下装' 
  | '配饰';

export interface WardrobeItem {
  id: string;
  name: string;
  category: Category;
  imageUrl: string;
  price?: number; // Purchase price
  wearCount: number; // Number of times worn
  dateAdded: number;
}

export interface Outfit {
  id: string;
  name: string;
  items: string[]; // Array of WardrobeItem IDs
  dateCreated: number;
  thumbnail?: string;
}

export interface WearRecord {
  id: string;
  date: number; // Timestamp
  outfitId: string;
}

export enum ViewMode {
  WARDROBE = 'wardrobe',
  DESIGNER = 'designer',
  LOOKBOOK = 'lookbook'
}
