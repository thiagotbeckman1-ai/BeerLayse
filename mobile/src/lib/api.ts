import type { BeerAnalysis } from './types';

const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? '').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(message: string, public status: number, public code?: string) {
    super(message);
  }
}

async function call<T>(path: string, token: string, init?: RequestInit): Promise<T> {
  if (!API_URL) throw new ApiError('EXPO_PUBLIC_API_URL não configurada.', 0);
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      ...init,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}`, ...init?.headers },
    });
  } catch {
    throw new ApiError('Sem conexão. Verifique a internet e tente de novo.', 0);
  }
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(json.error ?? 'Falha na requisição.', res.status, json.code);
  return json as T;
}

export async function analyzeBeer(dataUrl: string, token: string): Promise<BeerAnalysis> {
  const { analysis } = await call<{ analysis: BeerAnalysis }>('/api/analyze', token, {
    method: 'POST',
    body: JSON.stringify({ image: dataUrl }),
  });
  return analysis;
}

export type MeInfo = { plan: 'free' | 'pro'; used: number; limit: number; periodEnd: string | null };

export const getMe = (token: string) => call<MeInfo>('/api/me', token);
