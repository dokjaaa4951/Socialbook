import { defaultProfile } from './data.js';

const prefix = 'socialbook:';
const text = (value, max) => typeof value === 'string' && value.trim().length > 0 && value.length <= max;
const record = value => value && typeof value === 'object' && !Array.isArray(value);

function validFeed(value) {
  return record(value) && Array.isArray(value.posts) && value.posts.every(post =>
    record(post) && /^p\d+$/.test(post.id) && post.author === 'agil' &&
    Number.isSafeInteger(post.created) && post.created > 0 && post.created < 8640000000000000 &&
    text(post.text, 2000) && Object.keys(post).every(key => ['id', 'created', 'author', 'text', 'image'].includes(key)) &&
    typeof post.image === 'string' && (!post.image || /^data:image\/(jpeg|png|webp);base64,[\w+/]+=*$/.test(post.image))
  ) && Array.isArray(value.likes) && value.likes.every(id => typeof id === 'string') &&
    record(value.comments) && Object.values(value.comments).every(list =>
      Array.isArray(list) && list.every(comment => text(comment, 500)));
}

const checks = {
  theme: value => ['light', 'dark'].includes(value),
  profile: value => record(value) && text(value.name, 60) && text(value.bio, 160) && text(value.program, 80),
  feed: validFeed
};

export function load(key) {
  const defaults = { theme: 'light', profile: defaultProfile, feed: { posts: [], likes: [], comments: {} } };
  try {
    const raw = localStorage.getItem(prefix + key);
    if (raw !== null) {
      const value = JSON.parse(raw);
      if (checks[key](value)) return value;
      console.warn(`Data SocialBook tidak valid: ${key}`);
    }
  } catch (error) {
    console.warn('Gagal membaca data lokal.', error);
  }
  return defaults[key];
}

// Pemanggil hanya mengganti state aktif setelah penyimpanan berhasil.
export function save(key, value) {
  try {
    localStorage.setItem(prefix + key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.warn('Gagal menyimpan data lokal.', error);
    return false;
  }
}
