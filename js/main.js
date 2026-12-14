import { friends, events, groups } from './data.js';
import { load, save } from './storage.js';
import { $, icon, avatar, escapeHTML, modal, dialog, notify, storageError } from './ui.js';
import { profile, initFeed, compose, fileField, readImage } from './feed.js';
import { initProfile } from './profile.js';

const home = Boolean($('.home-layout'));
document.documentElement.dataset.theme = load('theme');

function header() {
  $('.navbar').innerHTML = `<div class="page bar">
    <button class="mobile-nav icon-btn" aria-label="Buka navigasi" data-action="menu">${icon('menu')}</button>
    <a class="brand" href="index.html"><span>S</span>ocialBook</a>
    <nav aria-label="Utama">
      <a ${home ? 'aria-current="page"' : ''} href="index.html" aria-label="Beranda">${icon('house')}</a>
      <button data-action="watch" aria-label="Video">${icon('tv-minimal-play')}</button>
      <button data-action="market" aria-label="Jual beli">${icon('store')}</button>
      <button data-action="groups" aria-label="Grup">${icon('users-round')}</button>
    </nav>
    <div class="search" role="search">
      ${icon('search')}
      <input type="search" id="search" autocomplete="off" aria-label="Cari postingan" placeholder="Cari di SocialBook">
      <button id="reset" hidden aria-label="Hapus pencarian">${icon('x')}</button>
    </div>
    <button class="bell" aria-label="Notifikasi" data-action="notifications">${icon('bell')}<span>3</span></button>
    <button class="account" aria-label="Pengaturan akun" aria-controls="account-menu" aria-expanded="false">
      ${avatar('agil', true)}${icon('chevron-down')}
    </button>
    <div class="dropdown card" id="account-menu" hidden>
      <a href="profile.html">${avatar('agil')}<span><strong data-name>${escapeHTML(profile.name)}</strong><small>Lihat profil Anda</small></span></a>
      <button data-action="theme" role="switch" aria-checked="${document.documentElement.dataset.theme === 'dark'}">
        ${icon('moon')} Mode gelap <span class="switch"></span>
      </button>
      <button data-action="about">${icon('info')} Tentang SocialBook</button>
    </div>
  </div>`;
  const account = $('.account');
  const menu = $('#account-menu');
  function toggle(open) {
    menu.hidden = !open;
    account.setAttribute('aria-expanded', String(open));
  }
  account.addEventListener('click', () => toggle(menu.hidden));
  account.addEventListener('keydown', event => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      toggle(true);
      menu.querySelector('a').focus();
    }
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !menu.hidden) {
      toggle(false);
      account.focus();
    }
  });
  for (const type of ['click', 'focusin']) {
    document.addEventListener(type, event => {
      if (!event.target.closest('.account, .dropdown')) toggle(false);
    });
  }
}

const navigation = `
  <a href="profile.html">${avatar('agil')}<strong data-name>${escapeHTML(profile.name)}</strong></a>
  <a href="index.html" ${home ? 'aria-current="page"' : ''}>${icon('house')} Beranda</a>
  <a href="profile.html#friends">${icon('users')} Teman</a>
  <button data-action="groups">${icon('users-round')} Grup</button>
  <button data-action="market">${icon('store')} Jual beli</button>
  <button data-action="watch">${icon('tv-minimal-play')} Video</button>`;
const extras = `<button data-action="events">${icon('calendar-days')} Acara</button>
  <a href="profile.html#photos">${icon('images')} Foto</a>
  <button data-action="chat-list">${icon('message-circle')} Obrolan</button>`;

const groupButtons = groups.map(([image, name], index) => `
  <button data-action="group" data-index="${index}">
    <img src="assets/images/${image}.webp" alt="">${name}
  </button>`).join('');

function eventCards() {
  return events.map(({ day, month, title, place }, index) => `
    <div class="event">
      <div class="date"><strong>${day}</strong><span>${month}</span></div>
      <div><h3>${title}</h3><small>${icon('map-pin')} ${place}</small>
        <button class="link" data-action="event" data-index="${index}">Lihat detail</button>
      </div>
    </div>`).join('');
}

export function contacts(query = '') {
  return friends.map(({ name, id }, index) => name.toLowerCase().includes(query)
    ? `<button data-action="chat" data-index="${index}">${avatar(id, true)}${name}</button>` : ''
  ).join('') || '<p>Kontak tidak ditemukan.</p>';
}

function initHome() {
  $('#side-nav').innerHTML = `${navigation}<div hidden>${extras}</div>
    <button data-action="more" aria-expanded="false"><span>${icon('chevron-down')}</span><b>Lihat lainnya</b></button>`;
  $('#groups').innerHTML = groupButtons;
  $('#events').innerHTML = eventCards();
  $('#contacts').innerHTML = contacts();
  $('#contact-search').addEventListener('input', event => {
    $('#contacts').innerHTML = contacts(event.target.value.trim().toLowerCase());
  });
  $('.stories').innerHTML = `
    <button class="story create" data-action="create-story">
      <img src="assets/images/agil.webp" alt=""><span>${icon('plus')}</span><b>Buat cerita</b>
    </button>` + friends.map(({ name, id, story }, index) => `
      <button class="story" data-action="story" data-index="${index}">
        <img src="assets/images/${story}" alt="">
        ${avatar(id)}<b>${name.split(' ')[0]}</b>
      </button>`).join('');
}

