# Campus Cart

A student marketplace for used textbooks, cycles, electronics and hostel essentials. Students list items with up to four photos, browse by price and condition, save favourites, negotiate in private messages and arrange campus pickup. Sellers edit, mark sold, relist or delete their own listings. Prices are in Indian rupees. The application does not process payments.

## Run on Windows

1. Stop the previous server with Ctrl+C. Extract into a fresh folder. Open the folder containing package.json in VS Code.
2. Use Node.js 24. Run the following in PowerShell if starting fresh.

       Copy-Item .env.example .env

3. Edit .env locally. Set MONGODB_URI to your own connection string including the database name. You may instead copy your existing .env into the new folder and update its credentials. Use the Atlas host exactly as displayed in Connect → Drivers. Percent-encode reserved characters in the password. Keep .env private.
4. Run the following from the project folder.

       npm ci
       npm run dev

5. Visit http://localhost:3000 and keep the terminal open. The command builds React then starts Express. After changing frontend code, rebuild. For a previously built app, use npm start.

To use previous accounts locally, keep your original database name, NODE_ENV=development and EVALUATION_MODE=false. To rehearse the internship demo, set EVALUATION_MODE=true and restart. Switching modes changes the collections in use. Existing records remain in their original collections.

## Choose the right access mode

| Mode | Account access | Collections |
| --- | --- | --- |
| Local development | Any email unless restricted in .env | users, sessions, items, messages |
| Internship evaluation | Any valid email format, no invite required | evaluation_users, evaluation_sessions, evaluation_items, evaluation_messages |
| Campus production | Configured email suffix and invite code | users, sessions, items, messages |

Evaluation mode is opt-in. Anyone with access to the URL can create accounts and upload listings. Use only test details. Guests see examples, signed-in reviewers see shared test listings. Samples have no active seller and cannot receive messages. The nine examples seed when the collection is empty, unless SEED=false. Disable evaluation mode after review. Separate collections prevent accidental mixing through the app. Use a separate Atlas database and restricted credentials for stronger isolation.

## Deploy the full app on Vercel

1. Rotate previously exposed passwords in Atlas. Create or use a database user with readWrite only on the intended database. Restrict it to the correct cluster. Allow access from the intended network, including the deployment's outbound network. A local IP access entry alone may not cover the host.
2. Put this folder's contents at the root of a private Git repository. Confirm the root contains package.json, vercel.json, api/ and src/. Check git status before pushing. Never upload .env, credentials, generated builds or the original project ZIP.
3. Import the repository in Vercel. Use the Vite preset and Node 24. The included configuration builds dist and routes /api/* to the Node function. Do not configure npm start as the build command.
4. Set environment variables for the deployment before building. Never prefix secrets with VITE_. Keep local .env out of deployment and let Vercel set NODE_ENV.
5. Deploy. Open /api/health on the deployed domain and confirm OK. Then run the walkthrough below on the live URL. Test access in a signed-out browser before sharing the link with reviewers.

| Variable | Internship evaluation | Campus production |
| --- | --- | --- |
| MONGODB_URI | Required private URI with database name | Required private URI with database name |
| EVALUATION_MODE | true | false |
| CAMPUS_NAME | Your display name for the campus | Your college name |
| EMAIL_DOMAIN | Omit | Required domain without @ |
| CAMPUS_CODE | Omit | Required private invite of at least 12 characters |
| SEED | true for examples | Ignored |

Redeploy after changing settings. No additional file storage service is needed. A profile with a matching email suffix and shared invite is not proof of email ownership. Add email verification or institutional sign-in before opening registration to real students.

## Reviewer walkthrough

1. Sign up as a seller with a unique test email and password. Upload a photo and publish a ₹799 calculator.
2. Keep the seller window open. Use a separate incognito window to register a second account as the buyer. Look for the new listing, save it and refresh.
3. Open the buyer's saved item and message the seller. Reply in the seller's Messages tab. Allow about five seconds while the inbox is visible.
4. Edit the price, try search and filters, mark sold and relist. A sold item should stay in Saved and disappear from Explore.
5. Remove your test listing. Deletion removes associated conversations and wishlist entries.

## Development and testing

- src/main.jsx, src/Art.jsx and src/style.css contain the React screens, SVG hero and styles.
- app.js implements authentication, permissions, photo storage and the API. server.js starts local Express. api/market.js is the Vercel entry point.
- shared.js contains validation and examples. public/photos holds their static images.
- In a separate terminal run npm test against a running local server on port 3000 with a disposable database and open registration. The integration test creates three random test users and removes its test listing. Avoid running it on live data.
- This is a small-project implementation. It loads listing metadata and the signed-in user's chat history together and polls for changes. For a larger rollout, add pagination, shared rate limiting across instances, moderation, storage quotas and backups. Review Vercel plan eligibility and usage before sharing an internship deployment.
