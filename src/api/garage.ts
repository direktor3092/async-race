import { API_BASE } from '../constants';
import { Car, CarCreate } from '../state/types';

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!response.ok) {
    throw new Error(`HTTP error ${response.status}`);
  }
  return response.json();
}

export async function getCars(page: number, limit: number): Promise<{ items: Car[]; total: number }> {
  const url = `${API_BASE}/garage?_page=${page}&_limit=${limit}`;
  const response = await fetch(url);
  const total = Number(response.headers.get('X-Total-Count')) || 0;
  const items = await response.json();
  return { items, total };
}

export async function getCar(id: number): Promise<Car | null> {
  try {
    const response = await fetch(`${API_BASE}/garage/${id}`);
    if (response.status === 404) {
      return null;
    }
    if (!response.ok) {
      throw new Error(`HTTP error ${response.status}`);
    }
    return response.json();
  } catch {
    return null;
  }
}

export async function createCar(car: CarCreate): Promise<Car> {
  return request<Car>(`${API_BASE}/garage`, { method: 'POST', body: JSON.stringify(car) });
}

export async function updateCar(id: number, car: CarCreate): Promise<Car> {
  return request<Car>(`${API_BASE}/garage/${id}`, { method: 'PUT', body: JSON.stringify(car) });
}

export async function deleteCar(id: number): Promise<void> {
  await request<void>(`${API_BASE}/garage/${id}`, { method: 'DELETE' });
}