function createStory() {
  modal('Buat cerita · Demo', `<form class="stack" novalidate>
    <p>Pilih foto untuk melihat pratinjau. Cerita tidak akan disimpan atau diterbitkan.</p>
    ${fileField(true)}<p class="error" role="alert"></p>
    <button class="primary">Lihat pratinjau</button>
  </form>`);
  const form = dialog.querySelector('form');
  form.addEventListener('submit', async event => {
    event.preventDefault();
    try {
      const image = await readImage(form.photo.files[0]);
      if (dialog.open && form.isConnected) modal('Pratinjau cerita', `<img class="preview" src="${image}" alt="Pratinjau cerita Anda">`);
    } catch (error) {
      form.querySelector('.error').textContent = error.message;
    }
  });
}

function notifications() {
  $('.bell span').hidden = true;
  const activity = ['menyukai postingan Mobile Legends Anda.', 'mengomentari postingan Anda.', 'mengundang Anda ke lokakarya.'];
  modal('Notifikasi · Demo', activity.map((text, index) => `
    <p class="notice">${avatar(friends[index].id)}<span><strong>${friends[index].name}</strong> ${text}</span></p>`).join(''));
}

const actions = {
  menu: () => modal('Navigasi', `<nav class="menu-list">${navigation}${extras}</nav>`),
  about: () => modal('Tentang SocialBook', '<p>SocialBook adalah proyek pembelajaran pengembangan web. Semua profil dan interaksi disimulasikan di peramban ini.</p>'),
  theme(button) {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    if (!save('theme', next)) return notify(storageError);
    document.documentElement.dataset.theme = next;
    button.setAttribute('aria-checked', String(next === 'dark'));
  },
  notifications,
  more(button) {
    const extra = button.previousElementSibling;
    extra.hidden = !extra.hidden;
    button.setAttribute('aria-expanded', String(!extra.hidden));
    button.querySelector('b').textContent = extra.hidden ? 'Lihat lainnya' : 'Sembunyikan';
  },
  watch: () => modal('Video · Demo', '<p>Pemutaran video dan siaran langsung belum tersedia dalam demo ini.</p>'),
  market: () => modal('Jual beli · Demo', `<button class="product" data-action="ad">
    <img src="assets/images/headphones.webp" alt="">Suara Jernih · Headphone nirkabel ${icon('chevron-right')}</button>`),
  ad: () => modal('Suara Jernih · Demo', '<img class="preview" src="assets/images/headphones.webp" alt="Headphone nirkabel"><p>Ini contoh iklan. Produk tidak dapat dibeli.</p>'),
  groups: () => modal('Grup · Demo', `<div class="menu-list">${groupButtons}</div>`),
  group: (_, index) => modal(`${groups[index][1]} · Demo`, `<img class="preview" src="assets/images/${groups[index][0]}.webp" alt=""><p>Ini pratinjau komunitas. Diskusi grup belum tersedia.</p>`),
  events: () => modal('Acara', eventCards()),
  event(_, index) {
    const { title, day, month, place } = events[index];
    modal(title, `<p>Tanggal: ${day} ${month}</p><p>Lokasi: ${place}</p>`);
  },
  contacts(button) {
    const input = $('#contact-search');
    input.hidden = !input.hidden;
    button.setAttribute('aria-expanded', String(!input.hidden));
    if (!input.hidden) input.focus();
    else { input.value = ''; $('#contacts').innerHTML = contacts(); }
  },
  'chat-list': () => modal('Obrolan · Demo', `<div class="menu-list">${contacts()}</div>`),
  chat(_, index) {
    const friend = friends[index];
    modal(`${friend.name} · Demo`, `<p class="notice">${avatar(friend.id, true)}${friend.message}</p><small>Obrolan ini hanya bisa dibaca.</small>`);
  },
  story(_, index) {
    const { name, story } = friends[index];
    modal(name, `<img class="preview story-preview" src="assets/images/${story}" alt="Cerita dari ${name}">`);
  },
  'create-story': createStory,
  compose: () => compose('text'),
  photo: () => compose('photo'),
  feeling: () => compose('feeling'),
  live: () => modal('Siaran langsung · Demo', '<p>Siaran langsung memerlukan server dan belum tersedia dalam demo ini.</p>')
};

document.addEventListener('click', event => {
  const button = event.target.closest('[data-action]');
  if (button) actions[button.dataset.action]?.(button, Number(button.dataset.index));
  if (event.target.closest('dialog a')) dialog.close();
});

header();
initFeed();
if (home) initHome();
else initProfile(contacts);
