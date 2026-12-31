# VELNQO — Pre-launch handover
## Available immediately
- Public animated storefront, illustrative catalogue, studio, gift finder, gift box, cart.
- Direct checkout connected to owner Supabase project; fixed dummy contact data, selected sample products, database-generated unique request ID.
- Separate Google Form enquiry fallback (existing).
- Private order dashboard: login, latest request count, search, filter, status update and filtered CSV export. Only authorised Supabase users can read or update records. Admin features require the owner to finish account setup.
- No payments/real fulfilment, no original high-resolution artwork storage, no automated email, no guaranteed unlimited free hosting. Free Supabase quotas and inactivity pauses apply.

## Owner’s short remaining setup
1. Supabase Authentication > Users > Add User. Create and confirm your own email account, with your own unique strong password. Do not send password to anyone. Turn public signup and anonymous sign-ins off in Auth settings.
2. SQL Editor > New Query: run `supabase/finalize-prelaunch.sql`. It adds the owner allowlist and restricts new requests on the server to dummy records. Expected verification row: real_requests_enabled=false, owner_authorized=true. If false, verify the Auth account and rerun.
3. Open https://velnqo-studio.remarkablefancy16.chatgpt.site/#orders-admin and sign in. Check labeled dummy requests. Test Refresh, filters, status and CSV. Do not share or upload private exports.
4. Open https://velnqo-studio.remarkablefancy16.chatgpt.site/#direct-order, send a dummy request and verify same ID appears in private workspace. Test status update. Sign out; confirm private records no longer appear.
5. When Nitesh has a confirmed separate Auth account, add only his actual UUID to `velnqo_private.admins`. Do not share passwords or secret keys. Check access separately.
6. Launch only after actual supplier products, prices, delivery/shipping terms, returns, privacy/retention, payment process, approved business details, original artwork process, abuse protection and security reviews. Enable real request flow only after all these are ready and tested. A separate deliberate SQL/website config change is required; this handover intentionally does not activate real orders.

## Source
Everything in dist/ runs as static HTML/CSS/JS. Deploy all files together. Supabase SQL scripts are separate from browser assets. Public project URL and publishable key are safe for a browser only with correct access controls; never put a database password, service_role or sb_secret key in this repository. No paid services purchased.

## Expanded storefront (v18)
- The public Discover hub links to mood collections, style quiz, product comparison, custom kurti lab, template-powered artwork assistant, private manual try-on, browser-local saved design drafts, gift builder, gift-card concept, occasion gift finder, corporate quote request and request tracking.
- Kurti Lab sends selected construction/print options and a technical-sketch preview through the existing design enquiry bag. Try-on previews are manual overlays processed locally, not AI, body measurement or a fit guarantee. Artwork Assistant generates downloadable 1600 px template designs locally; actual generative AI needs a separately configured server integration. User photographs are not uploaded by try-on.
- New gift-card and VELNQO11 promotion flows are concept/quote previews only, never redeemable cards or active discounts. The PIN checker validates format only. Reviews display no invented reviews. External payment, serviceability/fulfilment, verified purchased-product review system, real referral rewards and WhatsApp support need owner-approved provider setup. Do not enable purchase until the owner has approved and tested these integrations and verified actual catalogue, pricing, product stock, business details and policies.
- Existing customer login, account-linked quote history, admin RPC, and request data remain unchanged except the UI timeline, and the studio enquiry client maps branded sample variants to the existing supported base product codes. The browser-local admin is explicitly a demo. No actual sales or customer data were created during UI testing.
