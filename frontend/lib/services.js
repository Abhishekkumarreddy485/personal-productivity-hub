import API from './api';

export const authService = {
  login: (email, password) =>
    API.post('/api/auth/login', { email, password }).then(({ data }) => data),
};

export const booksService = {
  list: ({ q, favorite, status, page = 1, limit = 20 } = {}) =>
    API.get('/api/books', {
      params: { q, favorite: favorite || undefined, status: status || undefined, page, limit },
    }).then(({ data }) => data),
  get: (id) => API.get(`/api/books/${id}`).then(({ data }) => data),
  create: (book) => API.post('/api/books', book).then(({ data }) => data),
  update: (id, book) =>
    API.put(`/api/books/${id}`, book).then(({ data }) => data),
  delete: (id) => API.delete(`/api/books/${id}`).then(({ data }) => data),
};

export const quotesService = {
  list: (bookId, { page = 1, limit = 20 } = {}) =>
    API.get(`/api/books/${bookId}/quotes`, {
      params: { page, limit },
    }).then(({ data }) => data),
  create: (bookId, formData) =>
    API.post(`/api/books/${bookId}/quotes`, formData).then(({ data }) => data),
  update: (id, payload) =>
    API.put(`/api/quotes/${id}`, payload).then(({ data }) => data),
  delete: (id) => API.delete(`/api/quotes/${id}`).then(({ data }) => data),
  export: (bookId, format) =>
    API.get(`/api/books/${bookId}/export`, {
      params: { format },
      responseType: 'blob',
    }).then(({ data, headers }) => ({
      data,
      contentType: headers['content-type'],
    })),
};

export const interviewService = {
  list: ({ search, page = 1, limit = 10 } = {}) =>
    API.get('/api/interview-questions', {
      params: { search, page, limit },
    }).then(({ data }) => data),
  get: (id) =>
    API.get(`/api/interview-questions/${id}`).then(({ data }) => data),
  create: (question) =>
    API.post('/api/interview-questions', question).then(({ data }) => data),
  update: (id, question) =>
    API.put(`/api/interview-questions/${id}`, question).then(({ data }) => data),
  delete: (id) =>
    API.delete(`/api/interview-questions/${id}`).then(({ data }) => data),
  toggleFavorite: (id) =>
    API.post(`/api/interview-questions/${id}/favorite`).then(({ data }) => data),
  toggleBookmark: (id) =>
    API.post(`/api/interview-questions/${id}/bookmark`).then(({ data }) => data),
};

export const dashboardService = {
  summary: () =>
    API.get('/api/dashboard/summary').then(({ data }) => data),
};
