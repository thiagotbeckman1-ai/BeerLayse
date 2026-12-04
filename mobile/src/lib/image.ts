import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

export type PreparedImage = { uri: string; width: number; height: number; base64: string; dataUrl: string };

/** Reduz o maior lado a `maxSide` e comprime em JPEG (menos custo de IA, upload e armazenamento). */
export async function prepareImage(
  uri: string,
  width: number,
  height: number,
  maxSide = 1280,
  compress = 0.85,
): Promise<PreparedImage> {
  const scale = Math.min(1, maxSide / Math.max(width, height));
  const ctx = ImageManipulator.manipulate(uri);
  if (scale < 1) ctx.resize({ width: Math.round(width * scale) });
  const rendered = await ctx.renderAsync();
  const out = await rendered.saveAsync({ format: SaveFormat.JPEG, compress, base64: true });
  const base64 = out.base64 ?? '';
  return { uri: out.uri, width: out.width, height: out.height, base64, dataUrl: `data:image/jpeg;base64,${base64}` };
}
