# Payments: unlocking a licence

Everything a learner studies (theory, chapter practice, mock exams, mistakes, road signs) is
locked per licence. One payment unlocks one licence for **30 days** on the web dashboard and in
the apps alike. Buying again while access is running adds 30 days on top. The public website stays
free.

## How it fits together

```
Dashboard (RevenueCat Web Billing, Stripe) ─┐
iPhone app (App Store)                     ─┼─► RevenueCat ──webhook──► API /v1/webhooks/revenuecat
Android app (Google Play)                  ─┘                              │
                                                                          ▼
                                     licence_access table ◄── GET /v1/me/access (dashboard, app)
```

- RevenueCat's **app user id is our user id** (Better Auth `users.id`). The dashboard and the
  apps configure RevenueCat with it after sign-in, so every purchase belongs to the H&H account.
- Our API is the source of truth for access. It grants access when RevenueCat reports a purchase
  and takes it away on a refund. `requireLicence` (API middleware) answers **402
  `{ error: "locked", licence }`** for locked content. Admins can open everything.
- Admins can give or remove access by hand on the dashboard's **Users** page (support, testing).

## Products

One product per licence, with the **same identifier in every store** (`ACCESS_PRODUCT_IDS` in
`@hhpatente/shared`):

| Licence     | Product id           |
| ----------- | -------------------- |
| AM          | `hh_am_30d`          |
| B           | `hh_b_30d`           |
| C           | `hh_c_30d`           |
| D           | `hh_d_30d`           |
| CQC merci   | `hh_cqc_merci_30d`   |
| CQC persone | `hh_cqc_persone_30d` |

Price: €0.99 (set in each store and in RevenueCat; no code change needed to change it).

- **App Store:** type _Non-Renewing Subscription_.
- **Google Play:** _one-time product_ (in-app product).
- **RevenueCat Web Billing:** a one-time product with the same id.

In RevenueCat, put all six products (from all three stores) in one **offering** (any name; mark
it current). The apps and the dashboard find the package by product id, so the package names
don't matter.

## What is set up in RevenueCat (project "H&H")

- **Test Store** (RevenueCat's built-in sandbox): the six products above, type _Consumable_,
  $0.99, plus RevenueCat's three sample products (unused).
- **Offering `hh_access`** ("Licence passes (30 days)"): packages `licence_am`, `licence_b`,
  `licence_c`, `licence_d`, `licence_cqc_merci`, `licence_cqc_persone`, each with its product.
  RevenueCat's sample offering `default` is still marked current; our code doesn't depend on it.
- The dashboard's local `.env` uses the **Test Store key** (`test_…`). Test Store keys only work in
  development; replace it with the Web Billing key for production.
- Verified on 2026-11-16: a Test Store purchase from the dashboard is recorded in RevenueCat under
  the learner's H&H user id; a RevenueCat-style webhook to the local API unlocked the licence.
- **Web Billing (2026-11-22), test mode:** Stripe account "HH Patente" connected (Stripe Tax and
  Managed Payments off; Italian VAT is handled by the accountant). RevenueCat app "H&H Patente
  Web" (EUR) with `hh_b_30d`, `hh_c_30d`, `hh_cqc_merci_30d`, `hh_cqc_persone_30d` (Consumable,
  €0.99), attached to the `hh_access` packages (AM and D have no web product: not offered).
- **Webhook "H&H API"** → `https://api.hhpatente.com/v1/webhooks/revenuecat`; its Authorization
  value lives only in the server's `deploy/api.env` (test event answered 200).
- The dashboard is built with the Web Billing **sandbox** key (`deploy/deploy-dashboard.sh`):
  checkout takes Stripe test cards. To take real money: activate the live Stripe account, then
  swap in RevenueCat's production Web Billing key there and redeploy.
- Not yet: App Store and Play Store apps.

## Setup checklist (accounts are yours to create)

1. **Apple Developer Program** ($99/year) and **Google Play Console** ($25 once). Join Apple's and
   Google's small-business programmes (15% commission instead of 30%).
2. **Stripe** account (Italy), connected to RevenueCat Web Billing.
3. **RevenueCat** project with three apps: App Store, Play Store, Web Billing. Create the six
   products in each store and in Web Billing, then the offering.
4. **Webhook:** RevenueCat → Integrations → Webhooks → URL `https://<api-domain>/v1/webhooks/revenuecat`,
   _Authorization header_ = a long random value (`openssl rand -base64 32`). Put the same value in
   the API's `REVENUECAT_WEBHOOK_AUTH`.
5. **Keys** (public SDK keys, safe in the client):
   - Dashboard: `VITE_REVENUECAT_WEB_API_KEY` (Web Billing key).
   - App: `EXPO_PUBLIC_REVENUECAT_IOS_KEY`, `EXPO_PUBLIC_REVENUECAT_ANDROID_KEY`.
     Until a key is set, the locked screens say "payments open soon".
6. **App builds:** real in-app purchases need a development or store build (EAS). In Expo Go the
   RevenueCat SDK runs in preview mode: screens work, purchases don't.

## Testing

- Sandbox purchases (TestFlight, Play internal testing, Stripe test mode) send webhooks with
  `environment: SANDBOX`; they unlock like real ones, so use test accounts.
- Without any store set up, give access from **Users** in the dashboard admin.
- API tests: `apps/api/src/routes/access.test.ts` (locking, webhook, refunds, stacking).
