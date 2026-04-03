import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Star } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';
import { useLanguage } from '@/lib/languageContext';

export default function ReviewForm({ order, onClose, onSubmitted }) {
  const { lang } = useLanguage();
  const [rating, setRating] = useState(0);
  const [hovered, setHovered] = useState(0);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!rating) return;
    setLoading(true);
    const user = await base44.auth.me();
    await base44.entities.Review.create({
      order_id: order.id,
      order_number: order.order_number,
      branch_id: order.branch_id,
      branch_name: order.branch_name,
      customer_name: order.customer_name,
      customer_email: user.email,
      rating,
      comment,
      is_flagged: rating <= 2,
    });
    setLoading(false);
    toast.success('شكراً على تقييمك!');
    onSubmitted?.();
    onClose?.();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl border border-gray-100 p-4 mt-3 shadow-sm"
    >
      <p className="text-sm font-bold text-gray-800 mb-3 text-center">{lang === 'en' ? 'Rate your experience' : 'قيّم تجربتك'}</p>

      {/* Stars */}
      <div className="flex justify-center gap-1 mb-3">
        {[1, 2, 3, 4, 5].map((s) => (
          <button
            key={s}
            onMouseEnter={() => setHovered(s)}
            onMouseLeave={() => setHovered(0)}
            onClick={() => setRating(s)}
            className="transition-transform hover:scale-110"
          >
            <Star
              className={`w-8 h-8 ${
                s <= (hovered || rating)
                  ? 'fill-orange-400 text-orange-400'
                  : 'text-gray-200'
              }`}
            />
          </button>
        ))}
      </div>

      <textarea
        value={comment}
        onChange={e => setComment(e.target.value)}
        placeholder={lang === 'en' ? 'Write your comment (optional)...' : 'اكتب تعليقك (اختياري)...'}
        dir="rtl"
        rows={2}
        className="w-full text-sm border border-gray-200 rounded-xl px-3 py-2 resize-none focus:outline-none focus:ring-2 focus:ring-orange-300 text-gray-900 bg-white"
        style={{ color: '#111' }}
      />

      <div className="flex gap-2 mt-3">
        <button
          onClick={handleSubmit}
          disabled={!rating || loading}
          className="flex-1 bg-orange-500 text-white text-sm font-semibold rounded-xl py-2 disabled:opacity-50"
        >
          {loading ? (lang === 'en' ? 'Submitting...' : 'جاري الإرسال...') : (lang === 'en' ? 'Submit Review' : 'إرسال التقييم')}
        </button>
        <button onClick={onClose} className="px-4 py-2 text-sm text-gray-500 border border-gray-200 rounded-xl">
          {lang === 'en' ? 'Later' : 'لاحقاً'}
        </button>
      </div>
    </motion.div>
  );
}