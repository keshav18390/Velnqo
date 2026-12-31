# VELNQO — non-payment improvement package

## Scope

This package focuses on storefront UX and non-payment functionality. **No payment gateway, payment-provider SDK, payment Edge Function, payment webhook or payment database table is included.** Payment integration is deferred as requested.

## Implemented in this working copy

- Improved mobile navigation behavior and accessibility: keyboard focus, Escape/outside-click close, expanded-state announcements and reduced-motion handling.
- Improved storefront metadata and route-aware page titles/descriptions for the single-page application.
- Improved product cards with customisable labels, clearer availability messaging, wishlist pressed-state semantics and separate product/customisation actions.
- Improved product detail content and clearer pre-launch quote/availability expectations.
- Recently viewed products persisted locally and surfaced on the homepage.
- Product recommendations from the same category on product detail pages.
- Cart quantity controls now respect the locally configured sample stock limit.
- Cart's continue action routes into the existing order-enquiry process instead of creating a false completed purchase.
- Added a transparent local sample-reference tracker for sample orders stored in the same browser.
- Reworked the help/policies page to explain the current enquiry-first workflow, delivery/returns confirmation, privacy basics and that payments are not enabled.
- Added responsive styling for policy cards, tracking timeline, product details and back-to-top control.
- Added a staging-only Supabase catalogue/variant schema with public read access restricted to active records. It does not create orders or payments.

## Important boundaries

The supplied catalogue still contains illustrative products, prices and stock values. Browser-local product editing, cart, wishlist, sample order history and the sample tracker are prototypes, not authoritative multi-user commerce records. They must not be represented as production inventory or live fulfilment.

The existing protected enquiry/admin flows still depend on the owner's Supabase project configuration and database policies. This package does not have the private credentials or current production schema needed to safely activate or migrate that project.

The following require separate provider accounts, owner decisions, or production infrastructure and are not claimed as completed:

- Live courier rates, pincode serviceability, shipment booking and courier tracking.
- Transactional email/WhatsApp delivery notifications and abandoned-cart messaging.
- Production inventory/admin CRUD connected to the new catalogue schema.
- Private durable storage and manufacturing-ready export of high-resolution artwork.
- AI-generated design assistance and AI gift recommendations.
- Verified-purchase product reviews, referral rewards and analytics integrations.
- GST/invoicing, final business policy/legal review and production security review.
- Payment integration (explicitly deferred).

## Validation

- JavaScript syntax checks were run with Node.js for all storefront scripts.
- Static HTTP smoke test verified that the home page, primary assets and new migration are served from the package.
- No live Supabase database, Google Apps Script, courier provider, email provider or production admin account was modified or tested.

## Safe next steps

1. Review the site locally using the instructions in `START_HERE.md`.
2. Replace sample product data and imagery with owner-approved catalogue data.
3. Create a separate Supabase staging project and review `website/supabase/migrations/20261230_catalogue_inventory_foundation.sql` before applying it.
4. Implement authenticated admin product/variant CRUD and connect the storefront to the staging catalogue.
5. Integrate artwork storage, shipping and notifications after selecting providers.
6. Complete end-to-end testing and owner approval before any production deployment.
7. Add payment as a separate later phase.


## Customer authentication update
- Added persistent per-tab Supabase customer sessions with refresh-token handling.
- Account page supports email/password registration, verified-email sign-in, password-reset requests, profile saving, private account-linked enquiry history and sign-out.
- Supabase Auth provider settings, redirect allowlist and `upgrade-studio-accounts.sql` still require owner-side review/application. No database migration was executed and no live project settings were changed.
