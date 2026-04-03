import { createClientFromRequest } from 'npm:@base44/sdk@0.8.20';

const STATUS_MESSAGES = {
  confirmed: { text: 'تم تأكيد طلبك ✅', emoji: '✅' },
  preparing: { text: 'طلبك الآن قيد التحضير 🍳', emoji: '🍳' },
  ready: { text: 'طلبك جاهز للاستلام 📦', emoji: '📦' },
  delivered: { text: 'تم استلام الطلب ✅', emoji: '✅' },
};

// Cache access tokens
let cachedToken = null;
let tokenExpiry = 0;

// Get Firebase access token using simple JWT
async function getFirebaseAccessToken() {
  // Check cache first
  if (cachedToken && Date.now() < tokenExpiry) {
    return cachedToken;
  }

  const privateKey = Deno.env.get('FIREBASE_PRIVATE_KEY')?.replace(/\\n/g, '\n');
  const clientEmail = Deno.env.get('FIREBASE_CLIENT_EMAIL');

  if (!privateKey || !clientEmail) {
    throw new Error('Missing Firebase credentials');
  }

  // Create simple JWT manually using Web Crypto
  const now = Math.floor(Date.now() / 1000);
  const header = { alg: 'RS256', typ: 'JWT' };
  const payload = {
    iss: clientEmail,
    sub: clientEmail,
    aud: 'https://oauth2.googleapis.com/token',
    iat: now,
    exp: now + 3600,
    scope: 'https://www.googleapis.com/auth/cloud-platform',
  };

  const headerEncoded = btoa(JSON.stringify(header)).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
  const payloadEncoded = btoa(JSON.stringify(payload)).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
  const message = `${headerEncoded}.${payloadEncoded}`;

  // Import private key
  const pemHeader = 'BEGIN PRIVATE KEY';
  const pemFooter = 'END PRIVATE KEY';
  const pemContents = privateKey.substring(
    privateKey.indexOf(pemHeader) + pemHeader.length,
    privateKey.indexOf(pemFooter)
  ).trim();

  const binaryString = atob(pemContents);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }

  const key = await crypto.subtle.importKey(
    'pkcs8',
    bytes.buffer,
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['sign']
  );

  // Sign the message
  const signatureBuffer = await crypto.subtle.sign(
    'RSASSA-PKCS1-v1_5',
    key,
    new TextEncoder().encode(message)
  );

  const signatureArray = Array.from(new Uint8Array(signatureBuffer));
  const signatureEncoded = btoa(String.fromCharCode.apply(null, signatureArray))
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');

  const jwt = `${message}.${signatureEncoded}`;

  // Get access token
  const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: jwt,
    }).toString(),
  });

  const tokenData = await tokenResponse.json();
  if (!tokenData.access_token) {
    throw new Error('Failed to get Firebase access token');
  }

  // Cache the token
  cachedToken = tokenData.access_token;
  tokenExpiry = Date.now() + (tokenData.expires_in - 60) * 1000;

  return cachedToken;
}

// Send push notification via Firebase
async function sendFirebasePushNotification(deviceToken, title, message, orderNumber, status, projectId) {
  const accessToken = await getFirebaseAccessToken();

  const notificationPayload = {
    message: {
      token: deviceToken,
      notification: {
        title,
        body: message,
      },
      data: {
        orderNumber,
        status,
        timestamp: new Date().toISOString(),
      },
      webpush: {
        fcmOptions: {
          link: `/orders?order=${orderNumber}`,
        },
      },
      apns: {
        payload: {
          aps: {
            alert: {
              title,
              body: message,
            },
            sound: 'default',
            badge: 1,
          },
        },
      },
      android: {
        priority: 'high',
        notification: {
          sound: 'default',
          title,
          body: message,
          clickAction: `/orders?order=${orderNumber}`,
        },
      },
    },
  };

  const response = await fetch(
    `https://fcm.googleapis.com/v1/projects/${projectId}/messages:send`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken}`,
      },
      body: JSON.stringify(notificationPayload),
    }
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Firebase error: ${error}`);
  }

  return await response.json();
}

// Send notifications asynchronously without blocking response
async function sendNotificationsAsync(base44, orderId, orderNumber, status, customerPhone, projectId) {
  try {
    let normalizedPhone = customerPhone;
    if (customerPhone.match(/^05\d{8}$/)) {
      normalizedPhone = '+966' + customerPhone.slice(1);
    } else if (customerPhone.match(/^\d{9}$/)) {
      normalizedPhone = '+966' + customerPhone;
    }

    const devices = await base44.asServiceRole.entities.UserDevice.filter(
      { user_email: normalizedPhone, is_active: true },
      '-created_date'
    );

    const messageData = STATUS_MESSAGES[status];
    const notification = await base44.asServiceRole.entities.PushNotification.create({
      order_number: orderNumber,
      customer_phone: customerPhone,
      status,
      message: messageData.text,
      is_sent: false,
    });

    let sentCount = 0;
    for (const device of devices) {
      try {
        await sendFirebasePushNotification(
          device.device_token,
          'مطعم كبدة وجبن',
          messageData.text,
          orderNumber,
          status,
          projectId
        );
        sentCount++;
      } catch (error) {
        console.error('[sendOrderNotification] Device failed:', error.message);
      }
    }

    if (sentCount > 0) {
      await base44.asServiceRole.entities.PushNotification.update(notification.id, {
        is_sent: true,
      });
    }
  } catch (error) {
    console.error('[sendOrderNotification] Async error:', error.message);
  }
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json();
    
    // Handle automation trigger (from Order update)
    let orderId, orderNumber, status, customerPhone;
    if (body.event) {
      // Automation payload
      const order = body.data;
      orderId = body.event.entity_id;
      orderNumber = order.order_number;
      status = order.status;
      customerPhone = order.customer_phone;
    } else {
      // Direct API call
      ({ orderId, orderNumber, status, customerPhone } = body);
    }

    const projectId = Deno.env.get('FIREBASE_PROJECT_ID');

    if (!orderId || !status || !customerPhone) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    if (!STATUS_MESSAGES[status]) {
      return Response.json({ success: true });
    }

    // Send notifications in background without waiting
    sendNotificationsAsync(base44, orderId, orderNumber, status, customerPhone, projectId).catch(e => {
      console.error('[sendOrderNotification] Background error:', e.message);
    });

    // Return success immediately
    return Response.json({ success: true, queued: true });
  } catch (error) {
    console.error('[sendOrderNotification] Error:', error.message);
    return Response.json({ error: error.message, success: false }, { status: 500 });
  }
});