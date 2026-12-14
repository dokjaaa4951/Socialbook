import { friends } from './data.js';
import { save } from './storage.js';
import { $, icon, modal, dialog, escapeHTML, imageURL, storageError, notify } from './ui.js';
import { myPosts, profile, renderFeed } from './feed.js';

export function initProfile(contacts) {
  const info = $('#profile-info');
  function showProfile() {
    document.querySelectorAll('[data-name]').forEach(node => { node.textContent = profile.name; });
    $('.portrait').alt = profile.name;
    $('#bio').textContent = profile.bio;
    $('#friend-count').textContent = `${friends.length} teman`;

    const tab = ['#friends', '#photos', '#about'].includes(location.hash) ? location.hash : '#posts';
    document.querySelectorAll('.tabs a').forEach(link => {
      if (link.hash === tab) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    $('#posts').hidden = tab !== '#posts';
    const sections = {
      '#about': `<section class="card"><h2>Tentang</h2>
        <p>${escapeHTML(profile.bio)}</p>
        <p>${icon('graduation-cap')} ${escapeHTML(profile.program)}</p></section>`,
      '#photos': `<section class="card"><h2>Foto</h2><div class="gallery">
        ${myPosts().filter(post => post.image).map(post => `
          <button aria-label="Lihat foto" data-photo><img src="${escapeHTML(imageURL(post.image))}" alt="${escapeHTML(post.alt || 'Foto postingan')}"></button>
        `).join('')}
      </div></section>`,
      '#friends': `<section class="card"><h2>Teman</h2><div class="friend-list">${contacts()}</div></section>`
    };
    info.innerHTML = sections[tab] || Object.values(sections).join('');
  }

  info.addEventListener('click', event => {
    const photo = event.target.closest('[data-photo]');
    if (photo) modal('Foto', `<img class="preview" src="${escapeHTML(photo.firstElementChild.src)}" alt="Foto dari galeri profil">`);
  });

  $('#edit-profile').addEventListener('click', () => {
    modal('Edit profil', `<form class="stack" novalidate>
      <label>Nama lengkap<input name="fullName" maxlength="60" required autofocus></label>
      <label>Program studi<input name="program" maxlength="80" required></label>
      <label>Bio<textarea name="bio" rows="3" maxlength="160" required></textarea></label>
      <p class="error" role="alert"></p>
      <button class="primary">Simpan perubahan</button>
    </form>`);
    const form = dialog.querySelector('form');
    form.fullName.value = profile.name;
    form.program.value = profile.program;
    form.bio.value = profile.bio;
    form.addEventListener('submit', event => {
      event.preventDefault();
      const next = { name: form.fullName.value.trim(), program: form.program.value.trim(), bio: form.bio.value.trim() };
      const error = form.querySelector('.error');
      if (!next.name || !next.program || !next.bio) {
        error.textContent = 'Nama, program studi, dan bio wajib diisi.';
        return;
      }
      if (!save('profile', next)) {
        error.textContent = storageError;
        return;
      }
      Object.assign(profile, next);
      renderFeed();
      showProfile();
      dialog.close();
      notify('Profil diperbarui.');
    });
  });
  window.addEventListener('hashchange', showProfile);
  document.addEventListener('posts-changed', showProfile);
  showProfile();
}
