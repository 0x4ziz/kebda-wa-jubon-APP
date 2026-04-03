import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

const LOGO_URL = "https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/69a200f7a92587b0d951c2b0/2796c6ee8_logo-short.png";

export default function SplashScreen({ onFinish }) {
  useEffect(() => {
    // Keep body yellow during splash to avoid black flash
    document.body.classList.remove('app-ready');
    const timer = setTimeout(onFinish, 4800);
    return () => clearTimeout(timer);
  }, [onFinish]);

  // Sequence: spin in → bounce twice → pause → bounce twice again
  const logoAnimation = {
    initial: { scale: 0, rotate: -270, opacity: 0 },
    animate: {
      scale:   [0,    1.2,  1,    1,    1.08, 1,    1,    1.08, 1,    1],
      rotate:  [-270, 10,   0,    0,    0,    0,    0,    0,    0,    0],
      y:       [0,    0,    0,   -28,   0,   -14,   0,   -28,   0,   -14],
      opacity: [0,    1,    1,    1,    1,    1,    1,    1,    1,    1],
    },
    transition: {
      duration: 4,
      delay: 0.2,
      times:   [0,  0.15, 0.25, 0.38, 0.48, 0.56, 0.64, 0.77, 0.87, 1],
      ease: 'easeInOut',
    },
  };

  return (
    <motion.div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden"
      style={{ backgroundColor: '#f5eb32' }}
      exit={{ opacity: 0, scale: 1.06 }}
      transition={{ duration: 0.45 }}
    >
      {/* Pulsing bg glow */}
      <motion.div
        className="absolute w-[500px] h-[500px] rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(0,0,0,0.06) 0%, transparent 70%)' }}
        animate={{ scale: [0.9, 1.15, 0.9] }}
        transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Logo - Only shown during splash */}
      <div className="relative">
        {/* Ripple rings burst after spin-in */}
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className="absolute inset-0 rounded-full border-2 border-black/20"
            initial={{ scale: 1, opacity: 0 }}
            animate={{ scale: [1, 2.2 + i * 0.3], opacity: [0.6, 0] }}
            transition={{
              duration: 1.2,
              delay: 1.0 + i * 0.22,
              ease: 'easeOut',
            }}
          />
        ))}

        <motion.img
          src={LOGO_URL}
          alt="logo"
          className="w-48 h-48 object-contain relative z-10 drop-shadow-2xl"
          {...logoAnimation}
        />
      </div>

      {/* Tagline fades in after bounce */}
      <motion.p
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 2.6, duration: 0.6 }}
        className="text-black/55 text-base mt-10 font-medium tracking-wide"
      >
        طعم أصيل .. بزيت الزيتون الطبيعي
      </motion.p>

      {/* Loading dots */}
      <motion.div
        className="mt-8 flex gap-2"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 3 }}
      >
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className="w-2.5 h-2.5 rounded-full bg-black/35"
            animate={{ scale: [1, 1.7, 1], opacity: [0.3, 1, 0.3] }}
            transition={{ duration: 0.85, repeat: Infinity, delay: i * 0.22 }}
          />
        ))}
      </motion.div>
    </motion.div>
  );
}