import React from 'react';
import { motion } from 'framer-motion';
import { Check, Package, ChefHat, CheckCircle2, Star } from 'lucide-react';

const STEPS = [
  { key: 'new',       label: 'جديد',           icon: Star,         color: '#3b82f6', dim: '#1e3a5f' },
  { key: 'confirmed', label: 'مؤكد',            icon: Check,        color: '#8b5cf6', dim: '#2e1b4f' },
  { key: 'preparing', label: 'قيد التحضير',     icon: ChefHat,      color: '#f59e0b', dim: '#4a2e00' },
  { key: 'ready',     label: 'جاهز',            icon: Package,      color: '#10b981', dim: '#064e3b' },
  { key: 'delivered', label: 'تم الاستلام',     icon: CheckCircle2, color: '#059669', dim: '#022c22' },
];

const STATUS_ORDER = { new: 0, confirmed: 1, preparing: 2, ready: 3, delivered: 4 };

export default function OrderStatusStepper({ currentStatus, onStatusChange }) {
  const currentIdx = STATUS_ORDER[currentStatus] ?? 0;

  return (
    <div className="w-full overflow-x-auto">
      <div className="flex items-start min-w-max gap-0 pb-1">
        {STEPS.map((step, i) => {
          const stepIdx = i;
          const isCompleted = currentIdx > stepIdx;
          const isActive = currentIdx === stepIdx;
          const Icon = step.icon;

          const circleStyle = isCompleted
            ? { background: step.color, border: `2px solid ${step.color}` }
            : isActive
            ? { background: step.dim, border: `2px solid ${step.color}`, boxShadow: `0 0 0 3px ${step.color}33` }
            : { background: '#1a1a1a', border: '2px solid #2a2a2a' };

          const lineColor = currentIdx > stepIdx ? STEPS[stepIdx]?.color : '#2a2a2a';

          return (
            <React.Fragment key={step.key}>
              <div className="flex flex-col items-center" style={{ minWidth: 62 }}>
                <motion.button
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.92 }}
                  onClick={() => onStatusChange(step.key)}
                  title={step.label}
                  className="relative flex items-center justify-center rounded-full transition-all duration-300 cursor-pointer"
                  style={{ width: 40, height: 40, ...circleStyle }}
                >
                  {isCompleted ? (
                    <Check className="w-4 h-4 text-white" />
                  ) : (
                    <Icon
                      className="w-4 h-4"
                      style={{ color: isActive ? step.color : '#4b5563' }}
                    />
                  )}
                  {isActive && (
                    <motion.span
                      className="absolute inset-0 rounded-full"
                      style={{ border: `2px solid ${step.color}` }}
                      animate={{ scale: [1, 1.4, 1], opacity: [0.7, 0, 0.7] }}
                      transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}
                    />
                  )}
                </motion.button>
                <span
                  className="text-[10px] font-bold mt-1.5 text-center leading-tight whitespace-nowrap"
                  style={{
                    color: isCompleted ? step.color : isActive ? step.color : '#4b5563',
                  }}
                >
                  {step.label}
                </span>
              </div>

              {i < STEPS.length - 1 && (
                <div className="flex-shrink-0" style={{ width: 20, paddingTop: 20 }}>
                  <div
                    className="h-0.5 w-full rounded-full transition-all duration-500"
                    style={{ background: lineColor }}
                  />
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}