import { site } from "./config";

type Mail = { to: string; subject: string; text: string; replyTo?: string };

export async function sendMail(message: Mail) {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    return { sent: false as const, reason: "smtp_not_configured" as const };
  }
  const nodemailer = await import("nodemailer");
  const port = Number(process.env.SMTP_PORT || 587);
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: port === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
  await transporter.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to: message.to,
    replyTo: message.replyTo || site.inquiriesEmail,
    subject: message.subject,
    text: message.text,
  });
  return { sent: true as const };
}

export async function notifySubscriber(input: {
  email: string;
  neighbourhood: string;
  consentAt: string;
  unsubscribeUrl: string;
}) {
  const hook = process.env.NEWSLETTER_WEBHOOK_URL?.trim();
  let webhook = "not_configured";
  if (hook) {
    try {
      const response = await fetch(hook, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: input.email,
          neighbourhood: input.neighbourhood,
          consentAt: input.consentAt,
          source: "last-stop-mail",
        }),
      });
      webhook = response.ok ? "delivered" : "failed";
    } catch {
      webhook = "failed";
    }
  }

  const mail = await sendMail({
    to: input.email,
    subject: "You're subscribed to Last Stop Mail",
    text: [
      "You're on the list for neighbourhood offers from Last Stop Mail.",
      "",
      `Neighbourhood: ${input.neighbourhood}`,
      `Sender: Last Stop Mail, ${site.mailingAddress}`,
      `Contact: ${site.inquiriesEmail}`,
      "",
      "You can unsubscribe at any time:",
      input.unsubscribeUrl,
    ].join("\n"),
  }).catch(() => ({ sent: false as const, reason: "failed" as const }));

  return { webhook, emailSent: mail.sent };
}

export async function notifyInquiry(input: {
  businessName: string;
  contactName: string;
  email: string;
  phone: string;
  neighbourhood: string;
  message: string;
  sourcePath: string;
  service?: string;
  city?: string;
  quantity?: string;
  details?: string;
  industry?: string;
}) {
  return sendMail({
    to: site.inquiriesEmail,
    replyTo: input.email,
    subject: `${input.service || "Inquiry"} from ${input.businessName}`,
    text: [
      `${input.contactName} sent a request to Last Stop Mail.`,
      "",
      `Name: ${input.contactName}`,
      `Email: ${input.email}`,
      `Business: ${input.businessName}`,
      `Phone: ${input.phone || "Not provided"}`,
      `Service: ${input.service || "Not specified"}`,
      `City: ${input.city || "Not provided"}`,
      `Community or neighbourhoods: ${input.neighbourhood || "Not provided"}`,
      `Quantity: ${input.quantity || "Not provided"}`,
      `Industry: ${input.industry || "Not provided"}`,
      `Page: ${input.sourcePath || "/"}`,
      "",
      input.details || "",
      input.message ? `\nAdditional information:\n${input.message}` : "",
    ]
      .filter((line) => line !== "")
      .join("\n"),
  }).catch(() => ({ sent: false as const, reason: "failed" as const }));
}
