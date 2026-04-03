import React, { useState, useEffect } from 'react';
import { Toaster } from 'sonner';
import { AnimatePresence, motion } from 'framer-motion';
import BottomNav from './components/BottomNav';
import PhoneVerificationGate from './components/PhoneVerificationGate';
import PushNotificationService from './components/PushNotificationService';
import NotificationSetupService from './components/NotificationSetupService';
import PushNotificationHandler from './components/PushNotificationHandler';
import { base44 } from '@/api/base44Client';
import { createPageUrl } from '@/utils';
import { useNavigate, useLocation } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { LanguageProvider, useLanguage } from '@/lib/languageContext';
import LanguageSelector from './components/LanguageSelector';
import BranchPickerGate from './components/menu/BranchPickerGate';
import SplashScreen from './components/SplashScreen';

// Set root background color before React renders
document.documentElement.style.background = '#FFFFFF';
document.body.style.background = '#FFFFFF';
document.body.style.margin = '0';
document.body.style.padding = '0';

// Dark mode: apply .dark class based on system preference
if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
  document.documentElement.classList.add('dark');
}
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
  document.documentElement.classList.toggle('dark', e.matches);
});

const PAGES_WITHOUT_NAV = ['BranchDashboard'];
const PAGES_WITHOUT_LOCATION = ['BranchDashboard'];
const PROTECTED_PAGES = [];
const PAGES_WITHOUT_BACK = ['Home', 'Menu', 'Cart', 'Profile'];

function LayoutInner({ children, currentPageName }) {
  const { isSelected } = useLanguage();
  const [splashDone, setSplashDone] = useState(() => !!sessionStorage.getItem('splashShown'));
  const [branchPicked, setBranchPicked] = useState(() => !!sessionStorage.getItem('selectedMenuBranch'));

  const isAdminPage = currentPageName?.startsWith('admin') || currentPageName === 'AdminLogin' || currentPageName === 'BranchDashboard';

  // Step 1: Splash Screen (once per session)
  if (!splashDone && !isAdminPage) {
    return (
      <AnimatePresence>
        <SplashScreen onFinish={() => {
          sessionStorage.setItem('splashShown', '1');
          setSplashDone(true);
        }} />
      </AnimatePresence>
    );
  }

  // Step 2: Language selection (once per session)
  if (!isSelected && !isAdminPage) {
    return <LanguageSelector />;
  }

  // Step 3: Main app (branch selection moved to cart/add-to-cart flow)
  return <LayoutContent children={children} currentPageName={currentPageName} />;
}

export default function Layout({ children, currentPageName }) {
  return (
    <LanguageProvider>
      <LayoutInner children={children} currentPageName={currentPageName} />
    </LanguageProvider>
  );
}

function LayoutContent({ children, currentPageName }) {
  const { lang } = useLanguage();
  const [cartCount, setCartCount] = useState(0);
  const [guestVerified, setGuestVerified] = useState(() => !!localStorage.getItem('guestUser'));
  const [authReady, setAuthReady] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!PROTECTED_PAGES.includes(currentPageName)) {
      setAuthReady(true);
      return;
    }
    setAuthReady(false);
    base44.auth.isAuthenticated().then((auth) => {
      if (!auth) {
        base44.auth.redirectToLogin(createPageUrl(currentPageName));
      } else {
        setAuthReady(true);
      }
    });
  }, [currentPageName]);

  useEffect(() => {
    const updateCount = () => {
      const cart = JSON.parse(localStorage.getItem('cart') || '[]');
      setCartCount(cart.reduce((sum, item) => sum + item.quantity, 0));
    };
    updateCount();
    window.addEventListener('cartUpdated', updateCount);
    window.addEventListener('storage', updateCount);
    return () => {
      window.removeEventListener('cartUpdated', updateCount);
      window.removeEventListener('storage', updateCount);
    };
  }, []);

  const hideNav = PAGES_WITHOUT_NAV.includes(currentPageName);
  const skipLocation = PAGES_WITHOUT_LOCATION.includes(currentPageName);
  const isProtected = PROTECTED_PAGES.includes(currentPageName);
  const showBack = !PAGES_WITHOUT_BACK.includes(currentPageName);

  return (
    <div className="min-h-screen">
      <NotificationSetupService />
      <PushNotificationService />
      <PushNotificationHandler />
      <AnimatePresence>
        {!skipLocation && !guestVerified && (
          <PhoneVerificationGate onVerified={() => setGuestVerified(true)} />
        )}
      </AnimatePresence>

      

      {showBack && (
        <button
          onClick={() => navigate(-1)}
          className="fixed top-4 right-4 z-50 flex items-center gap-1 bg-white/90 backdrop-blur-sm shadow-md rounded-full px-3 py-1.5 text-sm font-medium text-gray-700 border border-gray-100"
          style={{ userSelect: 'none' }}
        >
          <ChevronRight className="w-4 h-4" />
          {lang === 'en' ? 'Back' : 'رجوع'}
        </button>
      )}

      <AnimatePresence mode="wait">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15, ease: 'easeOut' }}
          style={{ minHeight: '100vh' }}
        >
          {(!isProtected || authReady) && children}
        </motion.div>
      </AnimatePresence>

      {!hideNav && <BottomNav currentPage={currentPageName} cartCount={cartCount} />}
      <Toaster position="top-center" richColors />
    </div>
  );
}