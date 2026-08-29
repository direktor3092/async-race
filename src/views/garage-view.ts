import { appState } from '../state/app-state';
import { getCars, createCar } from '../api/garage';
import { createElement } from '../components/html-builder';
import { renderPagination } from '../components/pagination';
import { createCarCard } from './car-card';
import { GARAGE_LIMIT, CAR_NAMES, CAR_MODELS, COLORS } from '../constants';
import { startEngine } from '../api/engine';
import { animateCar, stopCarAnimation, resetCarPosition } from '../animation/race-animation';
import { showWinnerModal } from '../components/modal';
import { Car } from '../state/types';
import { getWinner, createWinner, updateWinner } from '../api/winners';

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateRandomCar(): { name: string; color: string } {
  const name = `${CAR_NAMES[randomInt(0, CAR_NAMES.length - 1)]} ${CAR_MODELS[randomInt(0, CAR_MODELS.length - 1)]}`;
  const color = COLORS[randomInt(0, COLORS.length - 1)];
  return { name, color };
}

export function renderGarageView(): HTMLElement {
  const container = document.createElement('div');
  container.id = 'garage-container';

  function refreshGarage(): void {
    const state = appState.getState();
    getCars(state.garagePage, GARAGE_LIMIT).then(({ items, total }) => {
      appState.setState({ cars: items, totalCars: total });
      renderContent();
    });
  }

  function renderContent(): void {
    const state = appState.getState();
    container.innerHTML = '';

    const header = createElement('h2', {}, `Garage (${state.totalCars})`);

    const controls = createElement('div', { className: 'garage-controls' });
    const nameInput = createElement('input', { placeholder: 'Car name' }) as HTMLInputElement;
    const colorInput = createElement('input', { type: 'color', value: state.selectedColor }) as HTMLInputElement;
    const createBtn = createElement('button', {}, 'Create');
    const generateBtn = createElement('button', {}, 'Generate 100 cars');
    const raceBtn = createElement('button', {}, 'Race');
    const resetBtn = createElement('button', {}, 'Reset');

    controls.append(nameInput, colorInput, createBtn, generateBtn, raceBtn, resetBtn);

    const carsList = createElement('div', { className: 'cars-list' });

    for (const car of state.cars) {
      const card = createCarCard(car, () => refreshGarage());
      carsList.append(card);
    }

    const pagination = renderPagination(
      state.garagePage,
      state.totalCars,
      GARAGE_LIMIT,
      (page) => {
        appState.setState({ garagePage: page });
        refreshGarage();
      }
    );

    container.append(header, controls, carsList, pagination);

    createBtn.addEventListener('click', () => {
      const name = nameInput.value.trim();
      const color = colorInput.value;
      if (name) {
        createCar({ name, color }).then(() => refreshGarage());
        nameInput.value = '';
      }
    });

    generateBtn.addEventListener('click', () => {
      for (let i = 0; i < 100; i++) {
        const { name, color } = generateRandomCar();
        createCar({ name, color });
      }
      refreshGarage();
    });

    raceBtn.addEventListener('click', () => {
      const cars = state.cars;
      if (cars.length === 0) return;
      const promises: Promise<{ car: Car; time: number }>[] = [];
      const roadElements = carsList.querySelectorAll('.road');

      cars.forEach((car, index) => {
        const road = roadElements[index] as HTMLElement;
        const carImage = road.querySelector('.car') as HTMLElement;
        if (!carImage) return;

        const promise = new Promise<{ car: Car; time: number }>((resolve) => {
          startEngine(car.id).then(({ velocity, distance }) => {
            const startTime = performance.now();
            const trackWidth = road.clientWidth - 60;
            animateCar(
              car,
              carImage,
              velocity,
              distance,
              trackWidth,
              (finishedCar) => {
                const elapsed = (performance.now() - startTime) / 1000;
                resolve({ car: finishedCar, time: elapsed });
              },
              () => { }
            );
          });
        });
        promises.push(promise);
      });

      Promise.race(promises).then((result) => {
        showWinnerModal(
          'Победитель гонки!',
          `${result.car.name} финишировал за ${result.time.toFixed(2)} секунд`
        );

        const carId = result.car.id;
        const time = result.time;
        getWinner(carId).then((existing) => {
          if (existing) {
            const newWins = existing.wins + 1;
            const newTime = time < existing.time ? time : existing.time;
            updateWinner(carId, newWins, newTime);
          } else {
            createWinner({ id: carId, wins: 1, time });
          }
        });
      });
    });

    resetBtn.addEventListener('click', () => {
      const carCards = carsList.querySelectorAll('.car-card');
      carCards.forEach((card) => {
        const htmlCard = card as HTMLElement;
        const carId = Number(htmlCard.dataset.id);
        if (isNaN(carId)) return;
        const carImage = htmlCard.querySelector('.car') as HTMLElement;
        if (carImage) {
          stopCarAnimation(carId);
          resetCarPosition(carImage);
        }
        const startBtn = htmlCard.querySelector('.start-btn') as HTMLButtonElement;
        const stopBtn = htmlCard.querySelector('.stop-btn') as HTMLButtonElement;
        if (startBtn) startBtn.disabled = false;
        if (stopBtn) stopBtn.disabled = true;
      });
      appState.setState({ raceInProgress: false });
    });
  }

  refreshGarage();
  return container;
}