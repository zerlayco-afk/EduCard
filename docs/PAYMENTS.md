# Payments in EduCard

How the 2 AZN membership payment works in the code, and what has to happen outside the code before EduCard takes real money. **Payments are not operational until a real provider has been contracted, configured and tested.**

## 1. Flow

```
/get-card ── startCheckout (server action)
               │  price from MEMBERSHIP_PRICE_AZN on the server (never from the browser)
               │  payment_orders row: user, amount, currency, status=pending
               ▼
        provider.createCheckout ──► customer pays on the PROVIDER's hosted page
                                     (card details are typed there and never reach EduCard)
               ┌─────────────────────────────┘
               ▼
POST /api/payments/<provider>   ◄── signed server-to-server notification
     1. signature verified (rejected ones are logged and ignored)
     2. order looked up; amount AND currency must match the stored order
     3. idempotency: one verified row per provider transaction in payment_events
     4. order → paid, membership activated (or extended), referral reward created (pending)
               │
Browser redirected to /get-card/status?order=…  → shows the status FROM THE DATABASE.
The redirect itself never activates anything.
```

| Piece | File |
| --- | --- |
| Provider interface | `lib/server/payments/types.ts` |
| Signing (base64 JSON + SHA-1, Epoint style) | `lib/server/payments/signing.ts` |
| Notification processing, activation, referral credit, refunds | `lib/server/payments/index.ts` |
| Epoint adapter (**unverified, disabled by default**) | `lib/server/payments/epoint.ts` |
| Sandbox (test mode) | `lib/server/payments/sandbox.ts`, `app/pay/sandbox/[orderId]`, `lib/actions/sandbox.ts` |
| Webhook | `app/api/payments/[provider]/route.ts` |
| Admin: orders, notification log, refunds | `/admin/purchases` |

**Stored:** order id, amount, currency, status, provider transaction id, the masked card number the provider sends (e.g. `4169********1234`, also used to flag same-card referrals). **Never stored:** full card numbers, CVV, expiry dates.

**Failures:** a declined notification marks the order `failed`; the customer sees “The payment didn’t go through. No money was taken” with a retry button. If the provider can't open a payment page, the order is marked failed and nothing is charged. Pending orders keep the status page polling.

**Refunds** (Admin → Purchases): asks the provider to reverse the payment through its API, then revokes the membership that order granted and voids (pending) or reverses (available) the referral reward it produced.

## 2. Environment variables

| Variable | Purpose |
| --- | --- |
| `PAYMENT_PROVIDER` | `sandbox` or `epoint`. Empty = purchases switched off (customers see “launching soon”). |
| `MEMBERSHIP_PRICE_AZN` | Default `2`. |
| `MEMBERSHIP_VALID_DAYS` | Empty = no expiry; otherwise each purchase adds this many days. |
| `PAYMENT_SANDBOX_SECRET` | 16+ random characters. Enables test mode. |
| `PAYMENT_SANDBOX_ALLOW` | `1` only on a local machine running a production build. The sandbox never runs on Vercel production, Render or Netlify. |
| `EPOINT_PUBLIC_KEY`, `EPOINT_PRIVATE_KEY` | Issued by Epoint after merchant approval. Server-only; never commit. |
| `EPOINT_INTEGRATION_VERIFIED` | Set to `true` only after section 4 is done. The adapter refuses to run without it. |
| `EPOINT_TEST_MODE` | `true` while using Epoint test credentials. |

## 3. Test mode (works now)

1. `PAYMENT_PROVIDER=sandbox`, `PAYMENT_SANDBOX_SECRET=<random>`.
2. `/get-card`: create an account, then click **Pay 2 AZN**. The next page is marked **TEST MODE · No real money moves**.
3. “Simulate successful payment” or “Simulate declined card”. The page builds the same signed notification a bank would send and runs it through the real verification code.
4. Check `/dashboard` (active card + QR) and `/admin/purchases` (order + notification log). Test orders are labelled and excluded from revenue.

## 4. Going live (needs people and contracts, not code)

1. **Register the business and sign a merchant agreement** with a licensed Azerbaijani payment provider (Epoint, or a bank's e-commerce acquiring such as PASHA Bank). The business's adult legal representative signs. Money settles to the business account.
2. **Get test credentials** and put them in the host's environment variables (`EPOINT_PUBLIC_KEY`, `EPOINT_PRIVATE_KEY`, `EPOINT_TEST_MODE=true`).
3. **Verify the adapter against the provider's official documentation.** `lib/server/payments/epoint.ts` was built from Epoint's commonly published format: `POST /api/1/request` with `data = base64(JSON)` and `signature = base64(sha1(private_key + data + private_key))`; the same pair is posted to `result_url`. The official docs at developer.epoint.az couldn't be read while this was built. Check every field name, the status values, the amount format, the refund (`/reverse`) call and the notification fields. Then set `EPOINT_INTEGRATION_VERIFIED=true`.
4. **Register the result URL** `https://<your-domain>/api/payments/epoint` with the provider.
5. **Test end to end with test cards**: success, decline, duplicate notification, refund. Check `/admin/purchases` after each.
6. Switch to live keys, set `EPOINT_TEST_MODE=false`, and make one real 2 AZN purchase and refund.
7. Publish the refund policy in `/terms`.

Another provider: implement `PrepaidProvider` in a new file, add it to `PROVIDERS` in `lib/server/payments/index.ts`, and keep the same rules (server-side price, signed notifications only, amount/currency match, idempotency).
