# Changes from your uploaded project

## Packaging

- Removed node_modules, dist, Preview and the offline demo code. The client now always uses the Express API. Kept source photos, illustration, integration tests and applicable licences.
- Excluded the private .env file. Updated .env.example, .gitignore and .vercelignore. The original ZIP still contains secrets. Do not share it.
- Removed Start-Windows.bat, Dockerfile, .dockerignore, compose.yaml and render.yaml from this Vercel-focused copy. Local startup is npm ci followed by npm run dev.
- Removed idb-keyval and Prettier from installed dependencies, moved Vite to development dependencies and retained MongoDB 7.10.1 and Sharp 0.35.6 in the lockfile.

## Backend and deployment

- Split the reusable Express application from its local listener. Added a Vercel Node entry point, routing, security headers, Node 24 setting and /api/health.
- Reuse one bounded MongoDB pool per warm instance. Initialization is shared, retries after a failure and seeds examples with upserts. Fetch only the requested photo when serving an image. Avoid loading full image data for wishlist, chat and status operations.
- Added opt-in evaluation mode with separate collections. No hard-coded reviewer accounts or shared passwords. Existing normal collections and password hashes use the same format as before.
- Lowered the JSON body limit to 4,100,000 bytes and capped new photo data URLs at 1,000,000 characters. The browser automatically resizes and recompresses uploads. The server still validates and re-encodes them to WebP.

## Interface

- Preserved the original blue theme, homepage artwork and shopping flows. Added an app favicon, evaluation guidance, sample labels, clear-all filters and a retry action for initial load errors.
- Show user-uploaded photos without cropping. Improved small-screen layout and photo removal controls. Sample listings no longer invite messages to fictional sellers.

## Verification

Clean dependency install, npm audit, production frontend build and local integration tests against disposable MongoDB passed. The Node handler was tested locally with simulated rewritten requests in evaluation and restricted campus modes. Live Vercel routing, the user's Atlas credentials and physical-device rendering were not tested. No remote data, accounts or hosting settings were changed.
