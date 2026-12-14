import { demoPosts, friends } from './data.js';
import { load, save } from './storage.js';
import { $, icon, avatar, escapeHTML, imageURL, notify, modal, dialog, storageError } from './ui.js';

const batchSize = 3;
const feed = $('#feed');
const more = $('.load-more');
const onProfile = Boolean($('#posts'));
let state = load('feed');
let limit = batchSize;
let query = '';

export const profile = load('profile');
export function myPosts() {
  return [...state.posts, ...demoPosts.filter(post => post.author === 'agil')];
}

function author(id) {
  const name = id === 'agil' ? profile.name : friends.find(friend => friend.id === id).name;
  return id === 'agil' ? `<a href="profile.html" data-name>${escapeHTML(name)}</a>` : escapeHTML(name);
}

function commentHTML(id, text) {
  return `<div class="comment">${avatar(id)}<div><strong>${author(id)}</strong><p>${escapeHTML(text)}</p></div></div>`;
}

function postHTML(post) {
  const { id, image, created } = post;
  const liked = state.likes.includes(id);
  const comments = [...(post.comments || []), ...(state.comments[id] || []).map(text => ['agil', text])];
  const time = created ? new Date(created).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }) : post.time;
  const body = escapeHTML(post.text).replace(/(^|\s)(#\w+)/g, '$1<span class="hashtag">$2</span>');
  return `<article class="post card" id="post-${id}" data-id="${id}">
    <div class="post-head">
      ${avatar(post.author)}
      <div><h2>${author(post.author)}</h2><small>${time} · ${icon('globe')} <span class="sr-only">Publik</span></small></div>
      <button class="icon-btn" aria-label="Opsi postingan" data-post="options">${icon('ellipsis')}</button>
    </div>
    <p class="post-text">${body}</p>
    ${image ? `<img class="post-photo" src="${escapeHTML(imageURL(image))}" alt="${escapeHTML(post.alt || 'Foto dalam postingan')}">` : ''}
    <div class="stats">
      <span><span class="like-dot">${icon('thumbs-up')}</span> <span class="likes">${(post.likes || 0) + Number(liked)}</span></span>
      <button data-post="comment">${comments.length} komentar</button>
      <span>${post.shares || 0} kali dibagikan</span>
    </div>
    <div class="post-actions">
      <button data-post="like" aria-pressed="${liked}">${icon('thumbs-up')} Suka</button>
      <button data-post="comment" aria-expanded="false">${icon('message-circle')} Komentar</button>
      <button data-post="share">${icon('share-2')} Bagikan</button>
    </div>
    <div class="comments" hidden>
      ${comments.map(([user, text]) => commentHTML(user, text)).join('')}
      <form novalidate>${avatar('agil')}
        <input name="comment" placeholder="Tulis komentar…" aria-label="Tulis komentar" maxlength="500" required>
        <button class="icon-btn" aria-label="Kirim komentar">${icon('send')}</button>
      </form>
    </div>
  </article>`;
}

export function renderFeed() {
  const posts = onProfile ? myPosts() : [...state.posts, ...demoPosts];
  const matches = posts.filter(post => {
    const name = post.author === 'agil' ? profile.name : friends.find(friend => friend.id === post.author).name;
    return `${name} ${post.text}`.toLowerCase().includes(query);
  });
  feed.innerHTML = matches.slice(0, limit).map(postHTML).join('') ||
    '<div class="empty card">Postingan tidak ditemukan. Coba nama atau kata kunci lain.</div>';
  more.hidden = matches.length <= limit;
}

function search() {
  query = $('#search').value.toLowerCase().trim();
  $('#reset').hidden = !$('#search').value;
  limit = batchSize;
  if (onProfile && $('#posts').hidden) location.hash = 'posts';
  renderFeed();
}

function clearSearch() {
  $('#search').value = '';
  search();
}

function showLinkedPost() {
  if (!location.hash.startsWith('#post-')) return;
  limit = state.posts.length + demoPosts.length;
  renderFeed();
  const post = document.getElementById(location.hash.slice(1));
  if (post) post.scrollIntoView();
  else notify('Postingan ini tidak tersedia di peramban ini.');
}

export function initFeed() {
  $('.composer').innerHTML = `
    <div class="prompt">${avatar('agil')}
      <button data-action="compose">Apa yang Anda pikirkan?</button>
    </div>
    <div class="composer-actions">
      <button data-action="live">${icon('video')} Siaran langsung</button>
      <button data-action="photo">${icon('images')} Foto/Video</button>
      <button data-action="feeling">${icon('smile')} <span>Perasaan/<wbr>Aktivitas</span></button>
    </div>`;
  $('#search').addEventListener('input', search);
  $('#reset').addEventListener('click', () => { clearSearch(); $('#search').focus(); });
  more.addEventListener('click', () => {
    limit += batchSize;
    renderFeed();
  });
  renderFeed();
  showLinkedPost();
  window.addEventListener('hashchange', showLinkedPost);
}

// Perubahan feed selalu ditulis sebagai satu transaksi, termasuk gambar.
function commit(next) {
  if (!save('feed', next)) {
    if (dialog.open) dialog.querySelector('.error').textContent = storageError;
    else notify(storageError);
    return false;
  }
  state = next;
  return true;
}

export async function readImage(file) {
  if (!file) throw new Error('Pilih foto terlebih dahulu.');
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 512 * 1024) {
    throw new Error('Pilih foto JPEG, PNG, atau WebP berukuran maksimal 512 KB.');
  }
  const url = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Berkas ini tidak dapat dibaca.'));
    reader.readAsDataURL(file);
  });
  const image = new Image();
  image.src = url;
  try { await image.decode(); }
  catch { throw new Error('Foto rusak atau formatnya tidak didukung.'); }
  return url;
}

