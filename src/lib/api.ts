import type { Game, ProxyDetail, ProxySummary } from './types';

const API_BASE = '/api';

async function request<T>(path: string): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`);
  } catch {
    throw new Error('Could not reach the server. Check your connection and try again.');
  }
  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const body = (await response.json()) as { error?: string };
      if (body?.error) message = body.error;
    } catch {
      /* keep default message */
    }
    throw new Error(message);
  }
  return (await response.json()) as T;
}

export function fetchProxies() {
  return request<{ proxies: ProxySummary[] }>('/proxies');
}

export function fetchProxy(slug: string) {
  return request<{ proxy: ProxyDetail }>(`/proxies/${encodeURIComponent(slug)}`);
}

export function fetchGames() {
  return request<{ games: Game[] }>('/games');
}

export type RequestPayload = {
  kind: 'game' | 'proxy' | 'other';
  message: string;
  contact?: string;
  website?: string;
};

export async function submitRequest(payload: RequestPayload): Promise<void> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE}/requests`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
  } catch {
    throw new Error('Could not reach the server. Check your connection and try again.');
  }
  const body = (await response.json().catch(() => null)) as { error?: string } | null;
  if (!response.ok) {
    throw new Error(body?.error ?? `Request failed (${response.status})`);
  }
}
