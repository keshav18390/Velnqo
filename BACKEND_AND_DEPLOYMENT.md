# VELNQO — backend, admin and deployment notes

## Architecture

The browser runs static HTML/CSS/JavaScript. It uses the configured Supabase URL and publishable browser key for Auth and restricted PostgreSQL RPC operations. The database source implements protected private data/functions and explicit admin allowlisting. A separate Google Form fallback and optional private Google Apps Script integration also exist. No separate custom Node/Express/PHP server is required by this snapshot.

## Set up an independent staging database

For a completely **new empty test project**, review the SQL files and the original guides first, then:
1. Create test Auth users with separate verified email accounts; use unique passwords. Disable public signups initially while testing the private admin setup.
2. Run `website/supabase/setup.sql` in the new project's SQL Editor.
3. Review `finalize-prelaunch.sql`: it contains an existing owner-specific authorization rule. Adapt the owner predicate to the staging owner in a working copy before running it. Keep the full-order gate disabled. Verify the owner admin authorization.
4. Run `enable-enquiries.sql` only if you want to test genuine **quote/enquiry** flow in staging. It is not an order/payment activation script.
5. Run `upgrade-studio-accounts.sql` after the enquiry migration, as described in README_V8.md. Inspect verification results.
6. For admin access, the database requires a verified authenticated user **and** an explicitly allowlisted Auth user UUID. Use the example in setup.sql with actual staging-user UUIDs; never use shared passwords. Validate that non-admin users cannot access or change requests.
7. In the working copy's checkout-config.js, enter the staging project URL and staging publishable browser key and activate only for controlled tests. Keep testMode true. Configure Supabase Auth website URL / allowed redirects for staging, verified email and suitable SMTP before public account signup.
8. Only if needed, configure the optional Google sync per the next section.

These instructions are for staging; **do not blindly execute these scripts on the existing project**, particularly migrations that may already have run. Inspect existing state, take an authorized backup, review differences and test on a separate project before making any database changes. A fresh Supabase project does not contain the live database records.

## Database map

Private schema `velnqo_private` includes (across the supplied migrations):
- `admins`: approved authentication user IDs.
- `requests`: submitted requests/enquiries and their metadata.
- `launch_settings`, `enquiry_settings`: activation controls.
- `customer_profiles`: account-linked customer profile information.
- `google_sync_config`: optional sync settings and private token.

Core public RPCs (see the supplied SQL for exact signatures, validations and grants):

| RPC | Purpose |
| --- | --- |
| velnqo_submit_request | constrained direct request submission |
| velnqo_admin_list | authorized admin request listing |
| velnqo_admin_status | authorized request status update |
| velnqo_enquiry_available | enquiry availability |
| velnqo_submit_enquiry | enquiry submission |
| velnqo_studio_available | studio enquiry availability |
| velnqo_customer_profile | authenticated customer profile |
| velnqo_customer_save_profile | authenticated profile update |
| velnqo_customer_requests | own account-linked request history |
| velnqo_submit_studio_enquiry | studio enquiry submission |
| velnqo_google_sync | optional restricted Google integration |

Database permissions and authorization must be reviewed and tested on the intended deployment. The publishable key is not admin authorization. Never place a service-role key, secret key, database password, sync token or SMTP credential in browser JavaScript, a shared ZIP or a public repository.

## Existing project access and optional data transfer

The existing live site uses `dist/checkout-config.js`; the current source configuration is activated and testMode is true. The publishable browser configuration is included exactly as used by the published frontend. It is insufficient to administer the project or sign in as an admin.

If the developer needs the **actual existing Supabase project**, the project owner should grant a separate authorized account/access using the project's access settings and only the appropriate scope. Admin portal access and Supabase dashboard/project access are different. Grant no permissions to production unless required. If the developer also needs a current schema or data backup, obtain an authorized schema-only export / reviewed migration diff and, only where necessary, a protected backup directly from that project. Do not share customer data or passwords in the source handover. Confirm retention and access controls first. Production database state was not verified in this handover.

## Optional Google Sheets / email sync

Original instructions: README_V8.md. The SQL file `optional-google-sync.sql` creates an initially disabled integration, and the included `integrations/VELNQO_Google_Sync.gs` is the Apps Script source. Use a separate private staging Sheet and Script project, configure Script Properties:
- SUPABASE_URL
- PUBLISHABLE_KEY
- SYNC_TOKEN (owner-only, generated in the test database)
- SHEET_ID
- SEND_ACK=false initially

Only after testing the setup, enable the optional sync and authorize a manual `velnqoSync` run. If appropriate, install the polling trigger with `installVelnqoSyncTrigger`. Configure acknowledgements only per the original README's instructions and with opted-in verified test records. The separate Google Form's actual settings, Sheet contents and private deployed Apps Script state are not exported in the ZIP. Access is provided by the owner through the Google account.

## Important gaps before real sales

The snapshot contains designed, interactive storefront and enquiry flows, but a paid-order gateway with verified server-side payments, courier/COD enablement, live inventory, confirmed real catalogue/prices, return/shipping policy, secure production-resolution artwork storage, public SMTP/account readiness and robust abuse prevention need review or further development. Some tools and renderings are illustrative; no verified manufacturing-specific 3D model is guaranteed. The old README contains historical version notes; read README_V8.md and FINAL_LAUNCH_GUIDE.md for more recent guidance. Avoid activating full orders without resolving production gaps.

## Developer test checklist

- [ ] Back up original source and authorized database schema; isolate staging.
- [ ] Check navigation, layouts, animations, catalogue and product images on mobile/desktop.
- [ ] Check customization, preview, text/image transformations, gift builder and cart.
- [ ] Verify customer login, profile and own enquiry history with synthetic accounts.
- [ ] Verify logged-out and authenticated non-admin accounts cannot read or modify protected requests.
- [ ] Verify the authorized admin queue, statuses, filters and CSV with synthetic records.
- [ ] Exercise validation, retry, error states and safe integration settings.
- [ ] Review original source for public URLs before publishing a new environment; replace them as needed.
- [ ] Get owner approval of changes and deploy staging; only then release to production.
