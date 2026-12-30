// src/services/userService.js
import api from './api';

const getErrorMessage = (error, fallback) => {
  const data = error.response?.data;
  if (!data) return fallback;
  if (typeof data === 'string') return data;
  if (data.detail) return data.detail;
  if (data.error) return data.error;

  const messages = Object.entries(data).map(([field, value]) => {
    const text = Array.isArray(value) ? value.join('، ') : String(value);
    return `${field}: ${text}`;
  });
  return messages.length ? messages.join(' | ') : fallback;
};

export const getUsers = async () => {
  try {
    const response = await api.get('/users/');
    return { success: true, data: response.data };
  } catch (error) {
    console.error('Get users error:', error);
    return { 
      success: false, 
      error: getErrorMessage(error, 'خطا در دریافت لیست کاربران') 
    };
  }
};

// create
export const createUser = async (userData) => {
  try {
    const response = await api.post('/users/', userData);
    return { success: true, data: response.data };
  } catch (error) {
    console.error('Create user error:', error);
    return { 
      success: false, 
      error: getErrorMessage(error, 'خطا در ایجاد کاربر') 
    };
  }
};

// update
export const updateUser = async (id, userData) => {
  try {
    const response = await api.put(`/users/${id}/`, userData);
    return { success: true, data: response.data };
  } catch (error) {
    console.error('Update user error:', error);
    return { 
      success: false, 
      error: getErrorMessage(error, 'خطا در ویرایش کاربر') 
    };
  }
};

// delete
export const deleteUser = async (id) => {
  try {
    await api.delete(`/users/${id}/`);
    return { success: true };
  } catch (error) {
    console.error('Delete user error:', error);
    return { 
      success: false, 
      error: getErrorMessage(error, 'خطا در حذف کاربر') 
    };
  }
};
