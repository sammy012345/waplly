# Waplly store profiles

1. Run [store.sql](store.sql) once in the [project SQL Editor](https://supabase.com/dashboard/project/hoycdxssllchxbmkzfjt/sql/new). This creates a new table with one profile per Supabase Auth user and row level security. If the table already exists, inspect it before applying changes.
2. Enable email sign-in and add https://sammy012345.github.io/waplly/pages/vendor_store_management.html to the [redirect URL allowlist](https://supabase.com/dashboard/project/hoycdxssllchxbmkzfjt/auth/url-configuration).
3. Set the public publishable key in [store-config.js](../store-config.js) using [API Keys](https://supabase.com/dashboard/project/hoycdxssllchxbmkzfjt/settings/api-keys). Never put a secret or service role key in GitHub Pages. Publish the change.
4. Open Store Management and sign in through the shared welcome page. Save a draft and reload. Only its owner should see it. Publish to make the profile, address and contact details public. Use Store Preview → Share Store and check the link in a private window. Unpublish and reload the private window to confirm the profile is unavailable.

The optional guest editor saves drafts in the current browser. Importing a local draft requires an explicit action. The catalog and order system still use demo data. Images are resized client-side and stored as WebP data URLs in the profile row. The vendored browser SDK is @supabase/supabase-js 2.121.0.

## Shared customer and vendor sign-in

In Supabase Authentication → URL Configuration, set Site URL to
`https://sammy012345.github.io/waplly/pages/welcome.html` and add this exact URL to Redirect URLs. Keep the previous Store Management redirect for older links.

Enable email sign-in with the default magic link template. For SMS OTP enable Phone and configure an SMS provider. For Google enable Google in Supabase and register the callback shown there in Google Cloud (https://hoycdxssllchxbmkzfjt.supabase.co/auth/v1/callback). Keep provider secrets inside Supabase.

Customer and vendor are self-service workspaces under one Supabase identity. Neither grants admin privileges. Only store profiles use database access policies. Product drafts and delivery addresses are stored by account in the current browser. Other dashboard metrics are examples. The demo admin screens are public and must never contain private data.

## Email troubleshooting

Use [Auth logs](https://supabase.com/dashboard/project/hoycdxssllchxbmkzfjt/logs/auth-logs) to check the time of the request. Supabase's built-in sender restricts delivery to organization members and has a low rate limit. For other vendors, configure [custom SMTP](https://supabase.com/dashboard/project/hoycdxssllchxbmkzfjt/settings/auth) in the project's email settings. Verify the sender domain and enter provider credentials only in Supabase. Check the email provider's delivery and bounce logs if Supabase accepts the request but the message never arrives.

Users with an existing password can sign in without a new magic link. Signed-in email users can set a password in the dashboard sidebar. New registrations may still require email confirmation. Keep confirmation enabled.
