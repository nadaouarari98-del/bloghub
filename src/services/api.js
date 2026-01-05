import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Clear auth data on 401
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ===== Auth Services =====
export const authService = {
  login: async (credentials) => {
    const response = await api.post('/login', credentials);
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
    }
    return response.data;
  },

  register: async (userData) => {
    const response = await api.post('/register', userData);
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
    }
    return response.data;
  },

  logout: async () => {
    try {
      await api.post('/logout');
    } finally {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
  },

  getCurrentUser: () => {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  },

  isAuthenticated: () => {
    return !!localStorage.getItem('token');
  },

  isAdmin: () => {
    const user = authService.getCurrentUser();
    return user?.is_admin || false;
  },
};

// ===== Post Services =====
export const postService = {
  getAll: async (params = {}) => {
    const response = await api.get('/posts', { params });
    return response.data;
  },

  getBySlug: async (slug) => {
    const response = await api.get(`/posts/${slug}`);
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/posts/edit/${id}`);
    return response.data;
  },

  create: async (postData) => {
    // Prepare data
    const data = {
      title: postData.title,
      content: postData.content,
      excerpt: postData.excerpt || '',
      category_id: postData.category_id || null,
      is_published: postData.is_published ? 1 : 0,
      tags: Array.isArray(postData.tags) ? postData.tags : [],
    };

    // Handle featured_image
    if (postData.featured_image) {
      if (typeof postData.featured_image === 'string') {
        // It's a URL
        data.featured_image = postData.featured_image;
      } else {
        // It's a file - use FormData
        const formData = new FormData();
        Object.keys(data).forEach((key) => {
          if (key === 'tags') {
            data[key].forEach((tag, index) => {
              formData.append(`tags[${index}]`, tag);
            });
          } else {
            formData.append(key, data[key]);
          }
        });
        formData.append('featured_image', postData.featured_image);

        // Don't set Content-Type - let axios set it with boundary
        const response = await api.post('/posts', formData);
        return response.data;
      }
    }

    // Send as JSON if no file upload
    const response = await api.post('/posts', data);
    return response.data;
  },

  update: async (id, postData) => {
    // Prepare data similar to create
    const data = {
      title: postData.title,
      content: postData.content,
      excerpt: postData.excerpt || '',
      category_id: postData.category_id || null,
      is_published: postData.is_published ? 1 : 0,
      tags: Array.isArray(postData.tags) ? postData.tags : [],
    };

    // Handle featured_image
    if (postData.featured_image) {
      if (typeof postData.featured_image === 'string') {
        // It's a URL
        data.featured_image = postData.featured_image;
      } else {
        // It's a file - use FormData
        const formData = new FormData();
        Object.keys(data).forEach((key) => {
          if (key === 'tags') {
            data[key].forEach((tag, index) => {
              formData.append(`tags[${index}]`, tag);
            });
          } else {
            formData.append(key, data[key]);
          }
        });
        formData.append('featured_image', postData.featured_image);
        formData.append('_method', 'PUT');

        const response = await api.post(`/posts/${id}`, formData);
        return response.data;
      }
    }

    // Send as JSON with PUT method
    const response = await api.put(`/posts/${id}`, data);
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/posts/${id}`);
    return response.data;
  },

  getAdminPosts: async (params = {}) => {
    const response = await api.get('/admin/posts', { params });
    return response.data;
  },
};

// ===== Comment Services =====
export const commentService = {
  getByPost: async (postId) => {
    const response = await api.get(`/posts/${postId}/comments`);
    return response.data;
  },

  create: async (postId, commentData) => {
    const response = await api.post(`/posts/${postId}/comments`, commentData);
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/comments/${id}`);
    return response.data;
  },
};

// ===== Category Services =====
export const categoryService = {
  getAll: async () => {
    const response = await api.get('/categories');
    return response.data;
  },

  create: async (categoryData) => {
    const response = await api.post('/categories', categoryData);
    return response.data;
  },

  update: async (id, categoryData) => {
    const response = await api.put(`/categories/${id}`, categoryData);
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/categories/${id}`);
    return response.data;
  },
};

export default api;