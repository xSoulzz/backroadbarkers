# Managing Backroad Barkers availability

## For Bree

1. Open Contact, then Salon owner sign-in beneath the calendar. Paste your private calendar key and choose Manage calendar. A password manager can keep it for you.
2. Choose a day and set a start time in Kaslo time. Publish time makes one opening public immediately. Repeat for other openings. Allow enough space between starts for the services you offer.
3. Customers can request a time by email or contact you directly. An email request does not reserve it. Check that the time is still free before confirming.
4. When you accept an appointment or need time off, select the day, press the time marked × and choose Remove. To reschedule, remove the old opening and publish a new one.
5. Choose Exit owner mode when finished. Refreshing the page also signs you out.

The availability table stores only dates and times. The same database also holds the Salon desk posts, drafts and photos. There is no client database or sync with a personal calendar.

## For the site operator

Use Node 24.12+ or Node 26 with current timezone data. Run npm ci and npm run calendar:key in a private terminal. The second command creates or displays the local secret in .env.calendar.local. Share the key privately with Bree. Never put it in a VITE_ variable or the public folder.

For development run npm run dev. For production run npm run build and npm start with HTTPS through a reverse proxy. Set HOST and PORT if needed (defaults 127.0.0.1 and 3000). Serve the app and /api/availability from the same origin, forwarding Authorization and GET, POST, PUT and DELETE. Route /api/content to this server too, with a request limit of at least 3 MB. The owner key grants both calendar and publishing access. See OWNER.md for daily use. Static file hosting alone cannot run the calendar.

Use a single instance with a persistent writable volume. Set CALENDAR_DB to an absolute SQLite path on that volume outside dist. Schedule regular SQLite backups including all photos and private drafts, and test restoration before handoff. The default is availability.sqlite in the working directory. Set CALENDAR_KEY in the server secret manager to a random 64-character hex string. It overrides the local file. Rotate the secret and restart to revoke access. Do not expose the development server or log authorization headers. A new database starts empty.

