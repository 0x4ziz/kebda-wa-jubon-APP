import React from 'react';
import { CheckCircle2, Circle, Clock, ChefHat, Package, Truck, XCircle } from 'lucide-react';
import { useLanguage } from '@/lib/languageContext';

const STEPS_AR = [
  { key: 'new', label: 'تم الاستلام', icon: Clock },
  { key: 'confirmed', label: 'تم التأكيد', icon: CheckCircle2 },
  { key: 'preparing', label: 'قيد التحضير', icon: ChefHat },
  { key: 'ready', label: 'جاهز للاستلام', icon: Package },
  { key: 'delivered', label: 'تم الاستلام', icon: Truck },
];

const STEPS_EN = [
  { key: 'new', label: 'Received', icon: Clock },
  { key: 'confirmed', label: 'Confirmed', icon: CheckCircle2 },
  { key: 'preparing', label: 'Preparing', icon: ChefHat },
  { key: 'ready', label: 'Ready', icon: Package },
  { key: 'delivered', label: 'Delivered', icon: Truck },
];

const ORDER_INDEX = {
  new: 0,
  confirmed: 1,
  preparing: 2,
  ready: 3,
  delivered: 4,
  cancelled: -1,
};

export default function OrderStatusTimeline({ status }) {
  const { lang } = useLanguage();
  const STEPS = lang === 'en' ? STEPS_EN : STEPS_AR;

  if (status === 'cancelled') {
    return (
      <div className="flex items-center gap-2 bg-red-50 rounded-xl px-3 py-2.5 text-red-500 text-xs font-semibold">
        <XCircle className="w-4 h-4" />
        {lang === 'en' ? 'Order Cancelled' : 'تم إلغاء الطلب'}
      </div>
    );
  }

  const currentIndex = ORDER_INDEX[status] ?? 0;

  return (
    <div className="py-2">
      <div className="flex items-center justify-between relative">
        {/* Line */}
        <div className="absolute top-4 right-4 left-4 h-0.5 bg-gray-100 z-0" />
        <div
          className="absolute top-4 right-4 h-0.5 bg-orange-400 z-0 transition-all duration-700"
          style={{ width: `${(currentIndex / (STEPS.length - 1)) * (100 - (8 / STEPS.length) * 100)}%` }}
        />

        {STEPS.map((step, idx) => {
          const Icon = step.icon;
          const done = idx < currentIndex;
          const active = idx === currentIndex;
          return (
            <div key={step.key} className="flex flex-col items-center gap-1 z-10 flex-1">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 ${
                  done
                    ? 'bg-orange-500 text-white shadow-md shadow-orange-200'
                    : active
                    ? 'bg-white border-2 border-orange-500 text-orange-500 shadow-md'
                    : 'bg-gray-100 text-gray-300'
                }`}
              >
                {done ? <CheckCircle2 className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
              </div>
              <span
                className={`text-xs text-center leading-tight ${
                  active ? 'text-orange-600 font-bold' : done ? 'text-gray-500' : 'text-gray-300'
                }`}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}