import api from './api';

export const getCategories = async () => {
    try {
        const categories = [];
        let page = 1;
        while (true) {
            const { data } = await api.get('/categories/', { params: { page } });
            if (Array.isArray(data)) return { success: true, data };
            categories.push(...data.results);
            if (!data.next) return { success: true, data: categories };
            page += 1;
        }
    } catch {
        return { success: false, error: 'دریافت دسته‌بندی‌ها ممکن نشد.' };
    }
};

export const saveCategory = async (id, fields) => {
    try {
        const { data } = id
            ? await api.patch(`/categories/${id}/`, fields)
            : await api.post('/categories/', fields);
        return { success: true, data };
    } catch (error) {
        const { status, data } = error.response || {};
        const message = status === 403 ? 'فقط مدیر می‌تواند دسته‌بندی‌ها را تغییر دهد.'
            : data?.name?.[0] || (data?.slug && 'شناسه نامعتبر یا تکراری است.') || 'ذخیره دسته‌بندی ممکن نشد.';
        return { success: false, error: message };
    }
};

export const deleteCategory = async (id) => {
    try {
        await api.delete(`/categories/${id}/`);
        return { success: true };
    } catch {
        return { success: false, error: 'حذف دسته‌بندی ممکن نشد.' };
    }
};
