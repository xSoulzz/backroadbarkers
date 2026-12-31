# Managing Backroad Barkers availability

## For Bree

1. Open **Owner sign-in** in the footer and choose **Calendar** after signing in. You can also use **Salon owner sign-in** on the Contact page with the same private key.
2. Choose a day and set a start time in Kaslo time. Use **Add another time** for each extra opening. Allow enough time between appointments for the services you offer.
3. To use the same times on other dates, choose **Select multiple dates** and tap those days. Your first date stays selected. Review the list and remove any unwanted dates with ×.
4. Choose **Publish time** or **Publish … openings** to make your selection public immediately. Already listed times are skipped. You can publish up to 100 openings together.
5. Customers can request a time by email or contact you directly. An email request does not reserve it. Check that the time is still free before confirming.
6. To take an opening off the calendar, select a single day, press the time marked × and choose **Remove**. Do this when you accept an appointment or need time off. To reschedule, remove the old opening and publish a new one.
7. Choose **Sign out** in the Salon desk or **Exit owner mode** on the Contact page when finished. Refreshing the page also signs you out.

The availability table stores only dates and times. The same database also holds the Salon desk posts, drafts and photos. There is no client database or sync with a personal calendar.

## For the site operator

Use Node 24.12+ or Node 26 with current timezone data. Run npm ci and npm run calendar:key in a private terminal. The second command creates or displays the local secret in .env.calendar.local. Share the key privately with Bree. Never put it in a VITE_ variable or the public folder.

For development run npm run dev. For production run npm run build and npm start with HTTPS through a reverse proxy. Set HOST and PORT if needed (defaults 127.0.0.1 and 3000). Serve the app and /api/availability from the same origin, forwarding Authorization and GET, POST, PUT and DELETE. Route /api/content to this server too, with a request limit of at least 3 MB. The owner key grants both calendar and publishing access. See OWNER.md for daily use. Static file hosting alone cannot run the calendar.

Use a single instance with a persistent writable volume. Set CALENDAR_DB to an absolute SQLite path on that volume outside dist. Schedule regular SQLite backups including all photos and private drafts, and test restoration before handoff. The default is availability.sqlite in the working directory. Set CALENDAR_KEY in the server secret manager to a random 64-character hex string. It overrides the local file. Rotate the secret and restart to revoke access. Do not expose the development server or log authorization headers. A new database starts empty.

