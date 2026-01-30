import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-webhook-secret',
};

// Constant-time string comparison to prevent timing attacks
function constantTimeCompare(a: string, b: string): boolean {
  if (a.length !== b.length) {
    return false;
  }
  let result = 0;
  for (let i = 0; i < a.length; i++) {
    result |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return result === 0;
}

interface PaymentWebhookPayload {
  user_id: string;
  payment_reference: string;
  amount: number;
  currency: string;
  status: 'completed' | 'failed' | 'pending';
}

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const webhookSecret = Deno.env.get('PAYMENT_WEBHOOK_SECRET');
    
    // SECURITY: Webhook secret is mandatory - fail if not configured
    if (!webhookSecret) {
      console.error('PAYMENT_WEBHOOK_SECRET not configured - rejecting request');
      return new Response(
        JSON.stringify({ error: 'Service misconfigured' }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }
    
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    if (req.method === 'POST') {
      // Verify webhook secret - constant-time comparison to prevent timing attacks
      const providedSecret = req.headers.get('x-webhook-secret');
      if (!providedSecret || !constantTimeCompare(providedSecret, webhookSecret)) {
        console.error('Invalid or missing webhook secret');
        return new Response(
          JSON.stringify({ error: 'Unauthorized' }),
          { 
            status: 401, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        );
      }

      const payload: PaymentWebhookPayload = await req.json();
      
      // Validate required fields
      if (!payload.user_id || !payload.payment_reference) {
        return new Response(
          JSON.stringify({ error: 'Missing required fields: user_id, payment_reference' }),
          { 
            status: 400, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        );
      }

      console.log('Processing payment webhook:', {
        user_id: payload.user_id,
        reference: payload.payment_reference,
        status: payload.status
      });

      // Check if payment record already exists
      const { data: existingPayment } = await supabase
        .from('user_payments')
        .select('id, payment_status')
        .eq('user_id', payload.user_id)
        .single();

      if (existingPayment) {
        // Update existing payment record
        const { error: updateError } = await supabase
          .from('user_payments')
          .update({
            payment_status: payload.status === 'completed' ? 'paid' : payload.status,
            payment_reference: payload.payment_reference,
            amount: payload.amount,
            currency: payload.currency || 'KES',
            paid_at: payload.status === 'completed' ? new Date().toISOString() : null,
          })
          .eq('user_id', payload.user_id);

        if (updateError) {
          console.error('Failed to update payment:', updateError);
          return new Response(
            JSON.stringify({ error: 'Failed to update payment record' }),
            { 
              status: 500, 
              headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
            }
          );
        }
      } else {
        // Create new payment record
        const { error: insertError } = await supabase
          .from('user_payments')
          .insert({
            user_id: payload.user_id,
            payment_status: payload.status === 'completed' ? 'paid' : payload.status,
            payment_reference: payload.payment_reference,
            amount: payload.amount,
            currency: payload.currency || 'KES',
            paid_at: payload.status === 'completed' ? new Date().toISOString() : null,
          });

        if (insertError) {
          console.error('Failed to create payment:', insertError);
          return new Response(
            JSON.stringify({ error: 'Failed to create payment record' }),
            { 
              status: 500, 
              headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
            }
          );
        }
      }

      return new Response(
        JSON.stringify({ 
          success: true, 
          message: 'Payment processed successfully' 
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ error: 'Method not allowed' }),
      { 
        status: 405, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );

  } catch (error) {
    console.error('Payment webhook error:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});
