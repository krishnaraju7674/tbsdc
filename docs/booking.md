# Phase 2 operations

The local demo shows the booking form and calendar with sample cars. It never accepts a phone number, ID or payment. No customer profiles are created. Use a separate staging database and gateway test keys for end-to-end checks.

## Enable staging

1. Set up the fleet as described in the README. Use Node 24. Apply both migrations with `npm run db:migrate`. PostgreSQL must support btree_gist. On an existing project run just the new private bucket statement in db/storage.sql. Check there are no client policies allowing access to rental-private. Use a server-only Supabase secret key in SUPABASE_SECRET_KEY. Images go through the authenticated server and are converted to WebP. Only allowlisted administrators can fetch them through /admin/files. No public document links are generated. Define and enforce your retention period before launch. Failed checkouts attempt removal, expired and completed reservations require staff cleanup.
2. Enable [Supabase phone authentication](https://supabase.com/docs/guides/auth/phone-login), configure an SMS provider, rate limits and test numbers. The form expects Indian mobile numbers and six-digit codes. Reserve admin accounts for email/password access. Enable abuse protection at the deployment edge for OTP and upload actions.
3. Configure RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET and a distinct RAZORPAY_WEBHOOK_SECRET. Set auto-capture and send payment.captured and order.paid to https://YOUR-DOMAIN/api/webhooks/razorpay in the same mode. See [Razorpay webhook validation](https://razorpay.com/docs/webhooks/validate-test/) and [checkout](https://razorpay.com/docs/payments/payment-gateway/web-integration/standard/integration-steps/). Use an HTTPS staging deployment for callbacks.
4. Optional delivery uses MAPS_SERVER_KEY with Google Distance Matrix access. It calculates one-way driving distance from the supplied pickup pin to the address and rounds up to whole km. Leave the delivery rate blank to disable it.
5. In /admin add a real car, daily rate, deposit (explicit 0 if waived), and optional weekend days and rate. In /admin/rentals save all required rules and configure coupons. No business prices are seeded. Publish approved policies, including cancellation terms and document handling, and both contact numbers before going live.

## Assumptions to confirm

- Local times are IST. Each complete 24-hour period uses its starting date. The first period is charged even for shorter trips. Additional time beyond the grace minutes is billed in started hours. Plans are charged per paid day. Damage pass is per trip. Coupon percentages apply to the rental and extras before the separate deposit. The full rental is paid online. Confirm the separate deposit at pickup.
- Rules are snapshotted when a hold is placed. Cleaning time is appended to the reserved period. Availability ignores expired holds immediately and the next write releases them. PostgreSQL prevents overlapping active intervals. Late or mismatched payments appear for staff reconciliation without reviving a hold. A checkout callback cannot confirm a booking.
- The admin can review documents, approve handover, extend the scheduled end, record fuel percentage, odometer readings and private photos, and calculate extra kilometres and late fees at return. Extensions use a staff-entered cumulative charge. Additional charges are recorded for manual collection. Overdue returns that conflict with another rental need staff intervention.
- Cancellation tiers use an array of objects with numeric hours before pickup and refund percent. The largest eligible threshold determines the suggested amount. An empty array means manual review. Cancellation releases the slot. A separate explicit action requests a refund. Reconcile processing or uncertain responses with Razorpay before taking any further action. This release does not automatically reconcile refund settlement.

## Staging checklist

- Test the same car from two sessions. Only one hold should succeed. Verify a service block and the cleaning period prevent a conflicting search or extension.
- Test an invalid OTP, document type, expired coupon and edited total. Check a non-admin cannot view an ID, including through Supabase storage directly.
- Pay in test mode. Check a successful signed event, a duplicate, a bad signature and a capture after expiry. Confirm the reference is visible only to the customer and staff.
- Check staff approval, pickup, extension, return and cancellation on separate reservations. Verify refunds in the gateway dashboard.
