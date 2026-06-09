const nodemailer = require("nodemailer");
const logger = require("./logger");

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: +process.env.SMTP_PORT || 587,
  secure: process.env.SMTP_SECURE === "true",
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

exports.sendChallanEmail = async (to, ownerName, opts) => {
  if (!process.env.SMTP_HOST) return;

  const { challanNumber, vehicle_number, violation_type, fine_amount, location, image_url } = opts;

  const html = `
    <div style="font-family:sans-serif;max-width:600px;margin:auto;">
      <h2 style="color:#dc2626;">🚦 Traffic Violation Notice</h2>
      <p>Dear <strong>${ownerName || "Vehicle Owner"}</strong>,</p>
      <p>A traffic violation has been recorded for your vehicle.</p>
      <table style="border-collapse:collapse;width:100%;">
        <tr><td style="padding:8px;border:1px solid #ddd;font-weight:bold;">Challan No.</td><td style="padding:8px;border:1px solid #ddd;">${challanNumber}</td></tr>
        <tr><td style="padding:8px;border:1px solid #ddd;font-weight:bold;">Vehicle No.</td><td style="padding:8px;border:1px solid #ddd;">${vehicle_number}</td></tr>
        <tr><td style="padding:8px;border:1px solid #ddd;font-weight:bold;">Violation</td><td style="padding:8px;border:1px solid #ddd;">${violation_type.replace(/_/g, " ")}</td></tr>
        <tr><td style="padding:8px;border:1px solid #ddd;font-weight:bold;">Fine Amount</td><td style="padding:8px;border:1px solid #ddd;">₹${fine_amount}</td></tr>
        <tr><td style="padding:8px;border:1px solid #ddd;font-weight:bold;">Location</td><td style="padding:8px;border:1px solid #ddd;">${location}</td></tr>
      </table>
      ${image_url ? `<p><img src="${image_url}" style="max-width:100%;margin-top:16px;" alt="Violation Evidence"/></p>` : ""}
      <p style="color:#6b7280;font-size:12px;">This is an automated notice. Please pay the fine within 60 days to avoid additional penalties.</p>
    </div>
  `;

  try {
    await transporter.sendMail({
      from: `"Traffic Management System" <${process.env.SMTP_USER}>`,
      to,
      subject: `Traffic Challan ${challanNumber} — ₹${fine_amount} Fine`,
      html,
    });
    logger.info("Challan email sent to %s", to);
  } catch (err) {
    logger.error("Email send failed: %s", err.message);
    throw err;
  }
};
