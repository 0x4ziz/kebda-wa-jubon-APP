import { createClientFromRequest } from 'npm:@base44/sdk@0.8.20';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { orderNumber, status, customerPhone, message } = await req.json();

    if (!orderNumber || !status || !customerPhone || !message) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Store notification record for mobile apps to query
    const notification = await base44.asServiceRole.entities.PushNotification.create({
      order_number: orderNumber,
      customer_phone: customerPhone,
      status,
      message,
      is_sent: false,
    });

    // For iOS and Android, the app will poll this endpoint or use background listeners
    // The actual push notification is handled by the mobile app's notification service
    
    return Response.json({
      success: true,
      notification_id: notification.id,
      message: 'Push notification queued for mobile app',
    });
  } catch (error) {
    console.error('Push notification error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});