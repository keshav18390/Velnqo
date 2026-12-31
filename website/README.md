# VELNQO storefront preview

Static HTML, CSS and JavaScript with no build step; serve `dist/` locally or publish that directory to a static host. The landing 3D scene loads Three.js from jsDelivr. Sample catalogue, cart, wishlist, studio canvas, gift finder, gift box, sample orders and admin CRUD use browser localStorage. No real checkout, server database, authentication, stock reservations or shipping integrations are present. Do not enter real customer information or use the preview to fulfil orders. Product photography and pricing are illustrative; artwork export is a 600px preview, not a production-ready print file.

Production next steps: replace the sample catalogue with owner-approved products, photos, variants and prices; connect catalogue and inventory administration to a secured backend; add private artwork storage; implement shipping and customer notification integrations; and complete privacy, tax, returns and security reviews. Payment integration is intentionally deferred to a later phase and is not included in this package.

## Current storefront experience

The storefront uses VELNQO's forest-green, warm-ivory and copper palette, with responsive navigation, clearer product cards and a product-led Three.js hero. The hero renders shaped, extruded garment geometry from the existing product mesh, mapped with local apparel artwork; visitors can switch between a botanical kurti and graphic tee, drag a full rotation, and use accessible turn/reset controls. The scene pauses off-screen, remounts on the home route and respects reduced-motion preferences; the existing lifestyle photo remains the static fallback. Product pages retain their dedicated 360° preview.

