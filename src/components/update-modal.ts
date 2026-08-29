import { Car } from '../state/types';
import { updateCar } from '../api/garage';

export function showUpdateModal(car: Car, onUpdate: () => void): void {
  const oldModal = document.querySelector('.update-modal-overlay');
  if (oldModal) oldModal.remove();

  const overlay = document.createElement('div');
  overlay.className = 'update-modal-overlay';

  const modal = document.createElement('div');
  modal.className = 'update-modal';

  modal.innerHTML = `
    <h2>Update Car</h2>
    <form id="update-form">
      <label>
        Name:
        <input type="text" id="update-name" value="${car.name}" />
      </label>
      <label>
        Color:
        <input type="color" id="update-color" value="${car.color}" />
      </label>
      <div class="update-modal-actions">
        <button type="submit" class="update-modal-btn save">Save</button>
        <button type="button" class="update-modal-btn cancel">Cancel</button>
      </div>
    </form>
  `;

  overlay.append(modal);
  document.body.append(overlay);

  requestAnimationFrame(() => {
    overlay.style.opacity = '1';
  });

  const form = modal.querySelector('#update-form') as HTMLFormElement;
  const nameInput = modal.querySelector('#update-name') as HTMLInputElement;
  const colorInput = modal.querySelector('#update-color') as HTMLInputElement;
  const cancelBtn = modal.querySelector('.cancel') as HTMLButtonElement;

  function closeModal(): void {
    overlay.style.opacity = '0';
    setTimeout(() => overlay.remove(), 300);
  }

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });

  cancelBtn.addEventListener('click', closeModal);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = nameInput.value.trim();
    const color = colorInput.value;
    if (!name) {
      alert('Name cannot be empty');
      return;
    }
    try {
      await updateCar(car.id, { name, color });
      closeModal();
      onUpdate();
    } catch {
      alert('Failed to update car. Check server.');
    }
  });
}