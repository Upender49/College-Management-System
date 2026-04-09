import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3000/api',
  headers: {
    'Content-Type': 'application/json',
    Authorization: 'Bearer mock-portal-admin-token',
  },
});


// ─── COLLEGE APIS ──────────────────────────────────────────────────────────────
export const getColleges = (status) =>
  api.get('/colleges', { params: { status } });

export const getCollegeById = (id) => api.get(`/colleges/${id}`);

export const updateCollegeStatus = (id, status, reason) =>
  api.patch(`/colleges/${id}/status`, { status, reason });

export const createCollegeAdmin = (id, contactPersonIndex) =>
  api.post(`/colleges/${id}/create-admin`, { contactPersonIndex });

// ─── PORTAL ADMIN APIS ────────────────────────────────────────────────────────
export const getAdminProfile = () => api.get('/portal-admin/profile');
export const getAdminLogs = () => api.get('/portal-admin/logs');

// ─── HELP QUERIES ─────────────────────────────────────────────────────────────
export const getHelpQueries = () => api.get('/help');


export default api;

