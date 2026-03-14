import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    if (req.method !== 'POST') {
      return new Response(
        JSON.stringify({ error: 'Method not allowed' }),
        { status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // PayPal IPN sends application/x-www-form-urlencoded
    const body = await req.text();
    const params = new URLSearchParams(body);

    // Step 1: Verify IPN with PayPal
    const verifyBody = `cmd=_notify-validate&${body}`;
    const verifyResponse = await fetch('https://ipnpb.paypal.com/cgi-bin/webscr', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: verifyBody,
    });
    const verifyText = await verifyResponse.text();

    if (verifyText !== 'VERIFIED') {
      console.error('PayPal IPN verification failed:', verifyText);
      return new Response(
        JSON.stringify({ error: 'IPN verification failed' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Step 2: Extract payment info
    const paymentStatus = params.get('payment_status');
    const payerEmail = params.get('payer_email');
    const txnId = params.get('txn_id');
    const mcGross = params.get('mc_gross');
    const mcCurrency = params.get('mc_currency');
    const customField = params.get('custom'); // May contain user_id

    console.log('PayPal IPN received:', {
      paymentStatus,
      payerEmail,
      txnId,
      mcGross,
      mcCurrency,
      customField,
    });

    // Only process completed payments
    if (paymentStatus !== 'Completed') {
      console.log('Payment not completed, status:', paymentStatus);
      return new Response(
        JSON.stringify({ success: true, message: 'Non-completed status acknowledged' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Step 3: Find user - try custom field first, then match by email
    let userId: string | null = customField || null;

    if (!userId && payerEmail) {
      // Look up user by email in auth.users via admin API
      const { data: userData, error: userError } = await supabase.auth.admin.listUsers();
      if (!userError && userData?.users) {
        const matchedUser = userData.users.find(
          (u) => u.email?.toLowerCase() === payerEmail.toLowerCase()
        );
        if (matchedUser) {
          userId = matchedUser.id;
        }
      }
    }

    if (!userId) {
      console.error('Could not identify user for PayPal payment. Payer email:', payerEmail);
      return new Response(
        JSON.stringify({ error: 'User not found' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Step 4: Update or create payment record
    const { data: existingPayment } = await supabase
      .from('user_payments')
      .select('id')
      .eq('user_id', userId)
      .single();

    const paymentData = {
      payment_status: 'paid',
      payment_reference: `paypal_${txnId}`,
      amount: mcGross ? parseFloat(mcGross) : null,
      currency: mcCurrency || 'USD',
      paid_at: new Date().toISOString(),
    };

    if (existingPayment) {
      const { error } = await supabase
        .from('user_payments')
        .update(paymentData)
        .eq('user_id', userId);

      if (error) {
        console.error('Failed to update payment:', error);
        return new Response(
          JSON.stringify({ error: 'Failed to update payment' }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
    } else {
      const { error } = await supabase
        .from('user_payments')
        .insert({ user_id: userId, ...paymentData });

      if (error) {
        console.error('Failed to create payment:', error);
        return new Response(
          JSON.stringify({ error: 'Failed to create payment' }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
    }

    console.log('PayPal payment processed successfully for user:', userId);
    return new Response(
      JSON.stringify({ success: true, message: 'Payment processed' }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('PayPal IPN error:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
