import { API_BASE } from '../constants';

export interface EngineStartResponse {
  velocity: number;
  distance: number;
}

export async function startEngine(id: number): Promise<EngineStartResponse> {
  const response = await fetch(`${API_BASE}/engine?id=${id}&status=started`, { method: 'PATCH' });
  if (!response.ok) throw new Error(`Start engine failed: ${response.status}`);
  return response.json();
}

export async function stopEngine(id: number): Promise<EngineStartResponse> {
  const response = await fetch(`${API_BASE}/engine?id=${id}&status=stopped`, { method: 'PATCH' });
  if (!response.ok) throw new Error(`Stop engine failed: ${response.status}`);
  return response.json();
}

export async function driveEngine(id: number): Promise<{ success: boolean }> {
  try {
    const response = await fetch(`${API_BASE}/engine?id=${id}&status=drive`, { method: 'PATCH' });
    if (response.status === 500) {
      return { success: false };
    }
    if (!response.ok) {
      throw new Error(`Drive engine failed: ${response.status}`);
    }
    await response.json();
    return { success: true };
  } catch {
    return { success: false };
  }
}