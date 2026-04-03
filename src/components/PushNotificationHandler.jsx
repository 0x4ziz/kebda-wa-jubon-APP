import { useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';

/**
 * Component that polls for push notifications from the app
 * Displays notifications to customers when their order status changes
 */
export default function PushNotificationHandler() {
  useEffect(() => {
    const checkForNotifications = async () => {
      try {
        // Get the customer phone from the active user
        let customerPhone = null;
        
        try {
          const user = await base44.auth.me();
          customerPhone = user?.phone;
        } catch {
          const guestUser = localStorage.getItem('guestUser');
          if (guestUser) {
            try {
              const parsed = JSON.parse(guestUser);
              customerPhone = parsed.phone;
            } catch {}
          }
        }

        if (!customerPhone) return;

        // Normalize phone to standard format
        let normalizedPhone = customerPhone;
        if (customerPhone.match(/^05\d{8}$/)) {
          normalizedPhone = '+966' + customerPhone.slice(1);
        } else if (customerPhone.match(/^\d{9}$/)) {
          normalizedPhone = '+966' + customerPhone;
        }

        // Get unsent notifications for this customer
        const userNotifications = await base44.entities.PushNotification.filter(
          { customer_phone: normalizedPhone, is_sent: false },
          '-created_date',
          100
        );

        for (const notif of userNotifications) {
          // Show in-app toast notification
          toast.success('تحديث الطلب 🔔', { 
            description: notif.message,
            duration: 5000,
          });

          // Play sound
          try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            oscillator.frequency.value = 800;
            gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.2);
          } catch (e) {}

          // Mark as sent
          await base44.entities.PushNotification.update(notif.id, {
            is_sent: true,
          });

          console.log('[PushNotificationHandler] Notification shown:', notif.id);
        }
      } catch (error) {
        console.error('[PushNotificationHandler] Error:', error);
      }
    };

    // Check immediately
    checkForNotifications();

    // Then check every 3 seconds
    const interval = setInterval(checkForNotifications, 3000);

    return () => clearInterval(interval);
  }, []);

  return null;
}