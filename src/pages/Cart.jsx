import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Link, useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingCart, Trash2, MessageSquare, MapPin, Phone, CreditCard, Banknote, Wallet } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import CartItem from '../components/cart/CartItem';
import BranchSelector from '../components/cart/BranchSelector';
import { toast } from 'sonner';
import { useLanguage } from '@/lib/languageContext';

export default function Cart() {
  const navigate = useNavigate();
  const { lang } = useLanguage();
  const [cart, setCart] = useState([]);
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedBranch, setSelectedBranch] = useState(() => {
    const saved = sessionStorage.getItem('selectedMenuBranch');
    return saved ? JSON.parse(saved) : null;
  });
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [showPhoneModal, setShowPhoneModal] = useState(false);
  const [phoneInput, setPhoneInput] = useState('');
  const [savingPhone, setSavingPhone] = useState(false);

  const getGuest = () => {
    try { return JSON.parse(localStorage.getItem('guestUser') || '{}'); } catch { return {}; }
  };

  useEffect(() => {
    setCart(JSON.parse(localStorage.getItem('cart') || '[]'));
  }, []);

  const updateCart = (newCart) => {
    setCart(newCart);
    localStorage.setItem('cart', JSON.stringify(newCart));
    window.dispatchEvent(new Event('cartUpdated'));
  };

  const increase = (itemId) => {
    updateCart(cart.map(c => c.item_id === itemId ? { ...c, quantity: c.quantity + 1 } : c));
  };

  const decrease = (itemId) => {
    updateCart(cart.map(c => c.item_id === itemId ? { ...c, quantity: Math.max(1, c.quantity - 1) } : c));
  };

  const remove = (itemId) => {
    const newCart = cart.filter(c => c.item_id !== itemId);
    if (newCart.length === 0) sessionStorage.removeItem('selectedMenuBranch');
    updateCart(newCart);
  };

  const clearCart = () => {
    updateCart([]);
    sessionStorage.removeItem('selectedMenuBranch');
  };

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const total = subtotal;

  const handleSavePhone = () => {
    if (!phoneInput.trim()) return;
    setSavingPhone(true);
    const guest = getGuest();
    const updated = { ...guest, phone: phoneInput.trim() };
    localStorage.setItem('guestUser', JSON.stringify(updated));
    setSavingPhone(false);
    setShowPhoneModal(false);
    toast.success('تم حفظ رقم الجوال');
    setTimeout(() => submitOrder(updated), 100);
  };

  const submitOrder = async (guest) => {
    setIsSubmitting(true);
    const orderNumber = 'ORD-' + Date.now().toString(36).toUpperCase();
    await base44.entities.Order.create({
      order_number: orderNumber,
      customer_name: guest.name || 'عميل',
      customer_phone: guest.phone || '',
      items: cart.map(c => ({
        item_id: c.item_id,
        name_ar: c.name_ar,
        quantity: c.quantity,
        price: c.price,
        additions: c.additions || [],
      })),
      subtotal,
      delivery_fee: 0,
      total,
      status: 'new',
      branch_id: selectedBranch.id,
      branch_name: selectedBranch.name_ar,
      notes,
      payment_method: paymentMethod,
      order_type: 'pickup',
    });
    clearCart();
    setIsSubmitting(false);
    toast.success('تم إرسال طلبك بنجاح! 🎉');
    navigate(createPageUrl('Orders'));
  };

  const handleCheckout = async () => {
    if (!selectedBranch) {
      toast.error('يرجى اختيار الفرع.');
      return;
    }
    const guest = getGuest();
    if (!guest.phone) {
      setShowPhoneModal(true);
      return;
    }
    await submitOrder(guest);
  };

  useEffect(() => {
    if (cart.length > 0 && !isSubmitting) {
      const timer = setTimeout(() => {
        toast.info("لا تنسى تكمل طلبك 👀", { description: "وعليك بالعافية ❤️" });
      }, 30000);
      return () => clearTimeout(timer);
    }
  }, [cart, isSubmitting]);

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50/50 flex flex-col items-center justify-center px-5 pb-24">
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center">
          <div className="w-24 h-24 bg-orange-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <ShoppingCart className="w-10 h-10 text-orange-300" />
          </div>
          <h2 className="font-bold text-xl text-gray-900 mb-1">{lang === 'en' ? 'Your cart is empty' : 'السلة فارغة'}</h2>
          <p className="text-gray-400 text-sm mb-6">{lang === 'en' ? 'Add your favourite meals from the menu' : 'أضف وجباتك المفضلة من القائمة'}</p>
          <Link to={createPageUrl('Menu')}>
            <Button className="bg-orange-500 hover:bg-orange-600 rounded-xl px-8">{lang === 'en' ? 'Browse Menu' : 'تصفح القائمة'}</Button>
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50/50 pb-52">
      {/* Phone Modal */}
      <AnimatePresence>
        {showPhoneModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center px-5"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl p-6 w-full max-w-sm shadow-2xl"
            >
              <div className="flex flex-col items-center mb-5">
                <div className="w-14 h-14 bg-orange-50 rounded-full flex items-center justify-center mb-3">
                  <Phone className="w-7 h-7 text-orange-500" />
                </div>
                <h2 className="font-extrabold text-lg text-gray-900">{lang === 'en' ? 'Enter your phone number' : 'أدخل رقم جوالك'}</h2>
                <p className="text-gray-400 text-sm mt-1 text-center">{lang === 'en' ? 'We need your number to contact you about your order' : 'نحتاج رقمك للتواصل معك بشأن طلبك'}</p>
              </div>
              <Input
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
                placeholder="05xxxxxxxx"
                dir="ltr"
                className="text-center text-base rounded-xl mb-4 h-12 bg-white"
                style={{ color: '#111' }}
                maxLength={10}
              />
              <Button
                onClick={handleSavePhone}
                disabled={!phoneInput.trim() || savingPhone}
                className="w-full bg-orange-500 hover:bg-orange-600 rounded-xl h-12 font-bold text-base"
              >
                {savingPhone ? (lang === 'en' ? 'Saving...' : 'جاري الحفظ...') : (lang === 'en' ? 'Save & Continue' : 'حفظ ومتابعة')}
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="sticky top-0 z-30 glass-effect px-5 pt-5 pb-3 border-b border-gray-100">
        <div className="flex items-center justify-between">
          <h1 className="font-extrabold text-xl text-gray-900">{lang === 'en' ? 'Cart' : 'السلة'}</h1>
          <button onClick={clearCart} className="text-red-400 text-xs font-medium flex items-center gap-1">
              <Trash2 className="w-3 h-3" /> {lang === 'en' ? 'Clear All' : 'مسح الكل'}
          </button>
        </div>
      </div>

      {/* Branch Selector */}
      <div className="px-5 mt-4">
        <BranchSelector selectedBranch={selectedBranch} onBranchSelect={setSelectedBranch} />
      </div>

      {/* Items */}
      <div className="px-5 mt-4 space-y-3">
        <AnimatePresence>
          {cart.map((item) => (
            <CartItem key={item.item_id} item={item} onIncrease={increase} onDecrease={decrease} onRemove={remove} />
          ))}
        </AnimatePresence>
      </div>

      {/* Payment Method */}
      <div className="px-5 mt-4">
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-50">
          <div className="flex items-center gap-2 mb-3">
            <CreditCard className="w-4 h-4 text-gray-400" />
            <span className="text-sm font-bold text-gray-700">{lang === 'en' ? 'Payment Method' : 'طريقة الدفع'}</span>
          </div>
          <div className="space-y-2">
            {/* Cash */}
            <button
              onClick={() => setPaymentMethod('cash')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border-2 transition-all ${paymentMethod === 'cash' ? 'border-orange-500 bg-orange-50' : 'border-gray-100 bg-gray-50'}`}
            >
              <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${paymentMethod === 'cash' ? 'border-orange-500' : 'border-gray-300'}`}>
                {paymentMethod === 'cash' && <div className="w-2.5 h-2.5 rounded-full bg-orange-500" />}
              </div>
              <Banknote className="w-5 h-5 text-gray-500" />
              <span className={`font-medium text-sm ${paymentMethod === 'cash' ? 'text-orange-700' : 'text-gray-700'}`}>{lang === 'en' ? 'Cash on Pickup' : 'الدفع عند الاستلام'}</span>
            </button>

            {/* Mada */}
            <button
              onClick={() => setPaymentMethod('mada')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border-2 transition-all ${paymentMethod === 'mada' ? 'border-orange-500 bg-orange-50' : 'border-gray-100 bg-gray-50'}`}
            >
              <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${paymentMethod === 'mada' ? 'border-orange-500' : 'border-gray-300'}`}>
                {paymentMethod === 'mada' && <div className="w-2.5 h-2.5 rounded-full bg-orange-500" />}
              </div>
              <Wallet className="w-5 h-5 text-gray-500" />
              <span className={`font-medium text-sm ${paymentMethod === 'mada' ? 'text-orange-700' : 'text-gray-700'}`}>مدى</span>
            </button>

            {/* Apple Pay */}
            <button
              onClick={() => setPaymentMethod('apple_pay')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border-2 transition-all ${paymentMethod === 'apple_pay' ? 'border-orange-500 bg-orange-50' : 'border-gray-100 bg-gray-50'}`}
            >
              <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${paymentMethod === 'apple_pay' ? 'border-orange-500' : 'border-gray-300'}`}>
                {paymentMethod === 'apple_pay' && <div className="w-2.5 h-2.5 rounded-full bg-orange-500" />}
              </div>
              <span className="text-base font-bold text-gray-700"></span>
              <span className={`font-medium text-sm ${paymentMethod === 'apple_pay' ? 'text-orange-700' : 'text-gray-700'}`}>Apple Pay</span>
            </button>
          </div>
        </div>
      </div>

      {/* Notes */}
      <div className="px-5 mt-4">
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-50">
          <div className="flex items-center gap-2 mb-1">
            <MessageSquare className="w-4 h-4 text-orange-400" />
            <span className="text-sm font-bold text-gray-800">{lang === 'en' ? 'Any special request?' : 'هل عندك طلب خاص؟'}</span>
          </div>
          <p className="text-xs text-gray-400 mb-3 pr-6">{lang === 'en' ? 'e.g. no onions, extra sauce, well done...' : 'مثال: بدون بصل، صوص إضافي، مدة أطول...'}</p>
          <Textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={lang === 'en' ? 'Write your request here...' : 'اكتب طلبك هنا...'}
            className="text-right resize-none border-gray-200 rounded-xl text-sm"
            style={{ color: '#111' }}
            rows={3}
          />
        </div>
      </div>

      {/* Summary & Checkout */}
      <div className="fixed bottom-16 left-0 right-0 z-30 px-5 pb-3">
        <div className="bg-white rounded-2xl p-4 shadow-xl border border-gray-100">
          <div className="space-y-2 mb-3">
            <div className="flex justify-between text-sm">
              <span className="text-gray-900 font-medium">{subtotal.toFixed(2)} ر.س</span>
              <span className="text-gray-500">{lang === 'en' ? 'Subtotal' : 'المجموع الفرعي'}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-orange-500 font-medium flex items-center gap-1">
                <MapPin className="w-3 h-3" /> {lang === 'en' ? 'Branch Pickup' : 'استلام من الفرع'}
              </span>
              <span className="text-gray-500">{lang === 'en' ? 'Pickup Method' : 'طريقة الاستلام'}</span>
            </div>
            <div className="border-t border-gray-100 pt-2 flex justify-between">
              <span className="text-orange-600 font-extrabold text-lg">{total.toFixed(2)} {lang === 'en' ? 'SAR' : 'ر.س'}</span>
              <span className="font-bold text-gray-900">{lang === 'en' ? 'Total' : 'الإجمالي'}</span>
            </div>
          </div>
          <Button
            onClick={handleCheckout}
            disabled={isSubmitting || !selectedBranch}
            className="w-full bg-orange-500 hover:bg-orange-600 rounded-xl h-12 text-base font-bold shadow-lg shadow-orange-200"
          >
            {isSubmitting ? (
              <span className="flex items-center gap-2">
                <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }} className="w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
                {lang === 'en' ? 'Placing Order...' : 'جاري الإرسال...'}
              </span>
            ) : (lang === 'en' ? 'Place Order' : 'تأكيد الطلب')}
          </Button>
        </div>
      </div>
    </div>
  );
}