The visual research references were [Nike By You](https://www.nike.com/nike-by-you) for a clear, guided product choice, [Spline's apparel showcase](https://spline.design/solutions/3d-fashion-apparel-showcase) and [Onfigr's clothing configurator](https://onfigr.com/3d-clothing-configurator) for interactive 3D garment presentation, and [The Fabricant](https://www.thefabricant.com/) for editorial material-focused art direction. These informed the interaction and visual direction; the implementation uses VELNQO's own product artwork and mesh.

## Version 2 — cinematic collection
- Original VELNQO brand artwork, forest green/ivory/gold palette.
- CSS perspective product carousel (arrows, swipe and keyboard), animated hero and viewport reveals; reduced-motion preference respected.
- Interactive gift box built from 3D coordinates, projected to a browser canvas. Drag/arrow keys rotate the illustrative model. Not a production-grade product/print model.
- No build step or npm setup required. Three.js is loaded from jsDelivr for the landing hero; the rest of the site remains static HTML, CSS and JavaScript. Open dist/index.html or serve the dist directory. Deploy all files in dist together to any static host. Example: GitHub repository + Cloudflare Pages direct upload or GitHub Pages project site; check business-use terms/quotas for the chosen provider.
- The site is a sample preview: browser-local cart, admin, sample orders and custom designs, not a real shared database. Before opening for sales, configure authenticated backend/admin, storage, payment and shipping, product photos/pricing/stock and policies. Never put secrets in these files. Don't collect real customer information with the sample checkout.

## Version 3 — order request handoff
- Public storefront links to the owner-supplied Google Form. The order request page allows item detail copy and download of Studio artwork, then opens the separate form. Customer must fill and submit it; no submission is recorded by the website. Cart remains intact. Each form submission covers one product. Form access and linked spreadsheet were not verified because the form requires sign-in from the browser; ask the owner to test a dummy submission and confirm the response sheet.
- Catalog prices are illustrative. Order requests are not confirmed sales. No payment, real inventory or shipping integration. Browser-local sample checkout and admin remain separate.

## Version 4 — optional Supabase direct requests
A direct checkout and private queue are prepared, but the configuration is deliberately inactive. The previous Google Form stays available until the owner activates and tests a project. Direct requests are quote requests, not confirmed sales.

1. Create a free Supabase project in your own account. Run supabase/setup.sql in SQL Editor. Do not use production customer details in tests.
2. In Authentication > Users, create your own and partner's team accounts with unique strong passwords, using verified email addresses. Disable public signups. Add their user UUIDs to velnqo_private.admins (the SQL contains a commented example). Never send passwords or service-role/secret keys.
3. Put only the project's https://PROJECT.supabase.co URL and sb_publishable_ public key in dist/checkout-config.js. Keep activated false until ready to test; set true in a controlled test deployment. Verify unauthenticated and non-allowlisted users cannot read/modify requests. Verify authorised users can sign in and review a dummy request. Test retry, rejection, preview artwork and status changes, then remove dummy data and approve launch. Public site must not be enabled until abuse protection and privacy/retention terms are approved.
4. Direct checkout routes: #direct-order (with selected cart items), #orders-admin (admin authentication required). The direct workflow sends one request containing up to ten selected items, contact details, city/PIN, and small compressed illustrative artwork previews. Original print-resolution file storage, payments, email notifications, trusted pricing, stock and delivery are not integrated. Admin list displays latest 100 requests. Daily cap 50 and email rate cap are basic guardrails, not a replacement for CAPTCHA/robust abuse prevention.
5. Free-tier resource limits and inactivity pauses apply. Store no payment card or financial credentials. Export/backup and delete customer records according to a confirmed privacy policy. No paid service needed for initial controlled testing.

## Version 5 — connected Supabase, controlled test mode
Project URL and publishable browser key configured; real checkout remains test-only. API checks on the owner's project passed: malformed input rejected (400), dummy request accepted (200), duplicate retry returned same UUID, unauthenticated private admin list rejected (401). The site test checkout sends only fixed dummy details, no personal information or uploaded artwork. Admin auth and allowlisting remain owner setup tasks; do not set testMode=false or take genuine orders until private access, production rate limiting/abuse protection, prices, policies, and order-review workflow are verified. Temporary dummy order UUID: 464d9dc7-d938-4f35-88ba-9c5896e70577.

## Version 6 — pre-launch handover
Simplified cart-to-test checkout with visible order preview, dummy customer data, automatic request ID and no payment. Private workspace includes request summary, search, status filter, status updates and CSV export. Admin authentication and actual protected-data workflow still need owner testing. The separate `supabase/finalize-prelaunch.sql` strengthens the server-side test-only gate and authorizes the verified owner Auth account; owner must run this migration after creating the Auth user. Read FINAL_LAUNCH_GUIDE.md. No real ordering activation until product, privacy and abuse prevention approval.


## Customer authentication — email and password

The storefront now includes a customer sign-in/register experience at `#account`. It uses the configured Supabase project and the public publishable key only. Customer access tokens and refresh tokens are held in the current browser tab's `sessionStorage`; passwords are never saved by the storefront. Sessions refresh when needed. New accounts require email verification, and customers can request a password-reset email.

**Important: code changes do not activate Supabase Auth or create the customer profile tables automatically.** Before testing customer accounts, the project owner must:

1. Open the Supabase project configured in `dist/checkout-config.js` and confirm it is the intended project.
2. In **Authentication → Providers → Email**, enable email/password sign-up and email confirmation. Configure SMTP / sender settings for reliable verification and password-reset delivery.
3. In **Authentication → URL Configuration**, add the deployed storefront origin to the allowed redirect URLs. For local testing, add the local origin (for example `http://localhost:8000/**`).
4. Confirm the earlier VELNQO request schema and enquiry RPC migrations are already applied. Then review and run `supabase/upgrade-studio-accounts.sql` in the Supabase SQL Editor. This migration expects the earlier V7 request/enquiry schema and must not be run against an unrelated or production database without reviewing its dependencies.
5. Test registration with a new test email, click the verification link, sign in, save a profile, refresh the page, sign out, and use password reset. Then submit a test design enquiry while signed in and confirm it appears only in that account's request history.
6. Review RLS and RPC grants, rate limits, email deliverability, privacy/retention policy and account deletion process before public launch. Never expose a service-role key in the website.

The customer account page shows only requests linked to the authenticated user's Supabase UUID. Guest enquiries remain guest enquiries and are not automatically attached to a newly created account. Payment integration remains out of scope.
