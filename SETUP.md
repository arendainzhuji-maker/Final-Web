# Last Stop Mail setup

## Run it

1. Install Node.js 20 or newer from https://nodejs.org/
2. In this folder:

```powershell
npm install
npm run dev
```

3. Open http://localhost:3000/
4. Sign in at http://localhost:3000/admin using the email and password in `.env.local`.

The starter edition is **St. Albert — December 2026**. Its 12 cards are labelled placeholders. They link to example.com until you replace them.

## Add a business

1. Open Admin → Campaigns → Manage.
2. Drop a PNG, JPG, WEBP, or PDF onto an empty position, or onto a placeholder you want to replace.
3. Enter the business name, paste the exact page you want homeowners to open, and choose a category.
4. Positions 1–6 are the postcard front. Positions 7–12 are the back. Drag a card to another position to reorder it.
5. Click **Save draft**. The public page does not change yet.
6. Click **Preview** to check it.
7. Click **Publish changes**. The whole advertisement is now the link, and the live page updates.

Nothing is cropped. The uploaded file is stored as-is and shown at its own shape.

## Postcard QR code

On the campaign page, open **Edition details, dates, and QR code**. Copy the URL or download the QR image. Print that URL. Old published URLs keep working after you archive an edition.

## Subscribers and inquiries

Newsletter signups and advertising inquiries are saved in the database immediately. View them under Admin → Subscribers and Admin → Inquiries. Export subscribers as CSV from that page. The export includes the consent wording and the time consent was given.

The signup box is unchecked until a person chooses to subscribe. Scanning a QR code does not subscribe anyone. Unsubscribe links are stored with each subscriber. The unsubscribe page asks them to confirm, so a preview scanner cannot remove them by accident.

## What is not connected yet

These features are built and stay off until you add the values in `.env.local`:

- **Email delivery.** Leave `SMTP_HOST`, `SMTP_USER`, and `SMTP_PASS` empty and no email is sent. Inquiries and subscribers are still saved. When SMTP is set, new subscribers get a confirmation with an unsubscribe link, and inquiries are sent to `NOTIFY_EMAIL`.
- **Email marketing software.** Set `NEWSLETTER_WEBHOOK_URL` to a Mailchimp, Brevo, Kit, or Zapier catch hook. Each new or renewed subscriber is posted as JSON: `email`, `neighbourhood`, `consentAt`, and `source`.
- **Mailing address.** `MAILING_ADDRESS` is currently `St. Albert, Alberta`. Put your civic address there before you send commercial email. Canadian anti-spam rules expect the sender's mailing address in the message.
- **Supabase.** This site does not use Supabase. Accounts, campaigns, subscribers, inquiries, analytics, and advertisement files are stored on disk:
  - Database: `data/last-stop-mail.sqlite`
  - Advertisements: `data/uploads/`

  That keeps the site working with no cloud account. It also means the host must keep that `data` folder. A serverless host that wipes the disk, including a default Vercel deploy, will not keep uploads or the database. Run it on a computer, a VPS, or any Node host with a persistent disk.

## Reset the admin password

Set `ADMIN_PASSWORD` to the new password and `ADMIN_RESET_PASSWORD=true`, restart the server, sign in, then set `ADMIN_RESET_PASSWORD` back to `false`.

## Analytics

Admin → Performance counts landing-page visits, advertisement clicks, click-through rate, signups, and inquiries. Clicks are opens, not sales or customers.
