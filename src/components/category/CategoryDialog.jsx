import { useEffect, useRef, useState } from 'react';
import { saveCategory } from '../../services/categoryService';

export default function CategoryDialog({ category, onClose, onSaved }) {
    const dialog = useRef(null);
    const [name, setName] = useState(category?.name || '');
    const [slug, setSlug] = useState(category?.slug || '');
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        const element = dialog.current;
        element.showModal();
        return () => element.close();
    }, []);

    async function submit(event) {
        event.preventDefault();
        if (saving || !name.trim()) return;
        setSaving(true);
        const fields = { name: name.trim() };
        if (slug.trim()) fields.slug = slug.trim();
        const result = await saveCategory(category?.id, fields);
        if (result.success) {
            onSaved(result.data);
        } else {
            setSaving(false);
            setError(result.error);
        }
    }

    return (
        <dialog ref={dialog} aria-labelledby="category-title" dir="rtl"
            onCancel={event => saving ? event.preventDefault() : onClose()}
            className="w-full max-w-md rounded-2xl p-0 text-gray-800 shadow-xl backdrop:bg-slate-950/50">
            <form onSubmit={submit} className="space-y-5 p-6">
                <h2 id="category-title" className="text-xl font-bold">
                    {category ? 'ویرایش دسته‌بندی' : 'افزودن دسته‌بندی'}
                </h2>
                <label className="block text-sm font-medium">
                    نام دسته‌بندی
                    <input autoFocus required maxLength={100} value={name} disabled={saving}
                        onChange={event => { setName(event.target.value); setError(''); }}
                        className="mt-2 w-full rounded-lg border border-gray-300 p-3 focus:ring-2 focus:ring-indigo-500"
                        placeholder="مثلاً پشتیبانی فنی" />
                </label>
                <details className="text-sm text-gray-600">
                    <summary className="cursor-pointer">شناسهٔ متنی (اختیاری)</summary>
                    <input aria-label="شناسهٔ متنی" dir="ltr" maxLength={50} value={slug} disabled={saving}
                        onChange={event => { setSlug(event.target.value); setError(''); }}
                        className="mt-2 w-full rounded-lg border border-gray-300 p-2" placeholder="technical-support" />
                    <p className="mt-2 text-xs">برای ساخت خودکار شناسهٔ جدید، این فیلد را خالی بگذارید. هنگام ویرایش، شناسهٔ خالی تغییر نمی‌کند.</p>
                </details>
                {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
                <div className="flex items-center justify-end gap-3">
                    <button type="button" onClick={onClose} disabled={saving}
                        className="rounded-lg bg-gray-100 px-4 py-2 hover:bg-gray-200">انصراف</button>
                    <button type="submit" disabled={!name.trim() || saving}
                        className="rounded-lg bg-indigo-600 px-5 py-2 text-white hover:bg-indigo-700 disabled:opacity-50">
                        {saving ? 'در حال ذخیره…' : category ? 'ذخیره تغییرات' : 'افزودن'}
                    </button>
                </div>
            </form>
        </dialog>
    );
}
