import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Loader2, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { requestLocation } from '@/components/locationUtils';
import LocationDeniedGate from './LocationDeniedGate';

/**
 * Prompts for location permission only on first request.
 * If previously denied, shows LocationDeniedGate instead.
 */
export default function LocationGate({ onLocationGranted, onSkip, isDenied = false }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Show denied gate if permission was previously declined
  if (isDenied) {
    return <LocationDeniedGate onLocationGranted={onLocationGranted} onSkip={onSkip} />;
  }

  const handleRequest = async () => {
    setLoading(true);
    setError(null);
    try {
      const coords = await requestLocation();
      // Save location grant state to localStorage
      localStorage.setItem('locationPermission', 'granted');
      onLocationGranted(coords);
    } catch (err) {
      if (err.message === 'UNSUPPORTED') {
        setError('جهازك لا يدعم تحديد الموقع. يرجى استخدام متصفح حديث.');
      } else if (err.code === 1) {
        // User denied — save this state
        localStorage.setItem('locationPermission', 'denied');
        setError('تم رفض الإذن. يمكنك محاولة التفعيل من الإعدادات أو المتابعة بدون موقع.');
      } else {
        setError('تعذّر تحديد موقعك. تأكد من تفعيل GPS وأعد المحاولة.');
      }
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center px-6"
      style={{ background: 'linear-gradient(135deg, #1a1a1a 0%, #3a2000 100%)' }}>

      {/* Glow */}
      <motion.div
        className="absolute w-72 h-72 rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(244,123,32,0.3) 0%, transparent 70%)' }}
        animate={{ scale: [1, 1.2, 1] }}
        transition={{ duration: 3, repeat: Infinity }}
      />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative text-center max-w-sm w-full"
      >
        {/* Icon */}
        <motion.div
          animate={{ y: [-6, 6, -6] }}
          transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
          className="w-24 h-24 bg-orange-500/20 backdrop-blur-sm rounded-full flex items-center justify-center mx-auto mb-6 border border-orange-400/30"
        >
          <MapPin className="w-10 h-10 text-orange-400" />
        </motion.div>

        <h2 className="text-white text-2xl font-extrabold mb-2">تحديد موقعك</h2>
        <p className="text-white/60 text-sm leading-relaxed mb-2">
          نحتاج إلى موقعك لتحديد أقرب فرع إليك وتجهيز طلبك بأسرع وقت.
        </p>
        <p className="text-orange-300/70 text-xs mb-8">
          🏪 الاستلام من الفرع فقط • لا يوجد توصيل
        </p>

        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-start gap-2 bg-red-500/10 border border-red-400/30 rounded-xl p-3 mb-4 text-right"
          >
            <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
            <span className="text-red-300 text-xs leading-relaxed">{error}</span>
          </motion.div>
        )}

        <Button
          onClick={handleRequest}
          disabled={loading}
          className="w-full h-13 bg-orange-500 hover:bg-orange-600 rounded-2xl text-base font-bold shadow-lg shadow-orange-900/40 py-4"
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <Loader2 className="w-5 h-5 animate-spin" />
              جاري تحديد الموقع...
            </span>
          ) : (
            <span className="flex items-center gap-2">
              <MapPin className="w-5 h-5" />
              السماح بتحديد الموقع
            </span>
          )}
        </Button>

        {error && (
          <button
            onClick={handleRequest}
            className="mt-3 text-white/40 text-xs underline"
          >
            إعادة المحاولة
          </button>
        )}
      </motion.div>
    </div>
  );
}