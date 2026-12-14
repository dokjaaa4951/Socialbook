import { friends } from './data.js';

export const $ = selector => document.querySelector(selector);
export const icon = name => `<svg class="icon" aria-hidden="true"><use href="assets/icons/sprite.svg#${name}"></use></svg>`;
export function avatar(id, online = false) {
  const photo = id === 'agil' ? 'agil.webp' : friends.find(friend => friend.id === id).photo;
  return `<span class="avatar${online ? ' online' : ''}"><img src="${imageURL(photo)}" alt=""></span>`;
}

// Semua teks dinamis yang masuk template HTML harus melalui fungsi ini.
export function escapeHTML(value) {
  const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(value).replace(/[&<>"']/g, char => entities[char]);
}

export function imageURL(image) {
  return image.startsWith('data:') ? image : `assets/images/${image}`;
}

let timer;
export function notify(message) {
  const toast = $('.toast');
  clearTimeout(timer);
  toast.textContent = message;
  timer = setTimeout(() => { toast.textContent = ''; }, 3500);
}

export const dialog = $('dialog');
export function modal(title, content) {
  dialog.innerHTML = `<div class="dialog-inner">
    <div class="row"><h2 id="dialog-title">${escapeHTML(title)}</h2>
      <button class="icon-btn" aria-label="Tutup" data-action="close">${icon('x')}</button>
    </div>${content}</div>`;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  (dialog.querySelector('[autofocus]') || dialog.querySelector('button')).focus();
}

dialog.addEventListener('click', event => {
  if (event.target === dialog || event.target.closest('[data-action="close"]')) dialog.close();
});

export const storageError = 'Data gagal disimpan. Kosongkan ruang penyimpanan atau izinkan situs menyimpan data di peramban, lalu coba lagi.';
