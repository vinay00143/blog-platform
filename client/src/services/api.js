const API_URL = 'http://localhost:5005/api';


// Simple raw fetch helper that automatically appends auth token and handles responses
const apiRequest = async (endpoint, options = {}) => {
  const token = localStorage.getItem('token');
  
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` }),
    ...options.headers,
  };

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const resJson = await response.json();

  if (!response.ok) {
    throw new Error(resJson.message || 'Something went wrong');
  }

  return resJson;
};

// API Services object
const api = {
  // Auth
  auth: {
    register: (data) => apiRequest('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
    login: (data) => apiRequest('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
    logout: () => apiRequest('/auth/logout', { method: 'POST' }),
    me: () => apiRequest('/auth/me'),
  },

  // Users
  users: {
    getProfile: (id) => apiRequest(`/users/${id}`),
    updateProfile: (id, data) => apiRequest(`/users/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    getPosts: (id) => apiRequest(`/users/${id}/posts`),
  },

  // Posts
  posts: {
    getAll: (params = {}) => {
      const query = new URLSearchParams();
      Object.entries(params).forEach(([key, val]) => {
        if (val !== undefined && val !== null && val !== '') {
          query.append(key, val);
        }
      });
      return apiRequest(`/posts?${query.toString()}`);
    },
    getBySlug: (slug) => apiRequest(`/posts/${slug}`),
    create: (data) => apiRequest('/posts', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => apiRequest(`/posts/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id) => apiRequest(`/posts/${id}`, { method: 'DELETE' }),
    publish: (id) => apiRequest(`/posts/${id}/publish`, { method: 'POST' }),
    view: (id) => apiRequest(`/posts/${id}/view`, { method: 'POST' }),
    like: (id) => apiRequest(`/posts/${id}/like`, { method: 'POST' }),
    unlike: (id) => apiRequest(`/posts/${id}/like`, { method: 'DELETE' }),
    getLikes: (id) => apiRequest(`/posts/${id}/likes`),
  },

  // Comments
  comments: {
    getByPost: (postId) => apiRequest(`/posts/${postId}/comments`),
    create: (postId, data) => apiRequest(`/posts/${postId}/comments`, { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => apiRequest(`/comments/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id) => apiRequest(`/comments/${id}`, { method: 'DELETE' }),
  },

  // Admin
  admin: {
    getStats: () => apiRequest('/admin/stats'),
    getUsers: (params = {}) => {
      const query = new URLSearchParams(params);
      return apiRequest(`/admin/users?${query.toString()}`);
    },
    deleteUser: (id) => apiRequest(`/admin/users/${id}`, { method: 'DELETE' }),
    getPosts: (params = {}) => {
      const query = new URLSearchParams(params);
      return apiRequest(`/admin/posts?${query.toString()}`);
    },
    deletePost: (id) => apiRequest(`/admin/posts/${id}`, { method: 'DELETE' }),
    getComments: (params = {}) => {
      const query = new URLSearchParams(params);
      return apiRequest(`/admin/comments?${query.toString()}`);
    },
    deleteComment: (id) => apiRequest(`/admin/comments/${id}`, { method: 'DELETE' }),
  },
};

export default api;
