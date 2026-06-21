const BASE_URL = 'http://localhost:8080/api';

const getHeaders = (isMultipart = false) => {
  const token = localStorage.getItem('medicare_token');
  const headers = {};
  if (!isMultipart) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

const handleResponse = async (res) => {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Something went wrong');
  }
  return data;
};

export const api = {
  // ── Auth ──
  async login(email, password, role) {
    const res = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, role }),
    });
    return handleResponse(res);
  },

  async register(payload) {
    const res = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return handleResponse(res);
  },

  async logout() {
    const res = await fetch(`${BASE_URL}/auth/logout`, {
      method: 'POST',
      headers: getHeaders(),
    });
    return handleResponse(res);
  },

  async forgotPassword(email) {
    const res = await fetch(`${BASE_URL}/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    return handleResponse(res);
  },

  async verifyOtp(email, otp) {
    const res = await fetch(`${BASE_URL}/auth/verify-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, otp }),
    });
    return handleResponse(res);
  },

  async resetPassword(email, otp, password) {
    const res = await fetch(`${BASE_URL}/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, otp, password }),
    });
    return handleResponse(res);
  },

  // ── Admin ──
  async getAdminStats() {
    const res = await fetch(`${BASE_URL}/admin/stats`, { headers: getHeaders() });
    return handleResponse(res);
  },

  async listUsers(role = '') {
    const url = role ? `${BASE_URL}/admin/users?role=${role}&limit=200` : `${BASE_URL}/admin/users?limit=200`;
    const res = await fetch(url, { headers: getHeaders() });
    return handleResponse(res);
  },

  async provisionUser(payload) {
    const res = await fetch(`${BASE_URL}/admin/users`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(payload),
    });
    return handleResponse(res);
  },

  async deleteUser(userId) {
    const res = await fetch(`${BASE_URL}/admin/users/${userId}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    return handleResponse(res);
  },

  async getAdminAppointments() {
    const res = await fetch(`${BASE_URL}/admin/appointments`, { headers: getHeaders() });
    return handleResponse(res);
  },

  // ── Doctor ──
  async getDoctorAppointments() {
    const res = await fetch(`${BASE_URL}/appointments/doctor`, { headers: getHeaders() });
    return handleResponse(res);
  },

  async updateAppointmentStatus(id, status) {
    const res = await fetch(`${BASE_URL}/appointments/${id}/status`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify({ status }),
    });
    return handleResponse(res);
  },

  async getNurses() {
    const res = await fetch(`${BASE_URL}/nurses`, { headers: getHeaders() });
    return handleResponse(res);
  },

  async addNurse(data) {
    const res = await fetch(`${BASE_URL}/nurses`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({
        name: data.name,
        email: data.email || `${data.name.replace(/\s+/g, '.').toLowerCase()}@medicarepro.in`,
        phone: data.phone || '',
        department: data.ward || data.department || 'General',
        shift: data.shift || 'Morning (7am-3pm)',
        status: data.status || 'On Duty',
      }),
    });
    return handleResponse(res);
  },

  async deleteNurse(id) {
    const res = await fetch(`${BASE_URL}/nurses/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    return handleResponse(res);
  },

  async updateNurse(id, data) {
    const res = await fetch(`${BASE_URL}/nurses/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify({
        name: data.name,
        email: data.email,
        phone: data.phone || '',
        department: data.ward || data.department,
        shift: data.shift,
        status: data.status,
      }),
    });
    return handleResponse(res);
  },

  async updateDoctorProfile(payload) {
    const res = await fetch(`${BASE_URL}/doctors/profile`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(payload),
    });
    return handleResponse(res);
  },

  // ── Patient ──
  async getPatientAppointments() {
    const res = await fetch(`${BASE_URL}/appointments/patient`, { headers: getHeaders() });
    return handleResponse(res);
  },

  async getPatientProfile() {
    const res = await fetch(`${BASE_URL}/patients/profile`, { headers: getHeaders() });
    return handleResponse(res);
  },

  async createAppointment(data) {
    const res = await fetch(`${BASE_URL}/appointments`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({
        doctor_id: parseInt(data.doctorId, 10),
        date: data.date,
        time: data.time,
        description: data.description || '',
      }),
    });
    return handleResponse(res);
  },

  async getAppointmentAvailability(doctorId, date) {
    const res = await fetch(`${BASE_URL}/appointments/availability?doctor_id=${encodeURIComponent(doctorId)}&date=${encodeURIComponent(date)}`, { headers: getHeaders() });
    return handleResponse(res);
  },

  async searchDoctors(query = '') {
    const res = await fetch(`${BASE_URL}/doctors/search?query=${encodeURIComponent(query)}`, { headers: getHeaders() });
    return handleResponse(res);
  },

  async getPatientDocuments() {
    const res = await fetch(`${BASE_URL}/documents`, { headers: getHeaders() });
    return handleResponse(res);
  },

  async uploadDocument(file) {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch(`${BASE_URL}/documents/upload`, {
      method: 'POST',
      headers: getHeaders(true),
      body: formData,
    });
    return handleResponse(res);
  },

  async deleteDocument(id) {
    const res = await fetch(`${BASE_URL}/documents/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    return handleResponse(res);
  },

  async addDoctorReview(doctorId, rating, comment, appointmentId) {
    const res = await fetch(`${BASE_URL}/doctors/${doctorId}/reviews`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ rating: parseFloat(rating), comment, appointment_id: appointmentId }),
    });
    return handleResponse(res);
  },

  async updatePatientProfile(payload) {
    const res = await fetch(`${BASE_URL}/patients/profile`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(payload),
    });
    return handleResponse(res);
  },

  async allocateNurse(patientId, nurseId) {
    const res = await fetch(`${BASE_URL}/patients/${patientId}/allocate-nurse`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify({ nurse_id: nurseId || null }),
    });
    return handleResponse(res);
  },

  async getNotifications() {
    const res = await fetch(`${BASE_URL}/notifications`, { headers: getHeaders() });
    return handleResponse(res);
  },

  async markNotificationRead(id) {
    const res = await fetch(`${BASE_URL}/notifications/${id}/read`, {
      method: 'PATCH',
      headers: getHeaders(),
    });
    return handleResponse(res);
  },
};
