/**
 * FlowDesk API Service Layer
 * Fully configured for Laravel REST API & Laravel Sanctum
 */
const FDApi = (() => {
  const CONFIG = {
    baseUrl: 'http://127.0.0.1:8000/api',
    tokenKey: 'flowdesk_token',
    userKey: 'flowdesk_user',
  };

  function getToken() {
    return localStorage.getItem(CONFIG.tokenKey);
  }

  function setToken(token) {
    if (token) {
      localStorage.setItem(CONFIG.tokenKey, token);
    } else {
      localStorage.removeItem(CONFIG.tokenKey);
    }
  }

  function getStoredUser() {
    try {
      const user = localStorage.getItem(CONFIG.userKey);
      return user ? JSON.parse(user) : null;
    } catch {
      return null;
    }
  }

  function setStoredUser(user) {
    if (user) {
      localStorage.setItem(CONFIG.userKey, JSON.stringify(user));
    } else {
      localStorage.removeItem(CONFIG.userKey);
    }
  }

  async function request(endpoint, options = {}) {
    const url = `${CONFIG.baseUrl}${endpoint.startsWith('/') ? '' : '/'}${endpoint}`;
    const token = getToken();

    const headers = {
      'Accept': 'application/json',
      ...(options.headers || {}),
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    if (options.body && !(options.body instanceof FormData)) {
      headers['Content-Type'] = 'application/json';
      options.body = JSON.stringify(options.body);
    }

    try {
      const response = await fetch(url, { ...options, headers });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        if (response.status === 401) {
          setToken(null);
          setStoredUser(null);
          const currentPath = window.location.pathname;
          if (!currentPath.endsWith('login.html') && !currentPath.endsWith('register.html') && !currentPath.endsWith('index.html')) {
            const isSub = currentPath.includes('/admin/') || currentPath.includes('/leader/') || currentPath.includes('/member/') || currentPath.includes('/shared/');
            window.location.href = (isSub ? '../' : '') + 'login.html';
          }
        }
        const error = new Error(data.message || `Server error (${response.status})`);
        error.status = response.status;
        error.errors = data.errors || null;
        throw error;
      }

      return data;
    } catch (err) {
      if (err.name === 'TypeError' && err.message.includes('fetch')) {
        const backendError = new Error(
          `Cannot connect to Laravel API at ${CONFIG.baseUrl}. Please start your Laravel server with 'php artisan serve' and verify CORS settings.`
        );
        console.error(`[FDApi] Connection error at ${endpoint}:`, backendError);
        throw backendError;
      }
      console.error(`[FDApi] ${endpoint} failed:`, err);
      throw err;
    }
  }

  const http = {
    get: (endpoint, params) => {
      let query = '';
      if (params) {
        query = '?' + new URLSearchParams(params).toString();
      }
      return request(`${endpoint}${query}`, { method: 'GET' });
    },
    post: (endpoint, body) => request(endpoint, { method: 'POST', body }),
    put: (endpoint, body) => request(endpoint, { method: 'PUT', body }),
    patch: (endpoint, body) => request(endpoint, { method: 'PATCH', body }),
    delete: (endpoint) => request(endpoint, { method: 'DELETE' }),
  };

  return {
    config: CONFIG,
    setBaseUrl(url) {
      CONFIG.baseUrl = url;
    },
    getToken,
    setToken,
    getStoredUser,
    setStoredUser,
    isAuthenticated: () => !!getToken(),

    // Authentication Endpoints
    auth: {
      async login(email, password) {
        const res = await http.post('/login', { email, password });
        if (res.token) setToken(res.token);
        if (res.user) setStoredUser(res.user);
        return res;
      },
      async register(data) {
        const res = await http.post('/register', data);
        if (res.token) setToken(res.token);
        if (res.user) setStoredUser(res.user);
        return res;
      },
      async logout() {
        if (getToken()) {
          try {
            await http.post('/logout');
          } catch (e) {
            console.warn('Logout API failed:', e);
          }
        }
        setToken(null);
        setStoredUser(null);
      },
      async me() {
        const user = await http.get('/user');
        if (user) setStoredUser(user);
        return user;
      },
    },

    // Projects CRUD
    projects: {
      getAll: (params) => http.get('/projects', params),
      getById: (id) => http.get(`/projects/${id}`),
      create: (data) => http.post('/projects', data),
      update: (id, data) => http.put(`/projects/${id}`, data),
      delete: (id) => http.delete(`/projects/${id}`),
      approve: (id, feedback) => http.post(`/projects/${id}/approve`, { feedback }),
      reject: (id, feedback, reason) => http.post(`/projects/${id}/reject`, { feedback, reason }),
      requestRevision: (id, feedback) => http.post(`/projects/${id}/revision`, { feedback }),
    },

    // Tasks CRUD
    tasks: {
      getAll: (params) => http.get('/tasks', params),
      getById: (id) => http.get(`/tasks/${id}`),
      create: (data) => http.post('/tasks', data),
      update: (id, data) => http.put(`/tasks/${id}`, data),
      delete: (id) => http.delete(`/tasks/${id}`),
      updateStatus: (id, status) => http.patch(`/tasks/${id}/status`, { status }),
    },

    // Teams CRUD
    teams: {
      getAll: (params) => http.get('/teams', params),
      getById: (id) => http.get(`/teams/${id}`),
      create: (data) => http.post('/teams', data),
      update: (id, data) => http.put(`/teams/${id}`, data),
      delete: (id) => http.delete(`/teams/${id}`),
      addMember: (id, data) => http.post(`/teams/${id}/members`, data),
      removeMember: (teamId, userId) => http.delete(`/teams/${teamId}/members/${userId}`),
      transferMember: (teamId, data) => http.post(`/teams/${teamId}/transfer`, data),
    },

    // Users
    users: {
      getAll: (params) => http.get('/users', params),
      getById: (id) => http.get(`/users/${id}`),
      create: (data) => http.post('/users', data),
      update: (id, data) => http.put(`/users/${id}`, data),
      delete: (id) => http.delete(`/users/${id}`),
    },

    // Deliverables / Submissions
    deliverables: {
      getAll: (params) => http.get('/deliverables', params),
      create: (data) => http.post('/deliverables', data),
      update: (id, data) => http.put(`/deliverables/${id}`, data),
    },

    // Files (Supports multipart uploads)
    files: {
      getAll: (params) => http.get('/files', params),
      upload: (formData) => request('/files', { method: 'POST', body: formData }),
      delete: (id) => http.delete(`/files/${id}`),
    },

    // Notifications
    notifications: {
      getAll: () => http.get('/notifications'),
      markAsRead: (id) => http.patch(`/notifications/${id}/read`),
      markAllAsRead: () => http.post('/notifications/mark-all-read'),
      sendReminder: (data) => http.post('/notifications/remind', data),
    },

    // Messages
    messages: {
      getAll: (params) => http.get('/messages', params),
      send: (data) => http.post('/messages', data),
    },

    // Activity & Audit Logs
    activity: {
      getAll: (params) => http.get('/activities', params),
    },
    audit: {
      getAll: (params) => http.get('/audit-logs', params),
    },

    // Profile
    profile: {
      get: () => http.get('/profile'),
      update: (data) => http.put('/profile', data),
      updatePassword: (data) => http.put('/password', data),
      updatePreferences: (data) => http.put('/preferences', data),
      joinTeam: (inviteCode) => http.post('/teams/join', { invite_code: inviteCode }),
    },

    // Analytics
    analytics: {
      getAll: (params) => http.get('/analytics', params),
    },

    // Invitations
    invitations: {
      getAll: () => http.get('/invitations'),
      create: (data) => http.post('/invitations', data),
      resend: (id) => http.post(`/invitations/${id}/resend`),
      delete: (id) => http.delete(`/invitations/${id}`),
    },

    // Workspace (Code Editor)
    workspace: {
      getFiles: (params) => http.get('/workspace', params),
      save: (data) => http.post('/workspace', data),
      reset: () => http.delete('/workspace'),
    },

    // Project Topics (Catalog)
    topics: {
      getAll: () => http.get('/project-topics'),
      adopt: (id) => http.post(`/project-topics/${id}/adopt`),
    },

    // Support Tickets
    support: {
      getAll: () => http.get('/support-tickets'),
      create: (data) => http.post('/support-tickets', data),
    },

    // Public endpoints
    public: {
      overview: () => http.get('/public/overview'),
    },
  };
})();
