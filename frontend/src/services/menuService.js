import api from './api';

export const menuService = {
  async getMenuItems(params = {}) {
    const { data } = await api.get('/menu', { params });
    return data.items || [];
  },

  async getFeaturedItems() {
    const { data } = await api.get('/menu/featured');
    return data.items || [];
  },

  async getMenuItemById(id) {
    const { data } = await api.get(`/menu/${id}`);
    return data.item;
  },
};
