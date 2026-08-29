import { appState } from '../state/app-state';
import { getWinners } from '../api/winners';
import { getCar } from '../api/garage';
import { createElement } from '../components/html-builder';
import { renderPagination } from '../components/pagination';
import { WINNERS_LIMIT } from '../constants';

export function renderWinnersView(): HTMLElement {
  const container = document.createElement('div');
  container.id = 'winners-view';

  function refreshWinners(): void {
    const state = appState.getState();
    getWinners(state.winnersPage, WINNERS_LIMIT, state.sortBy ?? undefined, state.sortOrder ?? undefined)
      .then(async ({ items, total }) => {
        appState.setState({ winners: items, totalWinners: total });
        renderContent();
      })
      .catch(() => {
        container.innerHTML = '<p style="color:red;">❌ Ошибка загрузки победителей. Проверь сервер.</p>';
      });
  }

  function renderContent(): void {
    const state = appState.getState();
    container.innerHTML = '';

    const header = createElement('h2', {}, `Winners (${state.totalWinners})`);

    const table = document.createElement('table');
    const thead = document.createElement('thead');
    const trHead = document.createElement('tr');
    trHead.innerHTML = `
      <th>№</th>
      <th>Image</th>
      <th>Name</th>
      <th data-sort="wins">Wins</th>
      <th data-sort="time">Best Time (s)</th>
    `;
    thead.append(trHead);
    table.append(thead);

    const tbody = document.createElement('tbody');
    const start = (state.winnersPage - 1) * WINNERS_LIMIT;

    const loadCars = async () => {
      for (let i = 0; i < state.winners.length; i++) {
        const winner = state.winners[i];
        const car = await getCar(winner.id);
        const tr = document.createElement('tr');
        if (car) {
          tr.innerHTML = `
            <td>${start + i + 1}</td>
            <td><div style="width:40px;height:20px;background:${car.color || '#ccc'};"></div></td>
            <td>${car.name || 'Unknown'}</td>
            <td>${winner.wins}</td>
            <td>${winner.time.toFixed(2)}</td>
          `;
        } else {
          tr.innerHTML = `
            <td>${start + i + 1}</td>
            <td><div style="width:40px;height:20px;background:#ccc;"></div></td>
            <td>Deleted car</td>
            <td>${winner.wins}</td>
            <td>${winner.time.toFixed(2)}</td>
          `;
        }
        tbody.append(tr);
      }
      table.append(tbody);
    };

    table.append(tbody);
    loadCars();

    const pagination = renderPagination(
      state.winnersPage,
      state.totalWinners,
      WINNERS_LIMIT,
      (page) => {
        appState.setState({ winnersPage: page });
        refreshWinners();
      }
    );

    const sortHeaders = thead.querySelectorAll('[data-sort]');
    sortHeaders.forEach((th) => {
      th.addEventListener('click', () => {
        const header = th as HTMLElement;
        const sortBy = header.dataset.sort as 'wins' | 'time';
        const currentSort = state.sortBy;
        const currentOrder = state.sortOrder;
        let newOrder: 'ASC' | 'DESC' = 'ASC';
        if (currentSort === sortBy && currentOrder === 'ASC') newOrder = 'DESC';
        appState.setState({ sortBy, sortOrder: newOrder });
        refreshWinners();
      });
    });

    container.append(header, table, pagination);
  }

  refreshWinners();
  return container;
}