export function fileField(required = false) {
  return `<label>Foto${required ? '' : ' (opsional)'} · JPEG, PNG, atau WebP, maksimal 512 KB
    <span class="photo-picker">
      <input class="sr-only" name="photo" type="file" accept="image/jpeg,image/png,image/webp" ${required ? 'required' : ''}>
      <strong>Pilih foto</strong><span aria-live="polite">Belum ada foto</span>
    </span>
  </label>`;
}

dialog.addEventListener('change', event => {
  if (event.target.name === 'photo') {
    dialog.querySelector('.photo-picker [aria-live]').textContent = event.target.files[0]?.name || 'Belum ada foto';
  }
});

export function compose(action) {
  modal('Buat postingan', `
    <form class="stack" novalidate>
      <strong>${escapeHTML(profile.name)}</strong>
      <textarea autofocus required maxlength="2000" name="message" placeholder="Apa yang Anda pikirkan?" aria-label="Isi postingan" rows="4"></textarea>
      ${action === 'feeling' ? `<label>Perasaan atau aktivitas<select name="feeling">
        <option>😊 Merasa bahagia</option><option>🤩 Bersemangat</option>
        <option>📚 Sedang belajar</option><option>✈️ Sedang bepergian</option></select></label>` : ''}
      ${fileField()}
      ${action === 'photo' ? '<small>Unggahan video belum tersedia dalam demo ini.</small>' : ''}
      <p class="error" role="alert"></p>
      <button class="primary">Kirim</button>
    </form>`);
  const form = dialog.querySelector('form');
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const error = form.querySelector('.error');
    const text = form.message.value.trim() + (form.feeling ? `\n${form.feeling.value}` : '');
    if (!form.message.value.trim() || text.length > 2000) {
      error.textContent = 'Tulis 1–2.000 karakter, termasuk perasaan atau aktivitas.';
      return;
    }
    const submit = form.querySelector('button');
    submit.disabled = true;
    try {
      const file = form.photo.files[0];
      const image = file ? await readImage(file) : '';
      if (!dialog.open || !form.isConnected) return;
      const created = Date.now();
      const post = { id: `p${created}`, created, author: 'agil', text, image };
      if (!commit({ ...state, posts: [post, ...state.posts] })) return;
      dialog.close();
      clearSearch();
      document.dispatchEvent(new Event('posts-changed'));
      feed.firstElementChild.scrollIntoView({ block: 'nearest' });
      notify('Postingan tersimpan di perangkat ini.');
    } catch (reason) {
      error.textContent = reason.message;
    } finally {
      submit.disabled = false;
    }
  });
}

