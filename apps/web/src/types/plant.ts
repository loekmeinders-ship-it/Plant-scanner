export interface PlantListItem {
  id: string;
  commonName: string;
  scientificName: string;
  imageUrl: string;
  confidence: number;
  location: string | null;
  notes: string | null;
  saved: boolean;
  createdAt: string;
}
