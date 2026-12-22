# Tulja Bhavani Self Drive Cars

[Phase 2 setup, operational assumptions and staging checklist](docs/booking.md) covers availability, checkout, storage, payments and the booking dashboard.

The project includes the public site, fleet and daily-rate administration. The homepage, fleet list and individual car pages run on Next.js App Router with TypeScript, Tailwind CSS and shadcn/ui components. Drizzle manages PostgreSQL on Supabase. Customer profiles are unnecessary for enquiries.

## Run locally

Use Node.js 24 and npm. Run these commands from the project root in PowerShell.

```powershell
npm ci
Copy-Item .env.example .env.local
npm run dev
```

Skip the copy if you have an existing environment file. Open [the site](http://localhost:3000). With `DEMO_MODE=true`, no external accounts are needed. The demo has a read-only sample fleet, an unavailable admin sign-in, an empty sitemap and a noindex directive. Use a new port with `npm run dev -- --port 3020` if needed.

The fleet filters immediately by name, type, seats, fuel, transmission and maximum daily rate. Sorting and filters are saved in the URL. Resetting filters keeps the selected dates. Dates use India time and change the first 24-hour rate and the enquiry message. In live mode a date search excludes occupied cars. A reservation is confirmed only by a verified payment webhook.

## Settings

Keep `.env.local` out of Git. Never paste a database connection string, admin password or server key into a client component or `NEXT_PUBLIC_*` variable.

| Variable | Value |
| --- | --- |
| `DEMO_MODE` | Set to `true` for the sample fleet. Use `false` for database inventory and the admin area. |
| `SITE_URL` | Absolute canonical origin of the website, including HTTPS on Vercel. |
| `CALL_NUMBER` | Verified international number with country code and digits only. Blank uses the configured main number. |
| `WHATSAPP_NUMBER` | Verified WhatsApp number in the same format. Blank uses the configured main number. |
| `DATABASE_URL` | Server-only Supabase Postgres URL with a role allowed to read and manage the fleet. Use a pooler URL for Vercel and a direct or session connection for migrations. |
| `SUPABASE_URL` | Project URL without a trailing slash. Required at build time for the public image allowlist. |
| `SUPABASE_PUBLISHABLE_KEY` | Project publishable key for Auth and Storage. No service-role key is required. |
| `ADMIN_USER_IDS` | Comma-separated, trusted Supabase Auth user UUIDs. Keep the list in sync with the Storage policy. |

[config/site.ts](config/site.ts) holds the business identity, address, hours, map lookup, palette, logo, banner images, kilometre enquiry options, navigation, FAQ, policies and offers. Change the SVG or its path when replacing the temporary logo. The published fleet and rates live in Postgres so staff can update them without a redeploy. Restart the server after changing environment settings and rebuild after changing static content.

## Supabase setup

1. Create a Supabase project. Put its settings in `.env.local` and set `DEMO_MODE=false`. Use a protected database connection. The runtime client uses two connections per instance with prepared statements disabled.
2. Run `npm run db:migrate` against the intended project. The checked-in migration creates `cars` with row-level security and no general client access. Use `npm run db:generate` after changes to [the schema](db/schema.ts) and review generated SQL before applying it.
3. Enable email and password sign-in. Provision the staff user in Supabase Auth. Put that user's UUID in `ADMIN_USER_IDS`. There is no public registration page and no default login. The server verifies the user and allowlist on every admin read and write.
4. In the Supabase SQL editor, run [db/storage.sql](db/storage.sql) once. First replace `array[]::uuid[]` with a list in the form `array['actual-staff-uuid']::uuid[]` using the same trusted UUIDs. For later staff changes, update the existing insert policy as well as the environment. Verify the `car-photos` bucket is public and no other policies grant untrusted write access.
5. Apply migration 0004 and run `npm run db:seed` to create five **unpublished** drafts from the owner fleet in [config/site.ts](config/site.ts). Conflicting IDs or slugs are skipped. Check any old sample drafts with matching slugs before publishing. Demo mode displays these five vehicles without database access. Thar costs ₹2,500 for 12 hours and ₹3,500 for 24 hours. The five-seater Baleno, Glanza and Swift cost ₹1,300 for 12 hours and ₹2,200 for 24 hours. The 12-hour offers are for direct enquiries only. A single rate currently applies all week. Confirm fuel, seats, gearbox, colours, deposit and availability in admin and provide privacy-checked photos and a booking contact for Baleno 2 (currently using the main number) before publishing. Only the twelve redacted WebP copies belong on the site. Never upload originals with readable plates, including background vehicles.
6. Restart and visit [admin](http://localhost:3000/admin). Add a vehicle or edit a draft. Give each physical car a unique URL slug that includes its model. Check the specs, remove sample illustrations, upload a real photo and select Published. Select Featured to include it on the homepage. Each save accepts one JPEG, PNG or WebP up to 4 MB and 24 megapixels. The server decodes, resizes and converts it to WebP. Up to ten images are supported.
7. Enter prices in rupees. Amounts are stored in integer paise. The standard rate alone applies every day. To use a weekend rate set both rates and choose the days. Leave prices empty to show “Price on request”. A blank deposit means unconfirmed. A zero deposit is an explicit policy choice. Vehicles without rates are excluded from budget searches.

**Only upload public car photographs.** Removing a picture or car removes the database reference. Review detached public objects in Storage and remove them separately if needed, including any left by a failed save. Never upload customer documents here.

## Verification

```powershell
npm run lint
npm run typecheck
npm test
npm run build
npm start
```

In another terminal, run the browser suite against a local demo build with Google Chrome installed.

```powershell
$env:BASE_URL = "http://localhost:3000"
npm run test:e2e
```

Alternatively, install Playwright Chromium and set `CHROME_CHANNEL=chromium`. The browser tests use desktop and mobile viewports. They cover the gallery, calendar, selected dates, filters, directions fallback, metadata, public routes and admin guard. Vitest runs price and validation checks plus a real SQL migration and database checks in an isolated PGlite instance. Numeric prices in tests are synthetic fixtures.

Before release, test with a separate staging project. Confirm access is denied to an unlisted user. Create a draft, publish with a real photo, update the rates and days, verify the live listing, then unpublish the test record. Verify the WhatsApp recipient and message, phone dialler and map pin on a phone. Check the production homepage and fleet in mobile Lighthouse, targeting 90 or better for performance, accessibility and SEO, with LCP below 2.5 seconds. The demo deliberately fails the crawlability check.

## Vercel

1. Import the Git repository as a Next.js project, select Node.js 24 and use the default project root. Install with `npm ci` and build with `npm run build`.
2. Use separate environment settings per deployment. Preview can use `DEMO_MODE=true`. For production, apply the migration and Storage policy to the live project, set `DEMO_MODE=false`, add the remaining settings above, and set the final domain in `SITE_URL`.
3. Deploy, then check the canonical URLs, sharing image, /robots.txt, /sitemap.xml, photos, contact actions and admin login. Only published real cars and completed policies belong in the live sitemap. Check metrics again on the actual domain.

## Replace or confirm before launch

- The supplied name, Nagaram address, 24-hour opening and [pickup pin](https://maps.app.goo.gl/BoCK3QciaytNa83g8) are configured. If the location changes, update both the shared link and the coordinates in `site.pickupMap`.
- Both contact links use +91 93926 74485 by default.
- Review the sample branding and illustrated banner. The owner gallery uses verified-prefixed WebP files. Legacy sample illustrations are unused by the fleet. The generated WebP files are in [public](public) and [public/fleet](public/fleet). See [artwork prompts and provenance](docs/artwork.md).
- Enter verified rates, applicable weekend days and deposits. Confirm plan availability, included distance, extra hours and kilometres, grace periods, late fees, damage cover, delivery and zero-deposit terms. Configure approved rates in the rental dashboard.
- Supply current offers and the approved cancellation and refund, terms, privacy and document policies. Empty policy pages are marked pending and excluded from indexing. Check the FAQ wording.
- Reviews start empty. Only customers with a paid, returned booking can submit one. Check for personal details before publishing.

## Phase 3 setup and staging checks

1. Finish the [booking setup](docs/booking.md). Apply `npm run db:migrate` before deploying the new webhook. It writes an SMS record in the payment transaction even when delivery is disabled. Use a separate staging database first.
2. Review [the starter copy](config/guides.ts) and run `npm run db:content` with the intended database in `.env.local`. Existing page keys are preserved. Nagaram, Secunderabad, Hyderabad and three blog posts start published. ECIL, AS Rao Nagar, Uppal, Tarnaka and Moula Ali are draft guides until verified. Demo displays all eight. Only Nagaram is a pickup point. Leave distance blank until verified. Check the configured delivery rate, map key and checkout distance separately.
3. Open `/admin/community` as an allowlisted administrator. Use lowercase hyphenated slugs and plain text. Separate paragraphs with a blank line. Uncheck Publish to hide a page or review. Verify that unpublished guides disappear from the live sitemap. Check home, area and vehicle JSON-LD with the Schema.org validator.
4. Use two Supabase test phone identities distinct from the admin login. Check that each sees only its own bookings and printable invoices at `/account`. Phone OTP uses the existing Supabase SMS provider. No editable customer profile is needed. Invoices show captured rental charges and separate adjustments. Have the business verify invoice fields before tax use.
5. Request a later return, quote it in admin and accept in My trips. A quote reserves no time. The exclusion constraint applies at acceptance. Additional charges are recorded for manual collection and the original km allowance remains unchanged. Confirm this workflow before launch. Test cancellation before pickup and process applicable refunds separately in the rental dashboard. Return a paid trip, submit a review and verify visibility before and after moderation.
6. Optional booking SMS uses [Twilio Messages](https://www.twilio.com/docs/messaging/api/message-resource). Configure the server-only Twilio settings in [.env.example](.env.example) and Vercel. Verify sender and template approval for India before enabling. Set `BOOKING_SMS_TEMPLATE` to approved text using any of `{car}`, `{reference}`, `{pickup}`, `{return}` (dates in IST), then set `BOOKING_SMS_ENABLED=true` and redeploy. Keep disabled for preview. No credentials or template are supplied.
7. With a controlled staging recipient, replay the same captured-payment event. Expect a single confirmation record. Accepted indicates provider submission only. Review delivery in Twilio. Admin can send queued, disabled or rejected messages after setup. Check provider records manually for stuck sending or uncertain review states before any further contact.

## Current launch mode

`site.onlineBooking` is false in [config/site.ts](config/site.ts). Customers use WhatsApp and phone. Date selection helps prepare an enquiry. Staff confirm availability and record bookings manually. Owner enquiries also use direct contact. Online checkout, My trips and payment webhooks are disabled.

For the contact-only launch, set `SITE_URL`, `CALL_NUMBER` and `WHATSAPP_NUMBER` with the country code and digits only for both numbers. Set `DEMO_MODE=false` and leave `DATABASE_URL` unset to use the configured fleet and published starter guides without Supabase. Verify both links before going live. Supplying a database switches inventory and content to database records. Complete the online service setup and staging checks before re-enabling online booking.

## Phase 4 · Car owners and cities

Run `npm run db:migrate` before deploying. Migration 0003 assigns existing cars to Hyderabad and creates the RLS-protected owner inbox. No additional secrets are needed. Configure Supabase phone OTP and its rate limits, admin IDs and the approved privacy notice before collecting real enquiries. Include owner data use and retention in your privacy review.

- Open `/attach-car`. Preview disables submission. Live owners verify their Indian mobile number with the existing OTP flow. Signed-in owners can reuse their verified number. The form records consent through submission and stores the name, verified mobile number, branch, model, year, timestamp and status. Retrying the same submission ID creates one row.
- Open `/admin/owners` as an administrator. Check the number and branch, then change the status from new to contacted or closed. Closing keeps the record. Apply your approved retention and deletion process in the database. The enquiry never publishes a vehicle or implies an earnings agreement.
- Only Hyderabad has a verified pickup point. See `/cities/hyderabad`. To enable another city, append a verified entry to `branches` in [config/site.ts](config/site.ts) and redeploy. Use a unique lowercase URL slug for `id`, a city name, a unique pickup label including the city for `area`, and a `map` with verified HTTPS URL, latitude and longitude. Keep Hyderabad first. Keep IDs stable and retain branches with active bookings. No additional city, phone number, revenue share or rate has been assumed.
- Choose the branch when adding a new vehicle in admin. Each physical vehicle stays assigned to one branch. Use globally unique car slugs. Prices come from each vehicle. INR, IST, support contacts, payment account and rental rules are shared. The homepage and existing neighbourhood guides feature the original location. City pages, search and checkout use the selected fleet and delivery origin.
- In staging, test two cities with separate cars. Change city, apply filters and dates, open a car, check directions and the WhatsApp message, then verify the checkout pickup and delivery quote. Test a mismatched car and pickup. Confirm only the correct car can be held. Run `npm test` for simulated branch isolation and database-backed owner actions. Run the browser suite in demo mode.
