import axios from 'axios';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || '/api/v1';

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

let getAccessTokenFn = () => null;
let onTokenRefreshedFn = () => {};
let onUnauthorizedFn = () => {};

export function configureApiAuth({ getAccessToken, onTokenRefreshed, onUnauthorized }) {
  getAccessTokenFn = getAccessToken;
  onTokenRefreshedFn = onTokenRefreshed;
  onUnauthorizedFn = onUnauthorized;
}

function getCookie(name) {
  const match = document.cookie.match(new RegExp(`(^| )${name}=([^;]+)`));
  return match ? decodeURIComponent(match[2]) : null;
}

api.interceptors.request.use((config) => {
  const token = getAccessTokenFn();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  const csrf = getCookie('formfit_csrf');
  if (csrf && ['post', 'put', 'patch', 'delete'].includes((config.method || '').toLowerCase())) {
    config.headers['X-CSRF-Token'] = csrf;
  }
  return config;
});

let refreshPromise = null;

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    if (
      error.response?.status === 401 &&
      original &&
      !original._retry &&
      original.url?.includes('/admin/') &&
      !original.url?.includes('/admin/auth/login') &&
      !original.url?.includes('/admin/auth/refresh')
    ) {
      original._retry = true;
      try {
        if (!refreshPromise) {
          refreshPromise = api.post('/admin/auth/refresh');
        }
        const res = await refreshPromise;
        refreshPromise = null;
        const newToken = res.data?.data?.access_token;
        if (newToken) {
          onTokenRefreshedFn(newToken, res.data?.data?.admin);
          original.headers.Authorization = `Bearer ${newToken}`;
          return api(original);
        }
      } catch (refreshError) {
        refreshPromise = null;
        onUnauthorizedFn();
        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  }
);

export const publicApi = {
  getHealth: () => api.get('/health'),
  getTools: (params) => api.get('/tools', { params }),
  getToolBySlug: (slug) => api.get(`/tools/${slug}`),
  getExamCategories: (params) => api.get('/exam-categories', { params }),
  getExams: (params) => api.get('/exams', { params }),
  getExamBySlug: (slug) => api.get(`/exams/${slug}`),
  getExamNotifications: (slug) => api.get(`/exams/${slug}/notifications`),
  getNotificationRequirements: (id) => api.get(`/notifications/${id}/requirements`),
  getPublicSettings: () => api.get('/settings/public'),
  getSeoBySlug: (slug) => api.get(`/seo/${encodeURIComponent(slug)}`),
  submitFeedback: (payload) => api.post('/feedback', payload),
  trackToolUsage: (payload) => api.post('/analytics/tool-usage', payload),
};

export const adminApi = {
  login: (payload) => api.post('/admin/auth/login', payload),
  refresh: () => api.post('/admin/auth/refresh'),
  logout: () => api.post('/admin/auth/logout'),
  me: () => api.get('/admin/auth/me'),
  getDashboard: () => api.get('/admin/dashboard'),
  getUsageAnalytics: (params) => api.get('/admin/analytics/usage', { params }),
  getAuditLogs: (params) => api.get('/admin/audit-logs', { params }),
  // Categories
  listCategories: (params) => api.get('/admin/exam-categories', { params }),
  createCategory: (data) => api.post('/admin/exam-categories', data),
  updateCategory: (id, data) => api.patch(`/admin/exam-categories/${id}`, data),
  deleteCategory: (id) => api.delete(`/admin/exam-categories/${id}`),
  // Exams
  listExams: (params) => api.get('/admin/exams', { params }),
  createExam: (data) => api.post('/admin/exams', data),
  updateExam: (id, data) => api.patch(`/admin/exams/${id}`, data),
  deleteExam: (id) => api.delete(`/admin/exams/${id}`),
  // Notifications
  listNotifications: (params) => api.get('/admin/notifications', { params }),
  createNotification: (data) => api.post('/admin/notifications', data),
  updateNotification: (id, data) => api.patch(`/admin/notifications/${id}`, data),
  deleteNotification: (id) => api.delete(`/admin/notifications/${id}`),
  // Requirements
  listRequirements: (params) => api.get('/admin/requirements', { params }),
  createRequirement: (data) => api.post('/admin/requirements', data),
  updateRequirement: (id, data) => api.patch(`/admin/requirements/${id}`, data),
  deleteRequirement: (id) => api.delete(`/admin/requirements/${id}`),
  // Tools
  listTools: (params) => api.get('/admin/tools', { params }),
  createTool: (data) => api.post('/admin/tools', data),
  updateTool: (id, data) => api.patch(`/admin/tools/${id}`, data),
  deleteTool: (id) => api.delete(`/admin/tools/${id}`),
  // Feedback
  listFeedback: (params) => api.get('/admin/feedback', { params }),
  updateFeedback: (id, data) => api.patch(`/admin/feedback/${id}`, data),
  deleteFeedback: (id) => api.delete(`/admin/feedback/${id}`),
  // SEO
  listSeo: (params) => api.get('/admin/seo', { params }),
  createSeo: (data) => api.post('/admin/seo', data),
  updateSeo: (id, data) => api.patch(`/admin/seo/${id}`, data),
  deleteSeo: (id) => api.delete(`/admin/seo/${id}`),
  // Ads
  listAds: (params) => api.get('/admin/ads', { params }),
  createAd: (data) => api.post('/admin/ads', data),
  updateAd: (id, data) => api.patch(`/admin/ads/${id}`, data),
  deleteAd: (id) => api.delete(`/admin/ads/${id}`),
  // Settings
  listSettings: () => api.get('/admin/settings'),
  upsertSetting: (key, value) => api.put(`/admin/settings/${encodeURIComponent(key)}`, { setting_value: value }),
};

export default api;
