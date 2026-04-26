import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL;

export const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Before every request, add the token from localStorage if we have one
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('homesync_token');
  if (token) {
    config.headers.Authorization = `Token ${token}`;
  }
  return config;
});