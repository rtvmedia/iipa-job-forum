import axios from 'axios';

// The session token lives in an httpOnly cookie the server sets on login — no client JS
// ever sees it. withCredentials makes the browser send/accept it (needed for any case where
// the API isn't strictly same-origin; harmless when it is, as in this app's own dev/prod setup).
const api = axios.create({ baseURL: '/api', withCredentials: true });

api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default api;
