import api from './api';

export const orderService = {
  async createOrder(payload) {
    const { data } = await api.post('/orders', payload);
    return data.order;
  },

  async getMyOrders() {
    const { data } = await api.get('/orders/my-orders');
    return data.orders || [];
  },

  async getOrderById(id) {
    const { data } = await api.get(`/orders/${id}`);
    return data.order;
  },
};
