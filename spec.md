# Layers Bakeshop

## Current State
A single-page bakeshop website with: hero section, menu categories, popular items (with images and prices), Foodpanda order CTA, and a contact/footer. Backend stores shop info, menu categories, and popular items.

## Requested Changes (Diff)

### Add
- A "Pay Online" section where customers can select popular items, enter quantity, and pay via Stripe credit/debit card.
- Backend endpoints to create a Stripe checkout session and verify payment status.
- An order summary dialog showing what the customer is paying for before checkout.

### Modify
- Navbar: add a "Pay" link.
- Popular items section: add an "Add to Order" button on each item card.

### Remove
- Nothing removed.

## Implementation Plan
1. Select `stripe` and `authorization` Caffeine components.
2. Generate Motoko backend with: cart/order data types, createCheckoutSession (calls Stripe), getOrderStatus endpoints.
3. Frontend: add cart state (item + quantity), floating cart button, order summary sheet, Stripe redirect on pay.
