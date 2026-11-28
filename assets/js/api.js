/**
 * FlowDesk API Service Layer
 * Designed for Laravel REST API / Sanctum Integration
 */
const FDApi = (() => {
  // Configuration
  const CONFIG = {
    // Change this to your Laravel API base URL (e.g. 'http://127.0.0.1:8000/api')
    baseUrl: 'http://127.0.0.1:8000/api',
    // Toggle between mock local data (state.js) and real Laravel backend
    useBackend: false,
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

  // Base HTTP Request Wrapper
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

    // Default to JSON body if payload provided and not FormData
    if (options.body && !(options.body instanceof FormData)) {
      headers['Content-Type'] = 'application/json';
      options.body = JSON.stringify(options.body);
    }

    try {
      const response = await fetch(url, { ...options, headers });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        if (response.status === 401) {
          // Token expired or invalid
          setToken(null);
          setStoredUser(null);
          if (!window.location.pathname.endsWith('login.html') && !window.location.pathname.endsWith('register.html')) {
            window.location.href = '/login.html';
          }
        }
        const error = new Error(data.message || `Request failed with status ${response.status}`);
        error.status = response.status;
        error.errors = data.errors || null;
        throw error;
      }

      return data;
    } catch (err) {
      console.error(`[FDApi Error] ${endpoint}:`, err);
      throw err;
    }
  }

  // HTTP Helper methods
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

  // Service Endpoints
  return {
    config: CONFIG,
    setUseBackend(val) {
      CONFIG.useBackend = !!val;
    },
    isUsingBackend: () => CONFIG.useBackend,
    getToken,
    setToken,
    getStoredUser,
    setStoredUser,

    // Authentication Endpoints (Laravel Sanctum)
    auth: {
      async login(email, password) {
        if (!CONFIG.useBackend) {
          // Fallback demo mock
          return {
            token: 'demo-token-' + Date.now(),
            user: FDState.getCurrentUser(),
          };
        }
        const res = await http.post('/login', { email, password });
        if (res.token) setToken(res.token);
        if (res.user) setStoredUser(res.user);
        return res;
      },
      async register(data) {
        if (!CONFIG.useBackend) {
          return { success: true };
        }
        const res = await http.post('/register', data);
        if (res.token) setToken(res.token);
        if (res.user) setStoredUser(res.user);
        return res;
      },
      async logout() {
        if (CONFIG.useBackend && getToken()) {
          try {
            await http.post('/logout');
          } catch (e) {
            console.warn('Logout API call failed:', e);
          }
        }
        setToken(null);
        setStoredUser(null);
      },
      async me() {
        if (!CONFIG.useBackend) return FDState.getCurrentUser();
        return http.get('/user');
      },
    },

    // Projects API
    projects: {
      getAll: (params) => CONFIG.useBackend ? http.get('/projects', params) : Promise.resolve(FDState.getProjects()),
      getById: (id) => CONFIG.useBackend ? http.get(`/projects/${id}`) : Promise.resolve(FDState.getProject(id)),
      create: (data) => CONFIG.useBackend ? http.post('/projects', data) : Promise.resolve(FDState.addProject(data)),
      update: (id, data) => CONFIG.useBackend ? http.put(`/projects/${id}`, data) : Promise.resolve(FDState.updateProject(id, data)),
      delete: (id) => CONFIG.useBackend ? http.delete(`/projects/${id}`) : Promise.resolve(true),
    },

    // Tasks API
    tasks: {
      getAll: (params) => CONFIG.useBackend ? http.get('/tasks', params) : Promise.resolve(FDState.getTasks ? FDState.getTasks() : []),
      getById: (id) => CONFIG.useBackend ? http.get(`/tasks/${id}`) : Promise.resolve(null),
      create: (data) => CONFIG.useBackend ? http.post('/tasks', data) : Promise.resolve(null),
      update: (id, data) => CONFIG.useBackend ? http.put(`/tasks/${id}`, data) : Promise.resolve(null),
      delete: (id) => CONFIG.useBackend ? http.delete(`/tasks/${id}`) : Promise.resolve(true),
    },

    // Users & Teams
    users: {
      getAll: () => CONFIG.useBackend ? http.get('/users') : Promise.resolve(FDState.getUsers ? FDState.getUsers() : []),
    },
    teams: {
      getAll: () => CONFIG.useBackend ? http.get('/teams') : Promise.resolve(FDState.getTeams ? FDState.getTeams() : []),
    },
  };
})();
