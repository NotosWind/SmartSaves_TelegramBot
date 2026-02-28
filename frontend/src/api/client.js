import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
});

// Attach Telegram initData to every request for server-side verification
export function setInitData(initData) {
  api.defaults.headers.common['X-Telegram-Init-Data'] = initData;
}

export function getItems(params = {}) {
  return api.get('/items', { params }).then(r => r.data);
}

export function deleteItem(id) {
  return api.delete(`/items/${id}`).then(r => r.data);
}

export function updateItemTags(id, tags) {
  return api.patch(`/items/${id}/tags`, { tags }).then(r => r.data);
}

export function getTags() {
  return api.get('/tags').then(r => r.data);
}

export function getStats() {
  return api.get('/stats').then(r => r.data);
}
