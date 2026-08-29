export interface Car {
  id: number;
  name: string;
  color: string;
}

export type CarCreate = Omit<Car, 'id'>;

export interface Winner {
  id: number;
  wins: number;
  time: number;
}

export type WinnerCreate = Winner;

export interface AppState {
  garagePage: number;
  winnersPage: number;
  cars: Car[];
  totalCars: number;
  winners: Winner[];
  totalWinners: number;
  sortBy: 'wins' | 'time' | null;
  sortOrder: 'ASC' | 'DESC' | null;
  selectedColor: string;
  raceInProgress: boolean;
}