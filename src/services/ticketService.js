import api from './api';

export const getTickets = async (params = {}) => {
  try {
    const response = await api.get('/tickets/', { params });
    return { success: true, data: response.data };
  } catch (error) {
    return { success: false, error: error.response?.data };
  }
};

export const getTicket = async (id) => {
  try {
    const response = await api.get(`/tickets/${id}/`);
    return { success: true, data: response.data };
  } catch (error) {
    return { success: false, error: error.response?.data };
  }
};

export const createTicket = async (ticketData) => {
  try {
    const response = await api.post('/tickets/', ticketData);
    return { success: true, data: response.data };
  } catch (error) {
    return { success: false, error: error.response?.data };
  }
};

export const updateTicket = async (id, ticketData) => {
  try {
    const response = await api.patch(`/tickets/${id}/`, ticketData);
    return { success: true, data: response.data };
  } catch (error) {
    return { success: false, error: error.response?.data };
  }
};

export const assignTicketToMe = async (id,assigned_user_id) => {
  return updateTicket(id, { assigned_to: assigned_user_id }); // تنظیم بر اساس API شما
};