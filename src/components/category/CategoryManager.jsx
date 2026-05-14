// src/components/category/CategoryManager.jsx
import React, { useState, useEffect } from 'react';
import { 
    getCategories, 
    createCategory, 
    updateCategory, 
    deleteCategory 
} from '../../services/categoryService';
import { useAuth } from '../../contexts/AuthContext';
import Navbar from '../common/Navbar';

const CategoryManager = () => {
    const { user } = useAuth();
    const [categories, setCategories] = useState([]); 
    const [loading, setLoading] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        slug: ''
    });
    const [errors, setErrors] = useState({});
    const [searchTerm, setSearchTerm] = useState('');

    const fetchCategories = async () => {
        setLoading(true);
        try {
            const result = await getCategories();
            console.log('API Response:', result); // Debug 
            
            if (result.success) {
                if (Array.isArray(result.data)) {
                    setCategories(result.data);
                } else if (result.data && Array.isArray(result.data.results)) {
                    setCategories(result.data.results);
                } else if (result.data && typeof result.data === 'object') {
                    console.warn('Data is not an array:', result.data);
                    setCategories([]);
                    setErrors({ fetch: 'فرمت داده دریافتی صحیح نیست' });
                } else {
                    setCategories([]);
                }
            } else {
                setErrors({ fetch: result.error || 'خطا در دریافت لیست موضوعات' });
                setCategories([]);
            }
        } catch (error) {
            console.error('Fetch error:', error);
            setErrors({ fetch: 'خطا در ارتباط با سرور' });
            setCategories([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCategories();
    }, []);

    const filteredCategories = Array.isArray(categories) 
        ? categories.filter(category =>
            category && (
                (category.name && category.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
                (category.slug && category.slug.toLowerCase().includes(searchTerm.toLowerCase()))
            )
          )
        : [];
    
    const generateSlug = (name) => {
        return name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '')
            + '-' + Math.random().toString(36).substring(2, 8);
    };

    const handleNameChange = (e) => {
        const name = e.target.value;
        setFormData(prev => ({
            ...prev,
            name: name,
            slug: generateSlug(name)
        }));
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    const validateForm = () => {
        const newErrors = {};
        if (!formData.name.trim()) {
            newErrors.name = 'نام موضوع الزامی است';
        }
        if (!formData.slug.trim()) {
            newErrors.slug = 'اسلاگ الزامی است';
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validateForm()) return;

        setLoading(true);
        let result;
        
        if (editingCategory) {
            result = await updateCategory(editingCategory.id, formData);
        } else {
            result = await createCategory(formData);
        }

        if (result.success) {
            await fetchCategories();
            closeModal();
        } else {
            setErrors({ submit: result.error });
        }
        setLoading(false);
    };

    const handleDelete = async (id, name) => {
        if (window.confirm(`آیا از حذف موضوع "${name}" اطمینان دارید؟`)) {
            const result = await deleteCategory(id);
            if (result.success) {
                await fetchCategories();
            } else {
                alert(result.error);
            }
        }
    };

    const openModal = (category = null) => {
        if (category) {
            setEditingCategory(category);
            setFormData({
                name: category.name,
                slug: category.slug
            });
        } else {
            setEditingCategory(null);
            setFormData({ name: '', slug: '' });
        }
        setShowModal(true);
        setErrors({});
    };

    const closeModal = () => {
        setShowModal(false);
        setEditingCategory(null);
        setFormData({ name: '', slug: '' });
        setErrors({});
    };

    const getCategoryIcon = (index) => {
        const icons = [
            <path key="1" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />,
            <path key="2" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />,
            <path key="3" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
        ];
        return icons[index % icons.length];
    };

    const getColorScheme = (index) => {
        const colors = [
            'from-blue-500 to-blue-600',
            'from-green-500 to-green-600',
            'from-purple-500 to-purple-600',
            'from-red-500 to-red-600',
            'from-yellow-500 to-yellow-600',
            'from-pink-500 to-pink-600',
            'from-indigo-500 to-indigo-600'
        ];
        return colors[index % colors.length];
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
            <Navbar />
            
            <div className="container mx-auto px-4 py-8">
                {/* Header Section */}
                <div className="mb-8 animate-fade-in">
                    <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
                        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                            <div className="flex items-center gap-3">
                                <div className="w-12 h-12 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l5 5a2 2 0 01.586 1.414V19a2 2 0 01-2 2H7a2 2 0 01-2-2V5a2 2 0 012-2z" />
                                    </svg>
                                </div>
                                <div>
                                    <h1 className="text-2xl font-bold text-gray-800">مدیریت موضوعات</h1>
                                    <p className="text-gray-500 text-sm mt-1">مدیریت دسته‌بندی‌های تیکت‌ها</p>
                                </div>
                            </div>
                            
                            <button
                                onClick={() => openModal()}
                                className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white px-6 py-3 rounded-xl flex items-center gap-2 shadow-lg transition-all transform hover:scale-105"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                                </svg>
                                <span>ایجاد موضوع جدید</span>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Error Messages */}
                {errors.fetch && (
                    <div className="mb-6 bg-red-50 border-r-4 border-red-500 p-4 rounded-lg animate-fade-in">
                        <div className="flex items-center gap-2">
                            <svg className="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <p className="text-red-700">{errors.fetch}</p>
                        </div>
                    </div>
                )}

                {/* Search Section */}
                <div className="mb-8 animate-fade-in">
                    <div className="bg-white rounded-xl shadow-md p-4">
                        <div className="relative">
                            <input
                                type="text"
                                placeholder="جستجوی موضوع بر اساس نام یا اسلاگ..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full px-4 py-3 pr-12 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all"
                            />
                            <svg className="w-5 h-5 text-gray-400 absolute right-4 top-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                            {searchTerm && (
                                <button
                                    onClick={() => setSearchTerm('')}
                                    className="absolute left-4 top-3.5 text-gray-400 hover:text-gray-600"
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                {/* Categories Grid */}
                {loading ? (
                    <div className="flex justify-center items-center py-20">
                        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
                    </div>
                ) : (
                    <>
                        {filteredCategories.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {filteredCategories.map((category, index) => (
                                    <div key={category.id} className="group animate-fade-in">
                                        <div className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 overflow-hidden">
                                            <div className={`bg-gradient-to-r ${getColorScheme(index)} p-4`}>
                                                <div className="flex justify-between items-start">
                                                    <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                                                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            {getCategoryIcon(index)}
                                                        </svg>
                                                    </div>
                                                    <div className="flex gap-2">
                                                        <button
                                                            onClick={() => openModal(category)}
                                                            className="p-2 bg-white/20 rounded-lg hover:bg-white/30 transition-all text-white"
                                                        >
                                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                            </svg>
                                                        </button>
                                                        <button
                                                            onClick={() => handleDelete(category.id, category.name)}
                                                            className="p-2 bg-red-500/20 rounded-lg hover:bg-red-500/30 transition-all text-white"
                                                        >
                                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                            </svg>
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                            
                                            <div className="p-6">
                                                <h3 className="text-lg font-bold text-gray-800 mb-2">
                                                    {category.name}
                                                </h3>
                                                <div className="flex items-center gap-2 text-sm text-gray-500 bg-gray-50 rounded-lg px-3 py-2">
                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
                                                    </svg>
                                                    <span className="font-mono">{category.slug}</span>
                                                </div>
                                                
                                                <div className="mt-4 pt-4 border-t border-gray-100 flex justify-between items-center text-xs text-gray-400">
                                                    <span>شناسه: {category.id}</span>
                                                    {category.created_at && (
                                                        <span>ایجاد: {new Date(category.created_at).toLocaleDateString('fa-IR')}</span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-16 bg-white rounded-2xl shadow-md animate-fade-in">
                                <svg className="w-24 h-24 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                <p className="text-gray-500 text-lg">هیچ موضوعی یافت نشد</p>
                                <button
                                    onClick={() => openModal()}
                                    className="mt-4 text-indigo-600 hover:text-indigo-700 font-medium"
                                >
                                    اولین موضوع را ایجاد کنید
                                </button>
                            </div>
                        )}
                    </>
                )}

                {/* Modal */}
                {showModal && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 animate-fade-in">
                        <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full transform transition-all">
                            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-6 rounded-t-2xl">
                                <h2 className="text-xl font-bold text-white">
                                    {editingCategory ? 'ویرایش موضوع' : 'ایجاد موضوع جدید'}
                                </h2>
                            </div>
                            
                            <div className="p-6">
                                {errors.submit && (
                                    <div className="mb-4 bg-red-50 border-r-4 border-red-500 p-3 rounded">
                                        <p className="text-red-700 text-sm">{errors.submit}</p>
                                    </div>
                                )}
                                
                                <form onSubmit={handleSubmit}>
                                    <div className="mb-4">
                                        <label className="block text-gray-700 text-sm font-bold mb-2">
                                            نام موضوع *
                                        </label>
                                        <input
                                            type="text"
                                            name="name"
                                            value={formData.name}
                                            onChange={handleNameChange}
                                            className={`w-full px-4 py-2 border-2 rounded-xl focus:outline-none focus:border-indigo-500 transition-all
                                                ${errors.name ? 'border-red-500' : 'border-gray-200'}`}
                                            placeholder="مثال: مشکلات فنی"
                                        />
                                        {errors.name && (
                                            <p className="text-red-500 text-xs mt-1">{errors.name}</p>
                                        )}
                                    </div>
                                    
                                    <div className="mb-6">
                                        <label className="block text-gray-700 text-sm font-bold mb-2">
                                            اسلاگ *
                                        </label>
                                        <input
                                            type="text"
                                            name="slug"
                                            value={formData.slug}
                                            onChange={handleChange}
                                            className={`w-full px-4 py-2 border-2 rounded-xl focus:outline-none focus:border-indigo-500 transition-all
                                                ${errors.slug ? 'border-red-500' : 'border-gray-200'}`}
                                            placeholder="technical-issues"
                                        />
                                        {errors.slug && (
                                            <p className="text-red-500 text-xs mt-1">{errors.slug}</p>
                                        )}
                                        <p className="text-gray-400 text-xs mt-1">
                                            اسلاگ به صورت خودکار از روی نام تولید می‌شود
                                        </p>
                                    </div>
                                    
                                    <div className="flex justify-end gap-3">
                                        <button
                                            type="button"
                                            onClick={closeModal}
                                            className="px-4 py-2 text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition-all"
                                        >
                                            انصراف
                                        </button>
                                        <button
                                            type="submit"
                                            disabled={loading}
                                            className="px-6 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl hover:from-indigo-700 hover:to-purple-700 transition-all disabled:opacity-50"
                                        >
                                            {loading ? 'در حال ذخیره...' : (editingCategory ? 'ویرایش' : 'ایجاد')}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default CategoryManager;