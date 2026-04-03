import { useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';

export default function PushNotificationService() {
  useEffect(() => {
    const checkNotifications = async () => {
      try {
        const user = await base44.auth.me();
        if (!user?.phone) return;

        // Poll for new notifications
        const notifications = await base44.entities.PushNotification.filter(
          { customer_phone: user.phone, is_sent: false },
          '-created_date',
          10
        );

        for (const notification of notifications) {
          // Show toast notification
          toast.info(notification.message, {
            duration: 5000,
            position: 'top-center',
          });

          // Request permission and send notification
          if ('Notification' in window && Notification.permission === 'granted') {
            new Notification('مطعم كبدة وجبن', {
              body: notification.message,
              icon: 'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/user_69a1fe7774d03ee5868af916/0a74fced6_logo.png',
              badge: 'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/user_69a1fe7774d03ee5868af916/0a74fced6_logo.png',
            });
          }

          // Mark as sent
          await base44.entities.PushNotification.update(notification.id, { is_sent: true });
        }
      } catch (error) {
        console.error('Notification check error:', error);
      }
    };

    // Request notification permission
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }

    // Check for notifications every 5 seconds
    const interval = setInterval(checkNotifications, 5000);
    
    // Initial check
    checkNotifications();

    return () => clearInterval(interval);
  }, []);

  return null;
}