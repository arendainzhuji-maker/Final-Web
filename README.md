# Last Stop Mail

Neighbourhood discovery site for Last Stop Mail. Homeowners open a campaign from a postcard QR code and tap a finished advertisement to visit that business. You manage every edition by uploading the ad and pasting its destination URL.

```powershell
npm install
npm run dev
```

Open http://localhost:3000/

Admin: http://localhost:3000/admin

The first sign-in email and password are in `.env.local`. Change the password under Admin → Password before anyone else can reach the site.

Campaign pages look like `/offers/st-albert-december-2026`. That address is what the postcard QR code should open.

See `SETUP.md` for publishing, email, and what is not connected yet.
