export function getEnv(key, fallback = "") {
  return process.env[key] || fallback;
}

export const integrations = {
  hasMongo() {
    return Boolean(process.env.MONGODB_URI);
  },
  hasGoogleOAuth() {
    return Boolean(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET);
  },
  hasCloudinary() {
    return Boolean(
      process.env.CLOUDINARY_CLOUD_NAME &&
        process.env.CLOUDINARY_API_KEY &&
        process.env.CLOUDINARY_API_SECRET
    );
  },
  hasRazorpay() {
    return Boolean(
      process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET
    );
  },
  hasShiprocket() {
    return Boolean(
      process.env.SHIPROCKET_EMAIL && process.env.SHIPROCKET_PASSWORD
    );
  },
  hasSmtp() {
    return Boolean(
      process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS
    );
  },
  hasMarketingSmtp() {
    return Boolean(
      process.env.MARKETING_SMTP_HOST &&
        process.env.MARKETING_SMTP_USER &&
        process.env.MARKETING_SMTP_PASS
    );
  },
};

export function getAppUrl() {
  return (
    process.env.NEXT_PUBLIC_APP_URL ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000")
  );
}

export function getIntegrationStatus() {
  return {
    mongodb: integrations.hasMongo(),
    googleOAuth: integrations.hasGoogleOAuth(),
    cloudinary: integrations.hasCloudinary(),
    razorpay: integrations.hasRazorpay(),
    shiprocket: integrations.hasShiprocket(),
    smtp: integrations.hasSmtp(),
    marketingSmtp: integrations.hasMarketingSmtp(),
  };
}

