// /frontend/lib/api.js
import axios from 'axios';
import { recordApiMetric } from './performance';

const API = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000',
});

API.interceptors.request.use((config) => {
  config.metadata = { start: performance.now() };

  if (
    typeof window !== 'undefined' &&
    !config.headers.Authorization &&
    localStorage.getItem('token')
  ) {
    config.headers.Authorization = `Bearer ${localStorage.getItem('token')}`;
  }

  return config;
});

API.interceptors.response.use(
  (response) => {
    const duration = performance.now() - response.config.metadata.start;
    recordApiMetric(
      `${response.config.method.toUpperCase()} ${response.config.url}`,
      duration
    );
    return response;
  },
  (error) => {
    if (error.config?.metadata) {
      const duration = performance.now() - error.config.metadata.start;
      recordApiMetric(
        `${error.config.method.toUpperCase()} ${error.config.url}`,
        duration
      );
    }
    return Promise.reject(error);
  }
);

export function setAuthToken(token) {
  if (token) API.defaults.headers.common.Authorization = `Bearer ${token}`;
  else delete API.defaults.headers.common.Authorization;
}

export default API;
