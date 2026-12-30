// src/components/tickets/CreateTicket.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createTicket } from '../../services/ticketService';
import { getCategories } from '../../services/categoryService';
import CategoryDialog from '../category/CategoryDialog';
import { useAuth } from '../../contexts/AuthContext';

const CreateTicket = () => {
    const navigate = useNavigate();
    const { user } = useAuth(); 
    const [loading, setLoading] = useState(false);
    const [categories, setCategories] = useState([]);
    const [addingCategory, setAddingCategory] = useState(false);
    const [loadingCategories, setLoadingCategories] = useState(true);
    const [formData, setFormData] = useState({
        title: "",
        description: "",
        category: "",
        priority: "medium"
    });
    const [errors, setErrors] = useState({});

    useEffect(() => {
        let active = true;
        getCategories().then(result => {
            if (!active) return;
            if (result.success) setCategories(result.data);
            else setErrors(current => ({ ...current, general: result.error }));
            setLoadingCategories(false);
        });
        return () => { active = false; };
    }, []);

    const validateForm = () => {
        const newErrors = {};
        
        if (!formData.title.trim()) {
            newErrors.title = 'عنوان تیکت الزامی است';
        } else if (formData.title.length < 3) {
            newErrors.title = 'عنوان تیکت باید حداقل 3 کاراکتر باشد';
        }
        
        if (!formData.category) {
            newErrors.category = 'دسته‌بندی تیکت را انتخاب کنید.';
        }

        if (!formData.priority) {
            newErrors.priority = 'اولویت تیکت را انتخاب کنید.';
        }
        
        if (!formData.description.trim()) {
            newErrors.description = 'توضیحات تیکت الزامی است';
        } else if (formData.description.length < 10) {
            newErrors.description = 'توضیحات باید حداقل 10 کاراکتر باشد';
        }
        
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!user) {
            setErrors({ general: 'لطفا ابتدا وارد شوید' });
            navigate('/login');
            return;
        }
        
        if (!validateForm()) {
            return;
        }
        
        setLoading(true);
        
        const dataToSend = {
            title: formData.title,
            description: formData.description,
            priority: formData.priority,
            category: Number(formData.category)
        };
        
        const result = await createTicket(dataToSend);
        
        if (result.success) {
            alert('تیکت با موفقیت ثبت شد!');
            navigate('/dashboard');
        } else {
            if (result.error && typeof result.error === 'object') {
                setErrors(result.error);
            } else {
                setErrors({ general: result.error || 'خطا در ثبت تیکت. لطفاً دوباره تلاش کنید.' });
            }
        }
        
        setLoading(false);
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full bg-white rounded-2xl shadow-2xl overflow-hidden">
                {/* هدر */}
                <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-8 text-center">
                    <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                        <svg className="w-12 h-12 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" 
                                d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                        </svg>
                    </div>
                    <h2 className="text-3xl font-bold text-white">ثبت تیکت جدید</h2>
                    {user && (
                        <p className="text-blue-100 mt-2">
                            کاربر: {user.username || user.email}
                        </p>
                    )}
                </div>
                
                {/* فرم */}
                <div className="px-6 py-8">
                    {/* خطای عمومی */}
                    {errors.general && (
                        <div className="mb-4 bg-red-50 border-l-4 border-red-500 p-4 rounded">
                            <div className="flex items-center">
                                <svg className="w-5 h-5 text-red-500 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" 
                                        d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                <p className="text-red-700 text-sm">{errors.general}</p>
                            </div>
                        </div>
                    )}
                    
                    <form onSubmit={handleSubmit} className="space-y-5">
                        {/* عنوان تیکت */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                عنوان <span className="text-red-500">*</span>
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                                    <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" 
                                            d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                    </svg>
                                </div>
                                <input
                                    type="text"
                                    name="title"
                                    value={formData.title}
                                    onChange={handleChange}
                                    className={`w-full pr-10 px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-all
                                        ${errors.title 
                                            ? 'border-red-500 focus:ring-red-500' 
                                            : 'border-gray-300 focus:ring-blue-500 focus:border-blue-500'}`}
                                    placeholder="عنوان تیکت را وارد کنید"
                                />
                            </div>
                            {errors.title && (
                                <p className="mt-1 text-sm text-red-500">{errors.title}</p>
                            )}
                            <p className="mt-1 text-xs text-gray-500">حداقل 3 کاراکتر</p>
                        </div>
                        
                        <div>
                            <div className="flex items-center justify-between mb-1 text-sm font-medium">
                                <label htmlFor="ticket-category" className="text-gray-700">
                                    دسته‌بندی <span className="text-red-500">*</span>
                                </label>
                                {user?.can_manage_categories && (
                                    <button type="button" disabled={loadingCategories || loading}
                                        onClick={() => setAddingCategory(true)}
                                        className="py-1 text-indigo-700 hover:underline disabled:opacity-50">
                                        + افزودن دسته‌بندی
                                    </button>
                                )}
                            </div>
                            <div className="relative">
                                <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                                    <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                                            d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l5 5a2 2 0 01.586 1.414V19a2 2 0 01-2 2H7a2 2 0 01-2-2V5a2 2 0 012-2z" />
                                    </svg>
                                </div>
                                <select
                                    id="ticket-category"
                                    name="category"
                                    value={formData.category}
                                    onChange={handleChange}
                                    disabled={loadingCategories}
                                    className={`w-full pr-10 px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-all
                                        ${errors.category
                                            ? 'border-red-500 focus:ring-red-500'
                                            : 'border-gray-300 focus:ring-blue-500 focus:border-blue-500'}
                                        ${loadingCategories ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'}`}
                                >
                                    <option value="">
                                        {loadingCategories ? 'در حال بارگذاری...' : 'انتخاب کنید'}
                                    </option>
                                    {categories.map((category) => (
                                        <option key={category.id} value={category.id}>
                                            {category.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            {errors.category && (
                                <p className="mt-1 text-sm text-red-500">{errors.category}</p>
                            )}
                            {!loadingCategories && categories.length === 0 && (
                                <p className="mt-1 text-sm text-amber-800">
                                    {user?.can_manage_categories
                                        ? 'برای ثبت تیکت، اولین دسته‌بندی را اضافه کنید.'
                                        : 'هنوز دسته‌بندی‌ای ثبت نشده است. با مدیر سیستم تماس بگیرید.'}
                                </p>
                            )}
                        </div>

                        {/* اولویت تیکت */}
                        <div>
                            <label htmlFor="ticket-priority" className="block text-sm font-medium text-gray-700 mb-1">
                                اولویت <span className="text-red-500">*</span>
                            </label>
                            <select
                                id="ticket-priority"
                                name="priority"
                                value={formData.priority}
                                onChange={handleChange}
                                className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-all
                                    ${errors.priority
                                        ? 'border-red-500 focus:ring-red-500'
                                        : 'border-gray-300 focus:ring-blue-500 focus:border-blue-500'}`}
                            >
                                <option value="low">کم</option>
                                <option value="medium">متوسط</option>
                                <option value="high">بالا</option>
                                <option value="urgent">فوری</option>
                            </select>
                            {errors.priority && (
                                <p className="mt-1 text-sm text-red-500">{errors.priority}</p>
                            )}
                        </div>

                        {/* توضیحات */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                توضیحات <span className="text-red-500">*</span>
                            </label>
                            <div className="relative">
                                <div className="absolute top-3 right-3 pointer-events-none">
                                    <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" 
                                            d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                    </svg>
                                </div>
                                <textarea
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    rows="5"
                                    className={`w-full pr-10 px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-all
                                        ${errors.description 
                                            ? 'border-red-500 focus:ring-red-500' 
                                            : 'border-gray-300 focus:ring-blue-500 focus:border-blue-500'}`}
                                    placeholder="توضیحات کامل مشکل خود را بنویسید..."
                                />
                            </div>
                            {errors.description && (
                                <p className="mt-1 text-sm text-red-500">{errors.description}</p>
                            )}
                            <p className="mt-1 text-xs text-gray-500">
                                حداقل 10 کاراکتر - توضیحات دقیق مشکل به ما کمک می‌کند سریعتر پاسخ دهیم
                            </p>
                        </div>
                        
                        {/* دکمه ثبت تیکت */}
                        <button
                            type="submit"
                            disabled={loading || loadingCategories}
                            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 rounded-lg font-medium hover:from-blue-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                        >
                            {loading ? (
                                <div className="flex items-center justify-center gap-2">
                                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                    <span>در حال ثبت تیکت...</span>
                                </div>
                            ) : (
                                'ثبت تیکت'
                            )}
                        </button>
                    </form>
                </div>
            </div>
            {user?.can_manage_categories && addingCategory && (
                <CategoryDialog onClose={() => setAddingCategory(false)} onSaved={category => {
                    setCategories(current => [category, ...current]);
                    setFormData(current => ({ ...current, category: String(category.id) }));
                    setErrors(current => ({ ...current, category: '' }));
                    setAddingCategory(false);
                }} />
            )}
        </div>
    );
}

export default CreateTicket;
