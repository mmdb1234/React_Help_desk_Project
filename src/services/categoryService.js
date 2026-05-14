// src/services/categoryService.js
import api from './api';

// gat All data with search
export const getCategories = async () => {
    try {
        const response = await api.get('/categories/');
        
        // بررسی ساختار داده برگشتی
        if (response.data && Array.isArray(response.data)) {
            return { success: true, data: response.data };
        } else if (response.data && response.data.results && Array.isArray(response.data.results)) {
            // برای API هایی که از pagination استفاده می‌کنند
            return { success: true, data: response.data.results };
        } else {
            // اگر داده به فرمت دیگری بود، آرایه خالی برگردانید
            console.warn('Unexpected data format:', response.data);
            return { success: true, data: [] };
        }
    } catch (error) {
        console.error('Get categories error:', error);
        return { 
            success: false, 
            error: error.response?.data?.message || error.message || 'خطا در دریافت لیست موضوعات' 
        };
    }
};

// create
export const createCategory = async (categoryData) => {
    try {
        const response = await api.post('/categories/', categoryData);
        return { success: true, data: response.data };
    } catch (error) {
        console.error('Create category error:', error);
        return { 
            success: false, 
            error: error.response?.data?.message || 'خطا در ایجاد موضوع' 
        };
    }
};

// update
export const updateCategory = async (id, categoryData) => {
    try {
        const response = await api.put(`/categories/${id}/`, categoryData);
        return { success: true, data: response.data };
    } catch (error) {
        console.error('Update category error:', error);
        return { 
            success: false, 
            error: error.response?.data?.message || 'خطا در ویرایش موضوع' 
        };
    }
};

// delete
export const deleteCategory = async (id) => {
    try {
        await api.delete(`/categories/${id}/`);
        return { success: true };
    } catch (error) {
        console.error('Delete category error:', error);
        return { 
            success: false, 
            error: error.response?.data?.message || 'خطا در حذف موضوع' 
        };
    }
};