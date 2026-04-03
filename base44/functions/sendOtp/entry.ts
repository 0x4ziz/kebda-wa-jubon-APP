const AUTHENTICA_API_KEY = Deno.env.get('AUTHENTICA_API_KEY');

Deno.serve(async (req) => {
  try {
    const { action, phone, otp } = await req.json();

    if (action === 'send') {
      if (!phone) return Response.json({ error: 'رقم الجوال مطلوب' }, { status: 400 });

      const res = await fetch('https://api.authentica.sa/api/v2/send-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'X-Authorization': AUTHENTICA_API_KEY,
        },
        body: JSON.stringify({
          method: 'sms',
          phone: phone,
        }),
      });

      const data = await res.json();
      console.log('Authentica send response:', JSON.stringify(data));

      if (!res.ok) {
        return Response.json({ success: false, error: data.message || 'فشل الإرسال' }, { status: 400 });
      }

      return Response.json({ success: true });

    } else if (action === 'verify') {
      if (!phone || !otp) return Response.json({ error: 'البيانات ناقصة' }, { status: 400 });

      const res = await fetch('https://api.authentica.sa/api/v2/verify-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'X-Authorization': AUTHENTICA_API_KEY,
        },
        body: JSON.stringify({
          phone: phone,
          otp: otp,
        }),
      });

      const data = await res.json();
      console.log('Authentica verify response:', JSON.stringify(data));

      if (!res.ok) {
        return Response.json({ success: false, message: data.message || 'الكود غير صحيح' });
      }

      return Response.json({ success: true });
    }

    return Response.json({ error: 'action غير معروف' }, { status: 400 });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});