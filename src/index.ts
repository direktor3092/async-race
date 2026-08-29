import { initRouter } from './router/router';
import './styles/style.css';

document.addEventListener('DOMContentLoaded', () => {
  const app = document.createElement('div');
  app.id = 'app';
  document.body.append(app);

  const nav = document.createElement('nav');
  const garageBtn = document.createElement('button');
  garageBtn.textContent = 'Garage';
  const winnersBtn = document.createElement('button');
  winnersBtn.textContent = 'Winners';
  nav.append(garageBtn, winnersBtn);
  document.body.prepend(nav);

  garageBtn.addEventListener('click', () => {
    history.pushState(null, '', '/');
    window.dispatchEvent(new PopStateEvent('popstate'));
  });

  winnersBtn.addEventListener('click', () => {
    history.pushState(null, '', '/winners');
    window.dispatchEvent(new PopStateEvent('popstate'));
  });

  initRouter();
});