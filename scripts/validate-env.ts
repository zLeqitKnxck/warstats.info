const required = ["NEXT_PUBLIC_SITE_URL"] as const;

const optionalWithDefaults = {
  CLASH_ROYALE_API_BASE_URL: "https://api.clashroyale.com/v1"
};

const errors: string[] = [];
const warnings: string[] = [];

for (const key of required) {
  if (!process.env[key]) errors.push(`${key} is required.`);
}

if (!process.env.CLASH_ROYALE_API_TOKEN && process.env.USE_MOCKS !== "true") {
  errors.push("CLASH_ROYALE_API_TOKEN is required unless USE_MOCKS=true.");
}

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
if (siteUrl) {
  try {
    const parsed = new URL(siteUrl);
    if (parsed.hostname === "www.warstats.info") {
      warnings.push("Use https://warstats.info as NEXT_PUBLIC_SITE_URL; www redirects to the apex domain.");
    }
    if (parsed.protocol !== "https:" && parsed.hostname !== "localhost") {
      warnings.push("NEXT_PUBLIC_SITE_URL should use https in production.");
    }
  } catch {
    errors.push("NEXT_PUBLIC_SITE_URL must be a valid absolute URL.");
  }
}

const baseUrl = process.env.CLASH_ROYALE_API_BASE_URL || optionalWithDefaults.CLASH_ROYALE_API_BASE_URL;
try {
  new URL(baseUrl);
} catch {
  errors.push("CLASH_ROYALE_API_BASE_URL must be a valid absolute URL.");
}

console.log("WarStats environment validation");
console.log(`- NEXT_PUBLIC_SITE_URL: ${process.env.NEXT_PUBLIC_SITE_URL || "missing"}`);
console.log(`- CLASH_ROYALE_API_BASE_URL: ${baseUrl}`);
console.log(`- CLASH_ROYALE_API_TOKEN configured: ${Boolean(process.env.CLASH_ROYALE_API_TOKEN)}`);
console.log(`- USE_MOCKS: ${process.env.USE_MOCKS || "false"}`);

for (const warning of warnings) console.warn(`Warning: ${warning}`);

if (errors.length) {
  for (const error of errors) console.error(`Error: ${error}`);
  process.exit(1);
}

console.log("Environment looks ready.");
