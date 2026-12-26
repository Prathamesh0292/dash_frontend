import axios from 'axios';
import { DEFAULT_API_BASE_URL } from '../utils/constants';

export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || DEFAULT_API_BASE_URL
).replace(/\/+$/, '');

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 12000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

export function extractErrorMessage(error) {
  if (!error) return 'An unexpected error occurred.';

  if (axios.isAxiosError(error)) {
    if (error.response) {
      const data = error.response.data;
      if (typeof data === 'string' && data.trim()) return data;
      if (data?.validationErrors && typeof data.validationErrors === 'object') {
        const messages = Object.entries(data.validationErrors)
          .map(([field, msg]) => `${field}: ${msg}`)
          .filter(Boolean);
        if (messages.length > 0) return messages.join(', ');
      }
      if (data?.message) return data.message;
      if (data?.error) return data.error;
      if (Array.isArray(data?.errors) && data.errors.length > 0) {
        return data.errors.map((e) => e.defaultMessage || e.message || e).join(', ');
      }
      return `Request failed with status ${error.response.status}.`;
    }

    if (error.code === 'ECONNABORTED') {
      return `Request timed out while reaching ${API_BASE_URL}.`;
    }

    return `Unable to reach the backend API at ${API_BASE_URL}. Ensure the Spring Boot server is running and CORS is enabled.`;
  }

  return error.message || 'An unexpected error occurred.';
}

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const enhanced = error;
    enhanced.userMessage = extractErrorMessage(error);
    return Promise.reject(enhanced);
  }
);

export default apiClient;
