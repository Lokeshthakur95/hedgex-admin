const { SendMailClient } = require("zeptomail");
const fs = require("fs");
const path = require("path");
const handlebars = require("handlebars");
const {
  REGISTRATION_TEMPLATE,
  OTP_TEMPLATE,
  LOGIN_TEMPLATE,
  HEDGE_ACK,
  REJECT_KYC,
  CONTACT_US_ADMIN,
  CONTACT_US_ACK,
  WALLET_STATUS_TEMPLATE // 👈 add this in utils/constants.js
} = require("../utils/constants");
const {
  ZEPTOMAIL_URL,
  ZEPTOMAIL_TOKEN,
  ZEPTOMAIL_FROM_ADDRESS,
  ZEPTOMAIL_FROM_NAME,
} = require("../../config/envs");

const client = new SendMailClient({
  url: ZEPTOMAIL_URL,
  token: ZEPTOMAIL_TOKEN,
});

const templateDir = path.resolve(__dirname, "../views/emailTemplates");
const compileTemplate = (name) => {
  const filePath = path.join(templateDir, `${name}.hbs`);
  if (!fs.existsSync(filePath)) throw new Error(`Template not found: ${filePath}`);
  const src = fs.readFileSync(filePath, "utf-8");
  return handlebars.compile(src);
};

const templates = {
  [OTP_TEMPLATE]: compileTemplate(OTP_TEMPLATE),
  [REGISTRATION_TEMPLATE]: compileTemplate(REGISTRATION_TEMPLATE),
  [LOGIN_TEMPLATE]: compileTemplate(LOGIN_TEMPLATE),
  [HEDGE_ACK]: compileTemplate(HEDGE_ACK),
  [REJECT_KYC]: compileTemplate(REJECT_KYC),
  [CONTACT_US_ADMIN]: compileTemplate(CONTACT_US_ADMIN),
  [CONTACT_US_ACK]: compileTemplate(CONTACT_US_ACK),
  [WALLET_STATUS_TEMPLATE]: compileTemplate(WALLET_STATUS_TEMPLATE), // ✅ added
};

// 🖼️ Inline image loader
const loadInlineImage = (fileName, cid) => {
  const filePath = path.resolve(__dirname, "../views/assets", fileName);
  if (!fs.existsSync(filePath)) {
    console.warn(`⚠️ Missing image: ${fileName}`);
    return null;
  }
  const buffer = fs.readFileSync(filePath);
  return {
    content: buffer.toString("base64"),
    mime_type: "image/png",
    cid,
  };
};

const commonImages = [
  loadInlineImage("logo.png", "logoLight"),
  loadInlineImage("facebook.png", "facebook"),
  loadInlineImage("insta.png", "insta"),
  loadInlineImage("telegram.png", "telegram"),
  loadInlineImage("twitter.png", "twitter"),
  loadInlineImage("discord.png", "discord"),
  loadInlineImage("youtube.png", "youtube"),
].filter(Boolean);

// 💌 Email Specs
const emailSpecs = {
  [OTP_TEMPLATE]: {
    subject: "Your OTP Code",
    text: (data) => `Your OTP is: ${data}`,
    html: (data) => templates[OTP_TEMPLATE]({ data }),
    attachments: commonImages,
  },
  [REGISTRATION_TEMPLATE]: {
    subject: "Registration Successful",
    text: (data) => `Hi ${data.email}, your registration was successful!`,
    html: (data) => templates[REGISTRATION_TEMPLATE]({ data }),
    attachments: commonImages,
  },
  [LOGIN_TEMPLATE]: {
    subject: "Login Successful",
    text: (data) => `Hi ${data.email}, your login was successful!`,
    html: (data) => templates[LOGIN_TEMPLATE]({ data }),
    attachments: commonImages,
  },
  [HEDGE_ACK]: {
    subject: "Hedge Created Successfully",
    text: (data) => `Hi ${data.email}, hedge created successfully!`,
    html: (data) => templates[HEDGE_ACK]({ data }),
    attachments: commonImages,
  },
  [REJECT_KYC]: {
    subject: "KYC Rejected by Admin",
    text: (data) => `Hi ${data.email}, admin rejected your KYC!`,
    html: (data) => templates[REJECT_KYC]({ data }),
    attachments: commonImages,
  },
  [CONTACT_US_ADMIN]: {
    subject: "New Contact-Us Submission",
    text: (data) => `New message from ${data.name} <${data.email}>: ${data.message}`,
    html: (data) => templates[CONTACT_US_ADMIN]({ data }),
    attachments: commonImages,
  },
  [CONTACT_US_ACK]: {
    subject: "Thank you for contacting Hedgex",
    text: (data) => `Hi ${data.name}, we received your message: ${data.message}`,
    html: (data) => templates[CONTACT_US_ACK]({ data }),
    attachments: commonImages,
  },
  [WALLET_STATUS_TEMPLATE]: {
    subject: "Wallet Status Updated",
    text: (data) => `Hi ${data.name}, your wallet status is now ${data.status}`,
    html: (data) => templates[WALLET_STATUS_TEMPLATE](data),
    attachments: commonImages,
  },
};

// 📨 Send Email
async function sendEmail({ to, template: templateKey, data }) {
  const spec = emailSpecs[templateKey];
  if (!spec) throw new Error(`Invalid template key: ${templateKey}`);

  const payloadData =
    data && typeof data.toObject === "function" ? data.toObject() : data;

  const mailPayload = {
    from: {
      address: ZEPTOMAIL_FROM_ADDRESS,
      name: ZEPTOMAIL_FROM_NAME,
    },
    to: [
      {
        email_address: {
          address: to,
          name: payloadData.name || to,
        },
      },
    ],
    subject: spec.subject,
    textbody: spec.text(payloadData),
    htmlbody: spec.html(payloadData),
    inline_images: spec.attachments,
  };

  try {
    const resp = await client.sendMail(mailPayload);
    console.log("✅ Email sent:", templateKey, "→", to);
    return resp;
  } catch (err) {
    console.error("❌ Error sending email:", err);
    if (err.response?.body) console.error("→ Zepto Response:", err.response.body);
    throw err;
  }
}

module.exports = sendEmail;
