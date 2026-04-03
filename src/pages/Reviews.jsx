import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, Flag, MessageSquare, CheckCircle, ChevronDown, ChevronUp, AlertTriangle, Search } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { useLanguage } from '@/lib/languageContext';

const StarDisplay = ({ rating }) => (
  <div className="flex gap-0.5">
    {[1, 2, 3, 4, 5].map(s => (
      <Star key={s} className={`w-3.5 h-3.5 ${s <= rating ? 'fill-orange-400 text-orange-400' : 'text-gray-200'}`} />
    ))}
  </div>
);

export default function Reviews() {
  const queryClient = useQueryClient();
  const { lang } = useLanguage();
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [replyId, setReplyId] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [expandedId, setExpandedId] = useState(null);

  const { data: reviews = [], isLoading } = useQuery({
    queryKey: ['reviews'],
    queryFn: () => base44.entities.Review.list('-created_date', 100),
  });

  const replyMutation = useMutation({
    mutationFn: ({ id, reply }) => base44.entities.Review.update(id, { admin_reply: reply }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviews'] });
      toast.success(lang === 'en' ? 'Reply sent' : 'تم إرسال الرد');
      setReplyId(null);
      setReplyText('');
    },
  });

  const flagMutation = useMutation({
    mutationFn: ({ id, flagged }) => base44.entities.Review.update(id, { is_flagged: flagged }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['reviews'] }),
  });

  const FILTERS = lang === 'en' ? [
    { value: 'all', label: 'All' },
    { value: 'flagged', label: 'Negative' },
    { value: 'unanswered', label: 'No Reply' },
    { value: '5', label: '⭐ 5 Stars' },
    { value: '1', label: '⭐ 1 Star' },
  ] : [
    { value: 'all', label: 'الكل' },
    { value: 'flagged', label: 'سلبية' },
    { value: 'unanswered', label: 'بدون رد' },
    { value: '5', label: '⭐ 5 نجوم' },
    { value: '1', label: '⭐ 1 نجمة' },
  ];

  const filtered = reviews.filter(r => {
    const q = search.trim().toLowerCase();
    const matchSearch = !q ||
      (r.customer_name || '').toLowerCase().includes(q) ||
      (r.branch_name || '').toLowerCase().includes(q) ||
      (r.order_number || '').toLowerCase().includes(q);
    const matchFilter =
      filter === 'all' ? true :
      filter === 'flagged' ? r.is_flagged :
      filter === 'unanswered' ? !r.admin_reply :
      String(r.rating) === filter;
    return matchSearch && matchFilter;
  });

  const avg = reviews.length ? (reviews.reduce((s, r) => s + (r.rating || 0), 0) / reviews.length).toFixed(1) : '0.0';
  const flaggedCount = reviews.filter(r => r.is_flagged).length;

  return (
    <div className="min-h-screen bg-gray-50/50 pb-10">
      {/* Header */}
      <div className="sticky top-0 z-30 glass-effect px-5 pt-5 pb-3 border-b border-gray-100 space-y-3">
        <div className="flex items-center justify-between">
          <h1 className="font-extrabold text-xl text-gray-900">{lang === 'en' ? 'Customer Reviews' : 'تقييمات العملاء'}</h1>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 bg-orange-50 rounded-full px-3 py-1">
              <Star className="w-3.5 h-3.5 fill-orange-400 text-orange-400" />
              <span className="text-sm font-bold text-orange-600">{avg}</span>
            </div>
            {flaggedCount > 0 && (
              <div className="flex items-center gap-1 bg-red-50 rounded-full px-3 py-1">
                <AlertTriangle className="w-3.5 h-3.5 text-red-500" />
                <span className="text-sm font-bold text-red-500">{flaggedCount}</span>
              </div>
            )}
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder={lang === 'en' ? 'Search by customer name or branch...' : 'ابحث باسم العميل أو الفرع...'}
            className="w-full pr-9 pl-4 h-9 rounded-xl border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-orange-300 text-right"
            dir={lang === 'en' ? 'ltr' : 'rtl'}
          />
        </div>

        {/* Filters */}
        <div className="flex gap-2 overflow-x-auto pb-0.5 no-scrollbar">
          {FILTERS.map(f => (
            <button
              key={f.value}
              onClick={() => setFilter(f.value)}
              className={`flex-shrink-0 px-3 py-1 rounded-full text-xs font-medium transition-all ${
                filter === f.value ? 'bg-orange-500 text-white' : 'bg-white text-gray-600 border border-gray-200'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="px-5 mt-4 space-y-3">
        {isLoading ? (
          [...Array(4)].map((_, i) => <div key={i} className="bg-white rounded-2xl h-28 animate-pulse" />)
        ) : filtered.length === 0 ? (
          <div className="text-center py-16">
            <Star className="w-10 h-10 text-gray-200 mx-auto mb-3" />
            <p className="text-gray-400 text-sm">{lang === 'en' ? 'No reviews found' : 'لا توجد تقييمات'}</p>
          </div>
        ) : (
          <AnimatePresence>
            {filtered.map((review, i) => (
              <motion.div
                key={review.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className={`bg-white rounded-2xl p-4 shadow-sm border ${review.is_flagged ? 'border-red-200' : 'border-gray-50'}`}
              >
                {/* Top row */}
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="font-bold text-sm text-gray-800">{review.customer_name || (lang === 'en' ? 'Customer' : 'عميل')}</p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {review.branch_name} • #{review.order_number}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <StarDisplay rating={review.rating} />
                    <span className="text-xs text-gray-300">
                      {review.created_date ? format(new Date(review.created_date), 'yyyy/MM/dd') : ''}
                    </span>
                  </div>
                </div>

                {/* Comment */}
                {review.comment && (
                  <p className="text-sm text-gray-600 bg-gray-50 rounded-xl px-3 py-2 mb-2" dir="rtl">
                    {review.comment}
                  </p>
                )}

                {/* Admin reply */}
                {review.admin_reply && (
                  <div className="bg-orange-50 border border-orange-100 rounded-xl px-3 py-2 mb-2">
                    <p className="text-xs font-semibold text-orange-700 mb-0.5">{lang === 'en' ? 'Admin Reply:' : 'رد الإدارة:'}</p>
                    <p className="text-xs text-gray-700" dir="rtl">{review.admin_reply}</p>
                  </div>
                )}

                {/* Actions */}
                <div className="flex gap-2 mt-2">
                  <button
                    onClick={() => { setReplyId(replyId === review.id ? null : review.id); setReplyText(review.admin_reply || ''); }}
                    className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50"
                  >
                    <MessageSquare className="w-3 h-3" />
                    {review.admin_reply ? (lang === 'en' ? 'Edit Reply' : 'تعديل الرد') : (lang === 'en' ? 'Reply' : 'رد')}
                  </button>
                </div>

                {/* Reply form */}
                <AnimatePresence>
                  {replyId === review.id && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mt-3 overflow-hidden"
                    >
                      <textarea
                        value={replyText}
                        onChange={e => setReplyText(e.target.value)}
                        placeholder={lang === 'en' ? 'Write your reply here...' : 'اكتب ردك هنا...'}
                        dir={lang === 'en' ? 'ltr' : 'rtl'}
                        rows={2}
                        className="w-full text-sm border border-gray-200 rounded-xl px-3 py-2 resize-none focus:outline-none focus:ring-2 focus:ring-orange-300"
                      />
                      <div className="flex gap-2 mt-2">
                        <button
                          onClick={() => replyMutation.mutate({ id: review.id, reply: replyText })}
                          disabled={!replyText.trim()}
                          className="flex-1 bg-orange-500 text-white text-sm font-semibold rounded-xl py-2 disabled:opacity-50"
                        >
                          <CheckCircle className="w-3.5 h-3.5 inline ml-1" />
                          {lang === 'en' ? 'Save Reply' : 'حفظ الرد'}
                        </button>
                        <button onClick={() => setReplyId(null)} className="px-4 text-sm text-gray-500 border border-gray-200 rounded-xl">
                          {lang === 'en' ? 'Cancel' : 'إلغاء'}
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}