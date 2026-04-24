import axios from 'axios';

const api = axios.create({
  baseURL: '/api', // proxied to http://localhost:5000/api via vite.config.js
});

// Request interceptor — runs before every single request
api.interceptors.request.use(
  (config) => {
    // Read the token fresh each time — user may have just logged in
    const token = localStorage.getItem('token');

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config; // must return config or the request never goes out
  },
  (error) => Promise.reject(error)
);

// Response interceptor — runs when a response comes back
api.interceptors.response.use(
  (response) => response, // if all good, just pass it through
  (error) => {
    // If backend says 401 (token expired or invalid) → force logout
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login'; // hard redirect to login page
    }
    return Promise.reject(error);
  }
);

export default api;