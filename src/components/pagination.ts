import { createElement } from './html-builder';

export function renderPagination(
  current: number,
  total: number,
  limit: number,
  onPage: (page: number) => void
): HTMLElement {
  const totalPages = Math.ceil(total / limit) || 1;
  const container = createElement('div', { className: 'pagination' });

  const prevBtn = createElement('button', { disabled: current <= 1 }, 'Prev');
  prevBtn.addEventListener('click', () => {
    if (current > 1) onPage(current - 1);
  });

  const nextBtn = createElement('button', { disabled: current >= totalPages }, 'Next');
  nextBtn.addEventListener('click', () => {
    if (current < totalPages) onPage(current + 1);
  });

  const pageSpan = createElement('span', {}, `Page ${current} of ${totalPages}`);

  container.append(prevBtn, pageSpan, nextBtn);
  return container;
}