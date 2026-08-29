import { renderGarageView } from '../views/garage-view';
import { renderWinnersView } from '../views/winners-view';

export function initRouter(): void {
  const root = document.getElementById('app');
  if (!root) return;

  function handleRoute(path: string): void {
    if (!root) return;
    if (path === '/winners') {
      root.innerHTML = '';
      root.append(renderWinnersView());
    } else {
      root.innerHTML = '';
      root.append(renderGarageView());
    }
  }

  window.addEventListener('popstate', () => {
    handleRoute(window.location.pathname);
  });

  handleRoute(window.location.pathname);
}