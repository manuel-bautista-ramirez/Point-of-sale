import axios from 'axios';

const api = axios.create({ 
  baseURL: 'http://localhost:5000/api',
  withCredentials: true, // Habilitar cookies
});

// Handle 401 globally
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && window.location.pathname !== '/login') {
      localStorage.removeItem('pos_user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default api;
