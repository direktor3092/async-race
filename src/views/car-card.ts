import { Car } from '../state/types';
import { createElement } from '../components/html-builder';
import { startEngine, stopEngine, driveEngine } from '../api/engine';
import { animateCar, stopCarAnimation, resetCarPosition } from '../animation/race-animation';
import { deleteCar } from '../api/garage';
import { deleteWinner } from '../api/winners';
import { showUpdateModal } from '../components/update-modal';

function createCarSvg(color: string): string {
  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 50" width="60" height="30">
      <rect x="10" y="10" width="80" height="25" rx="5" fill="${color}" />
      <rect x="30" y="0" width="40" height="15" rx="3" fill="${color}" />
      <rect x="35" y="4" width="12" height="8" fill="#aaddff" />
      <rect x="53" y="4" width="12" height="8" fill="#aaddff" />
      <circle cx="25" cy="35" r="8" fill="#333" />
      <circle cx="75" cy="35" r="8" fill="#333" />
      <circle cx="25" cy="35" r="4" fill="#999" />
      <circle cx="75" cy="35" r="4" fill="#999" />
    </svg>
  `;
}

export function createCarCard(car: Car, onUpdate: () => void): HTMLElement {
  const container = createElement('div', { className: 'car-card' });
  container.dataset.id = String(car.id);

 const nameEl = createElement('span', {}, car.name);
const colorEl = createElement('span', {
  style: `display:inline-block; width:20px; height:20px; background:${car.color}; margin-left:10px;`,
});

  const info = createElement('div', {}, nameEl, colorEl);

  const startBtn = createElement('button', {}, 'Start');
  const stopBtn = createElement('button', { disabled: true }, 'Stop');
  const updateBtn = createElement('button', {}, 'Update');
  const deleteBtn = createElement('button', {}, 'Delete');

  const road = createElement('div', { className: 'road' });
  const carImage = document.createElement('div');
  carImage.className = 'car';
  carImage.innerHTML = createCarSvg(car.color);
  road.append(carImage);

  const controls = createElement('div', {}, startBtn, stopBtn, updateBtn, deleteBtn);
  container.append(info, controls, road);

  let isDriving = false;

  startBtn.addEventListener('click', async () => {
    if (isDriving) return;
    isDriving = true;
    startBtn.disabled = true;
    stopBtn.disabled = false;

    try {
      const { velocity, distance } = await startEngine(car.id);
      const trackWidth = road.clientWidth - 60;

      let animationStopped = false;
      const stopAnimation = () => {
        if (!animationStopped) {
          stopCarAnimation(car.id);
          animationStopped = true;
        }
      };

      animateCar(
        car,
        carImage,
        velocity,
        distance,
        trackWidth,
        () => {
          isDriving = false;
          startBtn.disabled = false;
          stopBtn.disabled = true;
        },
        () => {
          isDriving = false;
          startBtn.disabled = false;
          stopBtn.disabled = true;
        }
      );

      const driveResult = await driveEngine(car.id);
      if (!driveResult.success) {
        stopAnimation();
        isDriving = false;
        startBtn.disabled = false;
        stopBtn.disabled = true;
      }
    } catch {
      stopCarAnimation(car.id);
      isDriving = false;
      startBtn.disabled = false;
      stopBtn.disabled = true;
    }
  });

  stopBtn.addEventListener('click', async () => {
    if (!isDriving) return;
    stopBtn.disabled = true;
    stopCarAnimation(car.id);
    resetCarPosition(carImage);
    try {
      await stopEngine(car.id);
    } catch {}
    isDriving = false;
    startBtn.disabled = false;
  });

  updateBtn.addEventListener('click', () => {
    showUpdateModal(car, onUpdate);
  });

  deleteBtn.addEventListener('click', async () => {
    await deleteCar(car.id);
    await deleteWinner(car.id);
    onUpdate();
  });

  return container;
}