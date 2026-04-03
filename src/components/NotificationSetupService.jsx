import { useEffect } from 'react';
import { base44 } from '@/api/base44Client';

/**
 * Service to register device for push notifications on app load
 */
export default function NotificationSetupService() {
  useEffect(() => {
    const setupNotifications = async () => {
      try {
        // Try to get user email first, fallback to phone (guest user)
        let userIdentifier = null;
        try {
          const user = await base44.auth.me();
          userIdentifier = user?.email;
        } catch {
          // Not logged in - use phone from guest user
          const guestUser = localStorage.getItem('guestUser');
          if (guestUser) {
            try {
              const parsed = JSON.parse(guestUser);
              userIdentifier = parsed.phone;
            } catch {}
          }
        }

        if (!userIdentifier) return;

        // Request notification permission first
        if ('Notification' in window && Notification.permission === 'default') {
          await Notification.requestPermission();
        }

        // Get or create device token (no service worker needed)
        const deviceToken = await getOrCreateDeviceToken(userIdentifier);
        console.log('[Notifications] Device registered for:', userIdentifier, 'Token:', deviceToken?.substring(0, 20) + '...');
      } catch (error) {
        console.error('[Notifications] Setup failed:', error);
      }
    };

    setupNotifications();
  }, []);

  return null;
}

/**
 * Generate or retrieve device token
 */
async function getOrCreateDeviceToken(userIdentifier) {
  try {
    // Normalize phone to format like "+966539165826"
    let normalizedId = userIdentifier;
    if (userIdentifier.match(/^05\d{8}$/)) {
      // Local format: 0539165826 -> +966539165826
      normalizedId = '+966' + userIdentifier.slice(1);
    } else if (userIdentifier.match(/^\d{9}$/)) {
      // Without country code: 539165826 -> +966539165826
      normalizedId = '+966' + userIdentifier;
    }

    // Check if we already have a token for this device
    const existingDevices = await base44.entities.UserDevice.filter(
      { user_email: normalizedId },
      '-created_date',
      1
    );

    if (existingDevices.length > 0) {
      console.log('[Notifications] Using existing device token for:', normalizedId);
      return existingDevices[0].device_token;
    }

    // Generate new token
    const token = generateDeviceToken();

    // Save to database with normalized phone
    const device = await base44.entities.UserDevice.create({
      user_email: normalizedId,
      device_token: token,
      device_type: getDeviceType(),
      is_active: true,
      last_updated: new Date().toISOString(),
    });

    console.log('[Notifications] New device registered:', device.id, 'Phone:', normalizedId);
    return token;
  } catch (error) {
    console.error('[Notifications] Failed to get/create device token:', error);
    throw error;
  }
}

/**
 * Generate a unique device token
 */
function generateDeviceToken() {
  return `web_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
}

/**
 * Detect device type
 */
function getDeviceType() {
  const ua = navigator.userAgent.toLowerCase();
  if (ua.includes('iphone') || ua.includes('ipad')) return 'ios';
  if (ua.includes('android')) return 'android';
  return 'web';
}