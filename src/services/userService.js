// src/services/userService.js
import api from './api';

export const getUsers = async () => {
  try {
    const response = await api.get('/users/');
    return { success: true, data: response.data };
  } catch (error) {
    console.error('Get users error:', error);
    return { 
      success: false, 
      error: error.response?.data?.message || 'خطا در دریافت لیست کاربران' 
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
      error: error.response?.data?.message || 'خطا در ایجاد کاربر' 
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
      error: error.response?.data?.message || 'خطا در ویرایش کاربر' 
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
      error: error.response?.data?.message || 'خطا در حذف کاربر' 
    };
  }
};