// Espelha `BeerAnalysis` de ../../src/lib/ai/schema.ts (web). Se o contrato da IA mudar, atualize os dois.
export type Sensory = {
  bitterness: number; sweetness: number; body: number;
  maltiness: number; hoppiness: number; fruitiness: number;
};

export type Pairing = {
  dish: string;
  category: 'prato' | 'petisco' | 'queijo' | 'sobremesa';
  why: string;
};

export type BeerAnalysis = {
  identified: boolean;
  confidence: number;
  name: string;
  brewery: string | null;
  style: string;
  abv: number | null;
  ibu: number | null;
  estimated: boolean;
  country: string;
  servingTemp: string;
  glass: string;
  summary: string;
  tastingNotes: string[];
  score: number;
  sensory: Sensory;
  pairings: Pairing[];
};
