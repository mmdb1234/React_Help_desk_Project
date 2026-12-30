import { useState, useEffect } from 'react';
import { deleteCategory, getCategories } from '../../services/categoryService';
import Navbar from '../common/Navbar';
import CategoryDialog from './CategoryDialog';

const CategoryManager = () => {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [dialog, setDialog] = useState(null);
    const [error, setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        let active = true;
        getCategories().then(result => {
            if (!active) return;
            if (result.success) setCategories(result.data);
            else setError(result.error);
            setLoading(false);
        });
        return () => { active = false; };
    }, []);

    const query = searchTerm.trim().toLowerCase();
    const filteredCategories = categories.filter(category =>
        category.name.toLowerCase().includes(query) || category.slug.toLowerCase().includes(query)
    );

    const handleSaved = saved => {
        setCategories(current => [saved, ...current.filter(item => item.id !== saved.id)]);
        setSearchTerm('');
        setError('');
        setDialog(null);
    };

    const handleDelete = async (id, name) => {
        if (!window.confirm(`دسته‌بندی «${name}» حذف شود؟ تیکت‌های آن بدون دسته‌بندی می‌مانند.`)) return;
        const result = await deleteCategory(id);
        if (result.success) {
            setCategories(current => current.filter(item => item.id !== id));
            setError('');
        } else {
            setError(result.error);
        }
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
                                    <h1 className="text-2xl font-bold text-gray-800">مدیریت دسته‌بندی‌ها</h1>
                                    <p className="text-gray-500 text-sm mt-1">این دسته‌بندی‌ها در فرم ثبت تیکت نمایش داده می‌شوند.</p>
                                </div>
                            </div>
                            
                            <button
                                disabled={loading} onClick={() => setDialog({})}
                                className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white px-6 py-3 rounded-xl flex items-center gap-2 shadow-lg transition-all transform hover:scale-105"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                                </svg>
                                <span>افزودن دسته‌بندی</span>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Error Messages */}
                {error && (
                    <div className="mb-6 bg-red-50 border-r-4 border-red-500 p-4 rounded-lg animate-fade-in">
                        <div className="flex items-center gap-2">
                            <svg className="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <p className="text-red-700">{error}</p>
                        </div>
                    </div>
                )}

                {/* Search Section */}
                <div className="mb-8 animate-fade-in">
                    <div className="bg-white rounded-xl shadow-md p-4">
                        <div className="relative">
                            <input
                                type="text"
                                placeholder="جست‌وجو در نام یا شناسهٔ دسته‌بندی…"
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
                                                            aria-label={`ویرایش ${category.name}`} onClick={() => setDialog({ category })}
                                                            className="p-2 bg-white/20 rounded-lg hover:bg-white/30 transition-all text-white"
                                                        >
                                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                            </svg>
                                                        </button>
                                                        <button
                                                            aria-label={`حذف ${category.name}`} onClick={() => handleDelete(category.id, category.name)}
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
                                                <h3 className="text-lg font-bold text-gray-800 mb-2 break-words">
                                                    {category.name}
                                                </h3>
                                                <div className="flex items-center gap-2 text-sm text-gray-500 bg-gray-50 rounded-lg px-3 py-2">
                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
                                                    </svg>
                                                    <span className="font-mono break-all" dir="ltr">{category.slug}</span>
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
                                <p className="text-gray-500 text-lg">دسته‌بندی پیدا نشد</p>
                                <button
                                    disabled={loading} onClick={() => setDialog({})}
                                    className="mt-4 text-indigo-600 hover:text-indigo-700 font-medium"
                                >
                                    افزودن دسته‌بندی
                                </button>
                            </div>
                        )}
                    </>
                )}

                {dialog && (
                    <CategoryDialog category={dialog.category} onClose={() => setDialog(null)} onSaved={handleSaved} />
                )}
            </div>
        </div>
    );
};

export default CategoryManager;
