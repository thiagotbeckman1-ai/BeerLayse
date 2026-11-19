import { z } from 'zod';

const nota10 = z.number().min(0).max(10);

export const BeerAnalysisSchema = z.object({
  identified: z.boolean(),
  confidence: z.number().min(0).max(1),
  name: z.string().min(1),
  brewery: z.string().nullable(),
  style: z.string(),
  abv: z.number().min(0).max(70).nullable(),
  ibu: z.number().min(0).max(200).nullable(),
  /** true quando ABV/IBU não estão no rótulo e foram estimados pelo estilo */
  estimated: z.boolean(),
  country: z.string(),
  servingTemp: z.string(),
  glass: z.string(),
  summary: z.string(),
  tastingNotes: z.array(z.string()).min(1).max(8),
  score: z.number().min(0).max(100),
  sensory: z.object({
    bitterness: nota10,
    sweetness: nota10,
    body: nota10,
    maltiness: nota10,
    hoppiness: nota10,
    fruitiness: nota10,
  }),
  pairings: z
    .array(
      z.object({
        dish: z.string(),
        category: z.enum(['prato', 'petisco', 'queijo', 'sobremesa']),
        why: z.string(),
      }),
    )
    .min(1)
    .max(8),
});

export type BeerAnalysis = z.infer<typeof BeerAnalysisSchema>;
