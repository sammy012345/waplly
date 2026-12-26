# Waplly store profiles

1. Run [store.sql](store.sql) once in the [project SQL Editor](https://supabase.com/dashboard/project/hoycdxssllchxbmkzfjt/sql/new). This creates a new table with one profile per Supabase Auth user and row level security. If the table already exists, inspect it before applying changes.
2. Enable email sign-in and add https://sammy012345.github.io/waplly/pages/vendor_store_management.html to the [redirect URL allowlist](https://supabase.com/dashboard/project/hoycdxssllchxbmkzfjt/auth/url-configuration).
3. Set the public publishable key in [store-config.js](../store-config.js) using [API Keys](https://supabase.com/dashboard/project/hoycdxssllchxbmkzfjt/settings/api-keys). Never put a secret or service role key in GitHub Pages. Publish the change.
4. Open Store Management and sign in via email. Save a draft and reload. Only its owner should see it. Publish to make the profile, address and contact details public. Use Store Preview → Share Store and check the link in a private window. Unpublish and reload the private window to confirm the profile is unavailable.

Without a key the editor saves only in the current browser. No drafts upload automatically. The dashboard role selector is still a demo. These settings connect only the store profile, not the catalog or order system. Images are resized client-side and stored as WebP data URLs in the profile row. The vendored browser SDK is @supabase/supabase-js 2.121.0.
