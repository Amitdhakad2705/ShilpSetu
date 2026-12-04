// API Base Configuration and HTTP Client
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.DEV ? 'http://localhost:5000/api/v1' : '/api/v1');

class ApiClient {
  constructor(baseUrl) {
    this.baseUrl = baseUrl;
  }

  getHeaders() {
    const headers = {
      'Content-Type': 'application/json',
    };
    const token = localStorage.getItem('shilpsetu_token');
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseUrl}${endpoint}`;
    const headers = options.isFormData
      ? { ...(options.headers || {}) } // Let browser set Content-Type boundary for FormData
      : { ...this.getHeaders(), ...(options.headers || {}) };

    if (options.isFormData) {
      const token = localStorage.getItem('shilpsetu_token');
      if (token) headers['Authorization'] = `Bearer ${token}`;
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        const publicAuthPaths = [
          '/auth/login',
          '/auth/admin-login',
          '/auth/register',
          '/auth/google',
          '/auth/forgot-password',
          '/auth/reset-password',
        ];
        const isPublicAuth = publicAuthPaths.some((p) => endpoint.startsWith(p));

        if (response.status === 401 && !isPublicAuth && localStorage.getItem('shilpsetu_token')) {
          localStorage.removeItem('shilpsetu_token');
          localStorage.removeItem('shilpsetu_user');
          localStorage.removeItem('shilpsetu_artisan');
          if (typeof window !== 'undefined') {
            window.dispatchEvent(
              new CustomEvent('shilpsetu:auth-expired', {
                detail: { message: data?.message || 'Session expired. Please log in again.' },
              })
            );
          }
        }

        const error = new Error(data?.message || `Request failed with status ${response.status}`);
        error.status = response.status;
        error.data = data;
        throw error;
      }

      return data;
    } catch (err) {
      console.warn(`[API] Error on ${endpoint}:`, err.message);
      throw err;
    }
  }

  get(endpoint, params = {}) {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        query.append(key, value);
      }
    });
    const queryString = query.toString() ? `?${query.toString()}` : '';
    return this.request(`${endpoint}${queryString}`, { method: 'GET' });
  }

  post(endpoint, body = {}) {
    return this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  patch(endpoint, body = {}) {
    return this.request(endpoint, {
      method: 'PATCH',
      body: JSON.stringify(body),
    });
  }

  delete(endpoint) {
    return this.request(endpoint, { method: 'DELETE' });
  }

  upload(endpoint, formData) {
    return this.request(endpoint, {
      method: 'POST',
      body: formData,
      isFormData: true,
    });
  }
}

export const api = new ApiClient(API_BASE_URL);
export default api;
