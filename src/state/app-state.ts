import { AppState} from './types';

export class AppStateManager {
  private state: AppState;
  private listeners: Array<() => void> = [];

  constructor(initialState: AppState) {
    this.state = initialState;
  }

  getState(): AppState {
    return { ...this.state };
  }

  setState(newState: Partial<AppState>): void {
    this.state = { ...this.state, ...newState };
    this.notify();
  }

  subscribe(listener: () => void): () => void {
    this.listeners.push(listener);
    return () => {
      const index = this.listeners.indexOf(listener);
      if (index !== -1) this.listeners.splice(index, 1);
    };
  }

  private notify(): void {
    for (const listener of this.listeners) {
      listener();
    }
  }
}

export const defaultState: AppState = {
  garagePage: 1,
  winnersPage: 1,
  cars: [],
  totalCars: 0,
  winners: [],
  totalWinners: 0,
  sortBy: null,
  sortOrder: null,
  selectedColor: '#FFFFFF',
  raceInProgress: false,
};

export const appState = new AppStateManager(defaultState);