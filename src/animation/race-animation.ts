import { Car } from '../state/types';

type AnimationState = {
  id: number;
  element: HTMLElement;
  startTime: number;
  duration: number;
  finishX: number;
  cancelled: boolean;
  onFinish: () => void;
};

const activeAnimations = new Map<number, AnimationState>();

export function animateCar(
  car: Car,
  element: HTMLElement,
  velocity: number,
  distance: number,
  trackWidth: number,
  onFinish: (car: Car) => void,
  onStop: () => void
): void {
  const duration = (trackWidth / distance) * (distance / velocity);
  const startTime = performance.now();

  const animState: AnimationState = {
    id: car.id,
    element,
    startTime,
    duration,
    finishX: trackWidth,
    cancelled: false,
    onFinish: () => onFinish(car),
  };
  activeAnimations.set(car.id, animState);

  function step(timestamp: number): void {
    const state = activeAnimations.get(car.id);
    if (!state || state.cancelled) {
      onStop();
      return;
    }
    const elapsed = (timestamp - state.startTime) / 1000;
    const progress = Math.min(elapsed / state.duration, 1);
    const x = progress * state.finishX;
    state.element.style.transform = `translateX(${x}px)`;

    if (progress < 1) {
      requestAnimationFrame(step);
    } else {
      activeAnimations.delete(car.id);
      state.element.style.transform = `translateX(${state.finishX}px)`;
      state.onFinish();
    }
  }
  requestAnimationFrame(step);
}

export function stopCarAnimation(id: number): void {
  const state = activeAnimations.get(id);
  if (state) {
    state.cancelled = true;
    activeAnimations.delete(id);
  }
}

export function resetCarPosition(element: HTMLElement): void {
  element.style.transform = 'translateX(0px)';
}