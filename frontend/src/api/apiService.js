import axiosInstance from './axiosConfig';

// Auth API calls
export const authAPI = {
  register: (data) => axiosInstance.post('/auth/register', data),
  login: (data) => axiosInstance.post('/auth/login', data),
  logout: () => axiosInstance.post('/auth/logout'),
  getCurrentUser: () => axiosInstance.get('/auth/me')
};

// Profile API calls
export const profileAPI = {
  getProfile: (id) => axiosInstance.get(`/profile${id ? `/${id}` : ''}`),
  updateProfile: (data) => axiosInstance.put('/profile', data),
  getAllUsers: (params) => axiosInstance.get('/profile/search/all', { params }),
  deactivateAccount: () => axiosInstance.delete('/profile/deactivate')
};

// Alumni API calls
export const alumniAPI = {
  getAlumni: (params) => axiosInstance.get('/alumni', { params }),
  getAlumniDetail: (id) => axiosInstance.get(`/alumni/${id}`),
  getAlumniProfile: (userId) => axiosInstance.get(`/alumni/profile/${userId}`),
  updateAlumni: (id, data) => axiosInstance.put(`/alumni/${id}`, data),
  getAlumniStats: () => axiosInstance.get('/alumni/stats/all'),
  approveMentor: (id) => axiosInstance.put(`/alumni/${id}/approve`)
};

// Mentorship API calls
export const mentorshipAPI = {
  sendRequest: (data) => axiosInstance.post('/mentorship/request', data),
  getRequests: (params) => axiosInstance.get('/mentorship/requests', { params }),
  getStudentRequests: () => axiosInstance.get('/mentorship/my-requests'),
  getRequestDetail: (id) => axiosInstance.get(`/mentorship/${id}`),
  acceptRequest: (id) => axiosInstance.put(`/mentorship/${id}/accept`),
  rejectRequest: (id, data) => axiosInstance.put(`/mentorship/${id}/reject`, data)
};

// Session API calls
export const sessionAPI = {
  scheduleSession: (data) => axiosInstance.post('/session/schedule', data),
  getSessions: (params) => axiosInstance.get('/session', { params }),
  getSessionDetail: (id) => axiosInstance.get(`/session/${id}`),
  updateSessionStatus: (id, data) => axiosInstance.put(`/session/${id}`, data),
  cancelSession: (id) => axiosInstance.delete(`/session/${id}`)
};

// Resource API calls
export const resourceAPI = {
  uploadResource: (data) => {
    const formData = new FormData();
    formData.append('file', data.file);
    formData.append('session_id', data.session_id);
    if (data.description) formData.append('description', data.description);
    return axiosInstance.post('/resource/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
  getResources: (sessionId) => axiosInstance.get(`/resource/session/${sessionId}`),
  downloadResource: (id) => axiosInstance.get(`/resource/download/${id}`),
  deleteResource: (id) => axiosInstance.delete(`/resource/${id}`)
};

// Feedback API calls
export const feedbackAPI = {
  submitFeedback: (data) => axiosInstance.post('/feedback', data),
  getUserFeedback: (id) => axiosInstance.get(`/feedback/${id}`),
  getUserGivenFeedback: () => axiosInstance.get('/feedback/my/given'),
  getSessionFeedback: (sessionId) => axiosInstance.get(`/feedback/session/${sessionId}`)
};

// Admin API calls
export const adminAPI = {
  getAnalytics: (params) => axiosInstance.get('/admin/analytics', { params }),
  getUserStats: () => axiosInstance.get('/admin/users/stats'),
  getTopAlumni: (params) => axiosInstance.get('/admin/alumni/top', { params }),
  getHealthReport: () => axiosInstance.get('/admin/health'),
  getMentorshipReport: (params) => axiosInstance.get('/admin/mentorship/report', { params })
};

// Message API calls
export const messageAPI = {
  sendMessage: (data) => axiosInstance.post('/messages', data),
  getConversations: () => axiosInstance.get('/messages/conversations'),
  getConversation: (userId) => axiosInstance.get(`/messages/${userId}`),
  markAsRead: (senderId) => axiosInstance.put(`/messages/${senderId}/read`),
  deleteMessage: (id) => axiosInstance.delete(`/messages/${id}`)
};

