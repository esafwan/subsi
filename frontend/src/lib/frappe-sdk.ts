import { FrappeAuth, FrappeDB, FrappeCall, FrappeFileUpload } from 'frappe-js-sdk';
import axios, { InternalAxiosRequestConfig } from 'axios';

const frappeUrl = import.meta.env.VITE_FRAPPE_URL || window.location.origin;

// Create axios instance with proper CSRF handling
const axiosInstance = axios.create({
  baseURL: frappeUrl,
  headers: {
    'Accept': 'application/json',
    'Content-Type': 'application/json; charset=utf-8',
  },
  withCredentials: true,
});

// Add CSRF token to all requests
axiosInstance.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const csrfToken = (window as any).csrf_token;
    if (csrfToken && csrfToken !== '{{ csrf_token }}') {
      config.headers['X-Frappe-CSRF-Token'] = csrfToken;
    }
    // Log for debugging
    console.log('[Frappe SDK] Request:', config.url, 'CSRF:', csrfToken ? 'present' : 'missing');
    return config;
  },
  (error) => Promise.reject(error)
);

// Add response interceptor for debugging
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('[Frappe SDK] Error:', error.response?.status, error.response?.data);
    return Promise.reject(error);
  }
);

// Create custom FrappeApp-like object with our axios instance
class CustomFrappeApp {
  url: string;
  axios = axiosInstance;
  name: string;
  useToken = false;

  constructor(url: string, name?: string) {
    this.url = url;
    this.name = name ?? 'FrappeApp';
  }

  auth() {
    return new FrappeAuth(this.url, this.axios, false);
  }

  db() {
    return new FrappeDB(this.url, this.axios, false);
  }

  call() {
    return new FrappeCall(this.url, this.axios, false);
  }

  file() {
    return new FrappeFileUpload(this.url, this.axios, false);
  }
}

const frappe = new CustomFrappeApp(frappeUrl);

export { frappe };
export const auth = frappe.auth();
export const db = frappe.db();
export const call = frappe.call();
export const file = frappe.file();

// Re-export for convenience
export default frappe;
