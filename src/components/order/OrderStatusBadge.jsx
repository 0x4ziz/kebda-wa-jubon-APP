import React from 'react';
import { useLanguage } from '@/lib/languageContext';

const statusConfig = {
  new: { label: 'جديد', label_en: 'New', color: 'bg-blue-100 text-blue-700', dot: 'bg-blue-500' },
  confirmed: { label: 'مؤكد', label_en: 'Confirmed', color: 'bg-indigo-100 text-indigo-700', dot: 'bg-indigo-500' },
  preparing: { label: 'قيد التحضير', label_en: 'Preparing', color: 'bg-yellow-100 text-yellow-700', dot: 'bg-yellow-500' },
  ready: { label: 'جاهز', label_en: 'Ready', color: 'bg-green-100 text-green-700', dot: 'bg-green-500' },
  out_for_delivery: { label: 'في الطريق', label_en: 'On the Way', color: 'bg-purple-100 text-purple-700', dot: 'bg-purple-500' },
  delivered: { label: 'تم التوصيل', label_en: 'Delivered', color: 'bg-emerald-100 text-emerald-700', dot: 'bg-emerald-500' },
  cancelled: { label: 'ملغي', label_en: 'Cancelled', color: 'bg-red-100 text-red-700', dot: 'bg-red-500' },
};

export default function OrderStatusBadge({ status }) {
  const { lang } = useLanguage();
  const config = statusConfig[status] || statusConfig.new;
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${config.color}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot} animate-pulse`} />
      {lang === 'en' ? config.label_en : config.label}
    </span>
  );
}