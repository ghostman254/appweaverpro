
# Embed Payment Flow Internally

## Overview
Replace the popup window payment experience with an embedded iframe that loads directly within the PaymentGate component. This creates a seamless, trustworthy experience where users never leave your site.

## What You'll Get
- Payment form loads right on your page (no popup)
- Users stay within your app throughout the payment process
- More professional, trustworthy appearance
- Real-time unlock still works instantly after payment

## How It Will Look

The payment section will transform from a "Pay Now" button that opens a popup to:
1. A "Pay Now" button that reveals an embedded payment form
2. The external payment page loads in a styled iframe within your card
3. Users complete payment without leaving your site
4. The form automatically unlocks once payment is confirmed

---

## Technical Details

### Component Changes

**PaymentGate.tsx modifications:**
- Add `showPaymentFrame` state to toggle between the feature list and the embedded iframe
- When user clicks "Pay Now", instead of opening a popup, show the iframe
- Add a styled iframe container with the external payment URL
- Include a "Cancel" button to go back to the feature list view
- Keep the realtime subscription - it will auto-unlock once payment completes

### Implementation Approach

```text
┌─────────────────────────────────────────┐
│         Payment Gate Component          │
├─────────────────────────────────────────┤
│  State: showPaymentFrame = false        │
│                                         │
│  ┌─────────────────────────────────┐    │
│  │   Features List + Pay Button   │    │
│  │                                 │    │
│  │   [Pay Now] → sets state true  │    │
│  └─────────────────────────────────┘    │
│                                         │
│  ┌─────────────────────────────────┐    │
│  │   Embedded Payment iframe      │    │
│  │   (shown when state = true)    │    │
│  │                                 │    │
│  │   [← Back] → sets state false  │    │
│  └─────────────────────────────────┘    │
└─────────────────────────────────────────┘
```

### Key Features to Implement

1. **Smooth transition**: Animate between the feature list and payment frame
2. **Loading state**: Show a spinner while the iframe loads
3. **Proper sizing**: Make the iframe responsive and appropriately sized (min-height ~600px)
4. **Back button**: Allow users to cancel and return to the feature list
5. **Security headers**: Ensure the iframe has appropriate sandbox attributes

### Files to Modify

| File | Changes |
|------|---------|
| `src/components/PaymentGate.tsx` | Add iframe embed logic, state management, and UI transitions |

### Considerations

- The external payment provider (`lipia-online.vercel.app`) must allow iframe embedding (X-Frame-Options)
- If the provider blocks iframes, we'll need to keep the current popup approach or request they enable embedding
- The realtime payment detection already works and requires no changes
