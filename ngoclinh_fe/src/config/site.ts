// Set SITE_URL to the public origin when deploying. Never infer it from request headers.
const configuredUrl = process.env.SITE_URL?.trim();

function parseSiteUrl(value: string | undefined): URL | undefined {
  if (!value) return undefined;
  const url = new URL(value);
  if (
    !["http:", "https:"].includes(url.protocol) ||
    url.username ||
    url.password
  ) {
    throw new Error("SITE_URL phải là URL HTTP hoặc HTTPS công khai.");
  }
  return new URL(url.origin);
}

export const siteUrl = parseSiteUrl(configuredUrl);
