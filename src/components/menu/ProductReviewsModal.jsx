import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Star } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

export default function ProductReviewsModal({ item, onClose }) {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [eligibleOrder, setEligibleOrder] = useState(null);
  const [alreadyReviewed, setAlreadyReviewed] = useState(false);
  const [user, setUser] = useState(null);
  const queryClient = useQueryClient();

  // Get current user
  useEffect(() => {
    base44.auth.me().then(u => setUser(u)).catch(() => setUser(null));
  }, []);

  // Fetch reviews for this item
  const { data: reviews = [] } = useQuery({
    queryKey: ['productReviews', item.id],
    queryFn: () => base44.entities.ProductReview.filter({ item_id: item.id }, '-created_date', 50),
  });

  // Check if current user bought this item and hasn't reviewed it yet
  useEffect(() => {
    if (!user) return;
    base44.entities.Order.filter({ created_by: user.email }, '-created_date', 50).then(orders => {
      const purchased = orders.find(o =>
        o.items?.some(i => i.item_id === item.id) &&
        ['delivered', 'ready', 'confirmed', 'preparing'].includes(o.status)
      );
      if (purchased) {
        const alreadyDone = reviews.some(r => r.order_id === purchased.id && r.created_by === user.email);
        setAlreadyReviewed(alreadyDone);
        setEligibleOrder(purchased);
      }
    });
  }, [user, reviews, item.id]);

  const avgRating = reviews.length ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1) : null;

  const { mutate: submitReview, isPending } = useMutation({
    mutationFn: () => base44.entities.ProductReview.create({
      item_id: item.id,
      item_name_ar: item.name_ar,
      customer_name: user?.full_name || 'عميل',
      customer_email: user?.email,
      rating,
      comment,
      order_id: eligibleOrder.id,
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['productReviews', item.id] });
      toast.success('شكراً على تقييمك!');
      setAlreadyReviewed(true);
      setRating(0);
      setComment('');
    },
  });

  const canSubmit = rating > 0 && eligibleOrder && !alreadyReviewed;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-black/50 flex items-end justify-center"
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        <motion.div
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="w-full max-w-lg bg-white rounded-t-3xl px-5 pt-4 pb-8 max-h-[85vh] flex flex-col"
        >
          {/* Handle */}
          <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mb-4" />

          {/* Header */}
          <div className="flex items-center justify-between mb-1">
            <h2 className="font-extrabold text-lg text-gray-900">تقييمات {item.name_ar}</h2>
            <button onClick={onClose} className="p-1.5 rounded-full bg-gray-100">
              <X className="w-4 h-4 text-gray-500" />
            </button>
          </div>

          {avgRating && (
            <div className="flex items-center gap-1 mb-4">
              <Star className="w-4 h-4 fill-orange-400 text-orange-400" />
              <span className="font-bold text-gray-800">{avgRating}</span>
              <span className="text-xs text-gray-400">({reviews.length} تقييم)</span>
            </div>
          )}

          <div className="overflow-y-auto flex-1 space-y-4 mb-4">
            {/* Add review form – only if eligible */}
            {eligibleOrder && !alreadyReviewed && (
              <div className="bg-orange-50 rounded-2xl p-4 border border-orange-100">
                <p className="text-sm font-bold text-gray-700 mb-2">أضف تقييمك</p>
                {/* Stars */}
                <div className="flex gap-1 mb-3 justify-center">
                  {[1,2,3,4,5].map(s => (
                    <button
                      key={s}
                      onMouseEnter={() => setHoverRating(s)}
                      onMouseLeave={() => setHoverRating(0)}
                      onClick={() => setRating(s)}
                    >
                      <Star
                        className={`w-8 h-8 transition-colors ${
                          s <= (hoverRating || rating)
                            ? 'fill-orange-400 text-orange-400'
                            : 'text-gray-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
                <textarea
                  value={comment}
                  onChange={e => setComment(e.target.value)}
                  placeholder="اكتب تعليقك هنا (اختياري)..."
                  className="w-full border border-gray-200 rounded-xl p-3 text-sm resize-none h-20 focus:outline-none focus:border-orange-300"
                />
                <Button
                  onClick={() => submitReview()}
                  disabled={!canSubmit || isPending}
                  className="w-full mt-2 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl"
                >
                  {isPending ? 'جاري الإرسال...' : 'إرسال التقييم'}
                </Button>
              </div>
            )}

            {alreadyReviewed && (
              <div className="bg-green-50 rounded-2xl p-3 text-center text-sm text-green-700 font-medium border border-green-100">
                ✅ لقد قمت بتقييم هذا المنتج مسبقاً
              </div>
            )}

            {!user && (
              <div className="bg-gray-50 rounded-2xl p-3 text-center text-sm text-gray-500 border border-gray-100">
                سجّل دخولك لإضافة تقييم
              </div>
            )}

            {eligibleOrder === null && user && !alreadyReviewed && (
              <div className="bg-gray-50 rounded-2xl p-3 text-center text-sm text-gray-400 border border-gray-100">
                يمكن التقييم فقط بعد شراء هذا المنتج
              </div>
            )}

            {/* Reviews list */}
            {reviews.length === 0 ? (
              <p className="text-center text-gray-400 text-sm py-4">لا توجد تقييمات بعد</p>
            ) : (
              reviews.map(r => (
                <div key={r.id} className="bg-white border border-gray-100 rounded-2xl p-3 shadow-sm">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-sm text-gray-800">{r.customer_name || 'عميل'}</span>
                    <div className="flex gap-0.5">
                      {[1,2,3,4,5].map(s => (
                        <Star key={s} className={`w-3.5 h-3.5 ${s <= r.rating ? 'fill-orange-400 text-orange-400' : 'text-gray-200'}`} />
                      ))}
                    </div>
                  </div>
                  {r.comment && <p className="text-sm text-gray-600">{r.comment}</p>}
                </div>
              ))
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}