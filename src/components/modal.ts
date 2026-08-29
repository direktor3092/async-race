export function showWinnerModal(title: string, message: string): void {
  const oldModal = document.querySelector('.winner-modal-overlay');
  if (oldModal) oldModal.remove();

  const overlay = document.createElement('div');
  overlay.className = 'winner-modal-overlay';

  const modal = document.createElement('div');
  modal.className = 'winner-modal';

  modal.innerHTML = `
    <h2>🏆 ${title}</h2>
    <p>${message}</p>
    <button id="winner-modal-close" class="winner-modal-btn">OK</button>
  `;

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeModal(overlay);
  });

  const closeBtn = modal.querySelector('#winner-modal-close') as HTMLButtonElement;
  closeBtn.addEventListener('click', () => closeModal(overlay));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal(overlay);
  });

  overlay.append(modal);
  document.body.append(overlay);

  requestAnimationFrame(() => {
    overlay.style.opacity = '1';
  });
}

function closeModal(overlay: HTMLElement): void {
  overlay.style.opacity = '0';
  setTimeout(() => overlay.remove(), 300);
}