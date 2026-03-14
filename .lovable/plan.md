

## Add PayPal as a Second Payment Method

### Overview
Add PayPal alongside the existing Lipia payment option, giving users a choice of payment method. The PayPal checkout URL is `https://www.paypal.com/ncp/payment/R2HYWGJG43R6L`. A new edge function will handle PayPal IPN (Instant Payment Notification) callbacks to automatically update payment status.

### User Experience
When unpaid users see the payment screen, instead of a single "Pay Now" button, they'll see two payment method tabs/buttons:
1. **Lipia** (existing) -- embedded iframe flow
2. **PayPal** -- opens PayPal checkout in a new tab (PayPal blocks iframe embedding), with a "refresh" prompt to check status after payment

### Implementation

#### 1. Create PayPal IPN webhook edge function
- New file: `supabase/functions/paypal-ipn/index.ts`
- Receives PayPal IPN POST notifications
- Verifies the IPN by posting back to PayPal's verification endpoint (`https://ipnpb.paypal.com/cgi-bin/webscr`)
- Extracts `custom` field (which will contain the user_id) and payment status
- Updates `user_payments` table on verified completed payments
- Config: add `[functions.paypal-ipn] verify_jwt = false` to config.toml

#### 2. Update PaymentGate component
- Add a `paymentMethod` state: `'lipia' | 'paypal'`
- Show two payment method selector buttons before the "Pay Now" action
- For Lipia: keep existing iframe embed flow
- For PayPal: open `https://www.paypal.com/ncp/payment/R2HYWGJG43R6L` in a new tab (PayPal doesn't allow iframe embedding), append `custom={user.id}` if supported, and show a "Already paid? Refresh" button
- Style both options consistently with icons (credit card for Lipia, PayPal logo/icon for PayPal)

#### 3. Configure PayPal IPN URL
- You'll need to set your PayPal IPN listener URL to: `https://ayenakizudbxiqfhefrr.supabase.co/functions/v1/paypal-ipn`
- This is configured in your PayPal Business account under IPN settings

### Files to Create/Modify

| File | Action |
|------|--------|
| `supabase/functions/paypal-ipn/index.ts` | Create -- IPN verification + payment update |
| `supabase/config.toml` | Add paypal-ipn function config |
| `src/components/PaymentGate.tsx` | Add payment method selector, PayPal flow |

### Important Note
PayPal's NCP (No-Code Payment) links don't natively pass a `custom` field for user identification. You may need to either:
- **Option A**: Have users enter their email, then match PayPal payer email to your user's email in the IPN handler
- **Option B**: Manually verify PayPal payments from the admin panel after users notify you

I'll implement Option A as the default approach, with a fallback "I've paid" button that triggers an admin review.

