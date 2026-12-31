# VELNQO — Complete developer handover

**Snapshot:** Published site version 28, exported 28 December 2026.
**Website:** https://velnqo-studio.remarkablefancy16.chatgpt.site/
**Private orders portal:** https://velnqo-studio.remarkablefancy16.chatgpt.site/#orders-admin
**Source commit:** `41c29b452bbacf229b9afb3ca56f20646370e8a7`

This handover began from the existing editable website source snapshot. The original tracked files were checked against the recorded source commit before local improvements were applied. The `website/` directory in this package now contains the reviewed non-payment improvements described in `IMPLEMENTATION_STATUS.md`. Nothing was deployed or modified on the live site.

## 1. Run the website on a laptop

1. Extract the ZIP. Open the `VELNQO_Developer_Handover/website` folder in VS Code or any editor.
2. **Before testing:** The included checkout-config.js contains the existing public Supabase project URL and browser publishable key, and is activated in test mode. Make a working copy of `website/`, then copy the provided `checkout-config.example.js` over the working copy's `dist/checkout-config.js`. This disconnects the existing backend. Do not submit the existing Google Form from a test copy.
3. Open a terminal in the working copy of `website/`.
4. With Python 3 installed, run:

   ```sh
   python -m http.server 8000 --directory dist
   ```

   On Windows, `py -m http.server 8000 --directory dist` also works. Alternatively, use a local static web server such as VS Code Live Server with `dist/` as the web root.
5. Open http://localhost:8000/ in your browser.

No npm install, React build or Node server is required for the existing static frontend. Serve the whole `dist/` directory, including every image and nested asset. A disconnected copy previews the frontend; backend features require an independently configured test database.

## 2. Where to change each feature

| Feature / responsibility | Source |
| --- | --- |
| Page entry, script loading, markup | `dist/index.html` |
| Brand design, responsive layout, colors, primary CSS | `dist/style.css` |
| Main storefront routing, catalogue, cart, wishlist, local demo, product and gift workflows | `dist/app.js` |
| Homepage / founder story / animation | `dist/home-experience.js`, `dist/home-experience.css`, `dist/founder-story.css`, motion and polished-motion files |
| Expanded storefront, Discover hub and shopping tools | `dist/experience-v18.js`, `dist/experience-v18.css` |
| Hanging garments, catalogue gallery, product view | `dist/hanging-rack.*`, `dist/catalogue-gallery.*`, `dist/product-360.js` |
| Personalisation studio, print design, motifs, previews | `dist/creative-studio.*`, `dist/studio-v8.js`, `dist/reference-studio.js`, `dist/auto-motif.js`, `dist/print-surface.js` |
| Customer registration/login/profile, account and enquiry history | `dist/customer-v8.js` |
| Direct checkout, enquiries, protected admin queue, backend access | `dist/direct-orders.js`, `dist/checkout-config.js` |
| Receipt | `dist/receipt.js` |
| Images, logos and graphics | Image files under `dist/`, including nested assets |
| Supabase PostgreSQL tables, functions, permissions and migrations | `supabase/*.sql` |
| Optional Google Sheets sync and enquiry acknowledgement | `integrations/VELNQO_Google_Sync.gs`, `supabase/optional-google-sync.sql` |
| Original setup notes | `README.md`, `README_V8.md`, `FINAL_LAUNCH_GUIDE.md` |

The real order/admin portal is part of this single-page application, not a separate repository. Open `/#orders-admin` for the protected admin queue. `/#direct-order` is the direct checkout request route. The legacy browser-local admin/demo is not the production protected admin workspace. Review the latest source and newer documentation rather than relying only on the earliest historical README.

## 3. Database and integration setup

Read **BACKEND_AND_DEPLOYMENT.md** in this handover first, and then the original SQL and guides in `website/`. Use a new test Supabase project for development. An already-running project should **not** have old migrations replayed indiscriminately.

The package contains application/database schema source, not a dump of live data or an export of dashboard ownership. It does not include admin passwords, database passwords, service-role or secret keys, private Sheets data, sync tokens, customer records, auth user records, or session cookies. The existing frontend contains intentionally public browser configuration. Supabase ownership, invitations, real Auth users and private integrations are administered separately by their owner.

## 4. Safe team workflow

- Keep a pristine ZIP as backup; edit a separate working copy.
- Create a private Git repository under VELNQO ownership if you want version control; invite the developer with only the required permissions.
- Use a test database and synthetic data. Review all SQL, permissions, and integration endpoints before deploying.
- Test mobile and desktop, especially the Studio, cart, checkout, customer account, enquiry workflow, and admin authorization. Use a staging deployment before changing the live site.
- To deploy independently, publish all files within `dist/` to a suitable static host. The original `.openai/hosting.json` is retained for reference, not a hosting credential. Do not reuse it to overwrite the existing ChatGPT Site. Changing the original published Site requires the owner's authorized publishing workflow, or ask the owner to apply reviewed source changes.
- The original Site and production Supabase project were not changed by this handover. No production checkout, data modification or authorization probes were attempted.

## 5. Completion status

Frontend and SQL source: included. JavaScript syntax checked. The archived source integrity is recorded in SOURCE_MANIFEST.sha256. The existing production database's actual schema, current policies, records, user memberships, SMTP, Google Apps Script deployment, and integration status were not independently exported or verified. Source documentation identifies important unfinished production work; don't mistake the current enquiry/test workflows for a fully operational paid-order system.

## 6. Reviewed improvement package

See `IMPLEMENTATION_STATUS.md` for the non-payment improvements, validation results and remaining production prerequisites. Payment provider code and payment migrations are intentionally excluded from this package. The changes are local to this handover copy; the live hosted site and live Supabase project have not been changed.
