import { API_BASE } from '../constants';
import { Winner, WinnerCreate } from '../state/types';

export async function getWinners(page: number, limit: number, sort?: string, order?: string): Promise<{ items: Winner[]; total: number }> {
  let url = `${API_BASE}/winners?_page=${page}&_limit=${limit}`;
  if (sort) url += `&_sort=${sort}`;
  if (order) url += `&_order=${order}`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to get winners: ${response.status}`);
  }
  const total = Number(response.headers.get('X-Total-Count')) || 0;
  const items = await response.json();
  return { items, total };
}

export async function getWinner(id: number): Promise<Winner | null> {
  try {
    const response = await fetch(`${API_BASE}/winners/${id}`);
    if (response.status === 404) {
      return null;
    }
    if (!response.ok) {
      throw new Error(`Failed to get winner: ${response.status}`);
    }
    return response.json();
  } catch {
    return null;
  }
}

export async function createWinner(winner: WinnerCreate): Promise<Winner> {
  const response = await fetch(`${API_BASE}/winners`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(winner),
  });
  if (!response.ok) throw new Error('Create winner failed');
  return response.json();
}

export async function updateWinner(id: number, wins: number, time: number): Promise<Winner> {
  const response = await fetch(`${API_BASE}/winners/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ wins, time }),
  });
  if (!response.ok) throw new Error('Update winner failed');
  return response.json();
}

export async function deleteWinner(id: number): Promise<void> {
  await fetch(`${API_BASE}/winners/${id}`, { method: 'DELETE' });
}