async function copyLink(id) {
  const url = new URL(`index.html#post-${id}`, location.href);
  try {
    await navigator.clipboard.writeText(url.href);
    notify('Tautan postingan disalin.');
  } catch {
    modal('Salin tautan secara manual', `<p>Tautan gagal disalin otomatis. Pilih dan salin tautan berikut:</p>
      <input aria-label="Tautan postingan" readonly value="${escapeHTML(url.href)}">`);
    dialog.querySelector('input').select();
  }
}

function options(id) {
  const own = state.posts.some(post => post.id === id);
  modal('Opsi postingan', `<div class="stack">
    <button id="copy">${icon('link')} Salin tautan</button>
    ${own ? `<button id="delete">${icon('trash-2')} Hapus postingan</button>` : ''}
    <small>${own ? 'Postingan ini hanya tersedia di peramban ini.' : 'Contoh postingan · Demo SocialBook'}</small>
  </div>`);
  $('#copy').onclick = () => { dialog.close(); copyLink(id); };
  if (own) $('#delete').onclick = () => {
    modal('Hapus postingan?', `<div class="stack">
      <p>Postingan ini dan semua komentarnya akan dihapus permanen.</p>
      <p class="error" role="alert"></p>
      <button data-action="close" autofocus>Batal</button>
      <button class="primary" id="confirm-delete">Hapus</button>
    </div>`);
    $('#confirm-delete').onclick = () => deletePost(id);
  };
}

function deletePost(id) {
  const comments = { ...state.comments };
  delete comments[id];
  if (!commit({ posts: state.posts.filter(post => post.id !== id), likes: state.likes.filter(item => item !== id), comments })) return;
  dialog.close();
  renderFeed();
  document.dispatchEvent(new Event('posts-changed'));
  notify('Postingan dihapus.');
}

// Delegasi: tombol tetap bekerja untuk artikel hasil pencarian dan Load More.
feed.addEventListener('click', event => {
  const button = event.target.closest('[data-post]');
  if (!button) return;
  const post = button.closest('article');
  const id = post.dataset.id;
  switch (button.dataset.post) {
    case 'like': {
      const liked = state.likes.includes(id);
      const likes = liked ? state.likes.filter(item => item !== id) : [...state.likes, id];
      if (!commit({ ...state, likes })) return;
      button.setAttribute('aria-pressed', String(!liked));
      const count = post.querySelector('.likes');
      count.textContent = Number(count.textContent) + (liked ? -1 : 1);
      break;
    }
    case 'comment': {
      const box = post.querySelector('.comments');
      box.hidden = !box.hidden;
      post.querySelector('[aria-expanded]').setAttribute('aria-expanded', String(!box.hidden));
      if (!box.hidden) box.querySelector('input').focus();
      break;
    }
    case 'share': copyLink(id); break;
    case 'options': options(id); break;
  }
});

feed.addEventListener('submit', event => {
  event.preventDefault();
  const form = event.target;
  const text = form.comment.value.trim();
  if (!text) return notify('Tulis komentar terlebih dahulu.');
  const post = form.closest('article');
  const id = post.dataset.id;
  const comments = { ...state.comments, [id]: [...(state.comments[id] || []), text] };
  if (!commit({ ...state, comments })) return;
  form.insertAdjacentHTML('beforebegin', commentHTML('agil', text));
  form.reset();
  form.comment.focus();
  const total = post.querySelectorAll('.comment').length;
  post.querySelector('.stats button').textContent = `${total} komentar`;
});
