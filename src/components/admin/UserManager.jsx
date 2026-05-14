// src/components/users/UserManager.jsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { getUsers, createUser, updateUser, deleteUser } from '../../services/userService';
import Navbar from '../common/Navbar';
import LoadingSpinner from '../common/LoadingSpinner';

const UserManager = () => {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    role: 'customer',
    first_name: '',
    last_name: ''
  });
  const [errors, setErrors] = useState({});

  const fetchUsers = async () => {
    setLoading(true);
            try {
                const result = await getUsers();
                console.log('API Response:', result); // Debug 
                
                if (result.success) {
                    if (Array.isArray(result.data)) {
                        setUsers(result.data);
                    } else if (result.data && Array.isArray(result.data.results)) {
                        
                        setUsers(result.data.results);
                    } else if (result.data && typeof result.data === 'object') {
                        
                        console.warn('Data is not an array:', result.data);
                        setUsers([]);
                        setErrors({ fetch: 'فرمت داده دریافتی صحیح نیست' });
                    } else {
                        setUsers([]);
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
    fetchUsers();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.username.trim()) {
      newErrors.username = 'نام کاربری الزامی است';
    } else if (formData.username.length < 3) {
      newErrors.username = 'نام کاربری حداقل ۳ کاراکتر باید باشد';
    }
    
    if (!formData.email.trim()) {
      newErrors.email = 'ایمیل الزامی است';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'ایمیل نامعتبر است';
    }
    
    if (!editingUser && !formData.password) {
      newErrors.password = 'رمز عبور الزامی است';
    } else if (!editingUser && formData.password.length < 6) {
      newErrors.password = 'رمز عبور حداقل ۶ کاراکتر باید باشد';
    }
    
    if (!formData.role) {
      newErrors.role = 'نقش کاربری الزامی است';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    let result;
    
    if (editingUser) {
      const updateData = {
        username: formData.username,
        email: formData.email,
        role: formData.role,
        first_name: formData.first_name,
        last_name: formData.last_name
      };
      if (formData.password) updateData.password = formData.password;
      result = await updateUser(editingUser.id, updateData);
    } else {
      result = await createUser(formData);
    }

    if (result.success) {
      await fetchUsers();
      closeModal();
    } else {
      setErrors({ submit: result.error });
    }
    setLoading(false);
  };

  const handleDelete = async (id, username) => {
    if (window.confirm(`آیا از حذف کاربر "${username}" اطمینان دارید؟`)) {
      const result = await deleteUser(id);
      if (result.success) {
        await fetchUsers();
      } else {
        alert(result.error);
      }
    }
  };

  const openModal = (user = null) => {
    if (user) {
      setEditingUser(user);
      setFormData({
        username: user.username,
        email: user.email,
        password: '',
        role: user.role,
        first_name: user.first_name || '',
        last_name: user.last_name || ''
      });
    } else {
      setEditingUser(null);
      setFormData({
        username: '',
        email: '',
        password: '',
        role: 'customer',
        first_name: '',
        last_name: ''
      });
    }
    setShowModal(true);
    setErrors({});
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingUser(null);
    setFormData({
      username: '',
      email: '',
      password: '',
      role: 'customer',
      first_name: '',
      last_name: ''
    });
    setErrors({});
  };

  const filteredUsers = users.filter(user =>
    user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (user.first_name && user.first_name.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (user.last_name && user.last_name.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const getRoleBadge = (role) => {
    const badges = {
      admin: 'bg-red-100 text-red-800',
      support: 'bg-blue-100 text-blue-800',
      customer: 'bg-green-100 text-green-800'
    };
    const texts = {
      admin: 'مدیر',
      support: 'پشتیبان',
      customer: 'مشتری'
    };
    return { color: badges[role] || 'bg-gray-100 text-gray-800', text: texts[role] || role };
  };

  const getRoleIcon = (role) => {
    const icons = {
      admin: (
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" 
          d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
      ),
      support: (
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" 
          d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
      ),
      customer: (
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" 
          d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
      )
    };
    return icons[role] || icons.customer;
  };

  if (loading && !users.length) return <LoadingSpinner />;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <Navbar />
      
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8 animate-fade-in">
          <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-600 rounded-xl flex items-center justify-center shadow-lg">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" 
                      d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                  </svg>
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-800">مدیریت کاربران</h1>
                  <p className="text-gray-500 text-sm mt-1">مدیریت کاربران سیستم و دسترسی‌های آنها</p>
                </div>
              </div>
              
              {currentUser?.role === 'admin' && (
                <button
                  onClick={() => openModal()}
                  className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-6 py-3 rounded-xl flex items-center gap-2 shadow-lg transition-all transform hover:scale-105"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                  </svg>
                  <span>کاربر جدید</span>
                </button>
              )}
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
                placeholder="جستجوی کاربران بر اساس نام، ایمیل یا نام کاربری..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-3 pr-12 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all"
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

        {/* Users Grid */}
        {loading ? (
          <div className="flex justify-center items-center py-20">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
          </div>
        ) : (
          <>
            {filteredUsers.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredUsers.map((user, index) => {
                  const roleBadge = getRoleBadge(user.role);
                  return (
                    <div key={user.id} className="group animate-fade-in">
                      <div className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 overflow-hidden">
                        <div className="bg-gradient-to-r from-purple-500 to-pink-500 p-6">
                          <div className="flex justify-between items-start">
                            <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-lg">
                              <span className="text-2xl font-bold text-purple-600">
                                {user.username.charAt(0).toUpperCase()}
                              </span>
                            </div>
                            {currentUser?.role === 'admin' && currentUser.id !== user.id && (
                              <div className="flex gap-2">
                                <button
                                  onClick={() => openModal(user)}
                                  className="p-2 bg-white/20 rounded-lg hover:bg-white/30 transition-all text-white"
                                >
                                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                  </svg>
                                </button>
                                <button
                                  onClick={() => handleDelete(user.id, user.username)}
                                  className="p-2 bg-red-500/20 rounded-lg hover:bg-red-500/30 transition-all text-white"
                                >
                                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                  </svg>
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                        
                        <div className="p-6">
                          <h3 className="text-lg font-bold text-gray-800 mb-1">
                            {user.first_name || user.last_name 
                              ? `${user.first_name || ''} ${user.last_name || ''}`.trim()
                              : user.username}
                          </h3>
                          <p className="text-gray-500 text-sm mb-3">@{user.username}</p>
                          
                          <div className="flex items-center gap-2 text-sm text-gray-600 mb-3">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                            </svg>
                            <span>{user.email}</span>
                          </div>
                          
                          <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${roleBadge.color}`}>
                              {roleBadge.text}
                            </span>
                            <span className="text-xs text-gray-400">
                              شناسه: {user.id}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-16 bg-white rounded-2xl shadow-md animate-fade-in">
                <svg className="w-24 h-24 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" 
                    d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
                <p className="text-gray-500 text-lg">هیچ کاربری یافت نشد</p>
                {currentUser?.role === 'admin' && (
                  <button
                    onClick={() => openModal()}
                    className="mt-4 text-purple-600 hover:text-purple-700 font-medium"
                  >
                    اولین کاربر را ایجاد کنید
                  </button>
                )}
              </div>
            )}
          </>
        )}

        {/* Modal for Create/Edit User */}
        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 animate-fade-in">
            <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full transform transition-all max-h-[90vh] overflow-y-auto">
              <div className="bg-gradient-to-r from-purple-600 to-pink-600 p-6 rounded-t-2xl sticky top-0">
                <h2 className="text-xl font-bold text-white">
                  {editingUser ? 'ویرایش کاربر' : 'ایجاد کاربر جدید'}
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
                      نام کاربری *
                    </label>
                    <input
                      type="text"
                      name="username"
                      value={formData.username}
                      onChange={handleChange}
                      className={`w-full px-4 py-2 border-2 rounded-xl focus:outline-none focus:border-purple-500 transition-all
                        ${errors.username ? 'border-red-500' : 'border-gray-200'}`}
                      placeholder="نام کاربری"
                    />
                    {errors.username && (
                      <p className="text-red-500 text-xs mt-1">{errors.username}</p>
                    )}
                  </div>
                  
                  <div className="mb-4">
                    <label className="block text-gray-700 text-sm font-bold mb-2">
                      ایمیل *
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      className={`w-full px-4 py-2 border-2 rounded-xl focus:outline-none focus:border-purple-500 transition-all
                        ${errors.email ? 'border-red-500' : 'border-gray-200'}`}
                      placeholder="example@email.com"
                    />
                    {errors.email && (
                      <p className="text-red-500 text-xs mt-1">{errors.email}</p>
                    )}
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-gray-700 text-sm font-bold mb-2">
                        نام
                      </label>
                      <input
                        type="text"
                        name="first_name"
                        value={formData.first_name}
                        onChange={handleChange}
                        className="w-full px-4 py-2 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-purple-500 transition-all"
                        placeholder="نام"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-700 text-sm font-bold mb-2">
                        نام خانوادگی
                      </label>
                      <input
                        type="text"
                        name="last_name"
                        value={formData.last_name}
                        onChange={handleChange}
                        className="w-full px-4 py-2 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-purple-500 transition-all"
                        placeholder="نام خانوادگی"
                      />
                    </div>
                  </div>
                  
                  <div className="mb-4">
                    <label className="block text-gray-700 text-sm font-bold mb-2">
                      رمز عبور {!editingUser && '*'}
                    </label>
                    <input
                      type="password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      className={`w-full px-4 py-2 border-2 rounded-xl focus:outline-none focus:border-purple-500 transition-all
                        ${errors.password ? 'border-red-500' : 'border-gray-200'}`}
                      placeholder={editingUser ? 'برای تغییر رمز عبور وارد کنید' : 'رمز عبور'}
                    />
                    {errors.password && (
                      <p className="text-red-500 text-xs mt-1">{errors.password}</p>
                    )}
                  </div>
                  
                  <div className="mb-6">
                    <label className="block text-gray-700 text-sm font-bold mb-2">
                      نقش کاربری *
                    </label>
                    <select
                      name="role"
                      value={formData.role}
                      onChange={handleChange}
                      className={`w-full px-4 py-2 border-2 rounded-xl focus:outline-none focus:border-purple-500 transition-all
                        ${errors.role ? 'border-red-500' : 'border-gray-200'}`}
                    >
                      <option value="customer">مشتری</option>
                      <option value="support">پشتیبان</option>
                      <option value="admin">مدیر</option>
                    </select>
                    {errors.role && (
                      <p className="text-red-500 text-xs mt-1">{errors.role}</p>
                    )}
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
                      className="px-6 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl hover:from-purple-700 hover:to-pink-700 transition-all disabled:opacity-50"
                    >
                      {loading ? 'در حال ذخیره...' : (editingUser ? 'ویرایش' : 'ایجاد')}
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

export default UserManager;