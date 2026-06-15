# Vercel + IONOS Deployment

Primary domain: `https://warstats.info`

## Vercel Domains

Add both:

- `warstats.info`
- `www.warstats.info`

Wait until Vercel shows **Valid Configuration**.

## IONOS DNS Records

Set:

| Type | Host | Value |
| --- | --- | --- |
| A | `@` | `216.198.79.1` |
| CNAME | `www` | `cname.vercel-dns.com` |

## Important IONOS Notes

- Do not enable an IONOS Webspace connection for this domain.
- Do not enable IONOS CDN or Cloudflare while Vercel manages SSL/CDN, unless you intentionally configure a separate edge layer.
- Remove AAAA records for `@` and `www` if Vercel does not require them.
- DNS propagation can take time.
- Vercel SSL issuance can take several minutes after DNS is valid.

## Redirects And Canonicals

- `NEXT_PUBLIC_SITE_URL` must be `https://warstats.info`.
- `www.warstats.info` redirects to `warstats.info` through `middleware.ts`.
- SEO metadata, sitemap and canonical URLs use `NEXT_PUBLIC_SITE_URL`.
- No Vercel preview URL should be used as canonical in production.

## Common Errors

### `404 Not Found nginx`

Likely cause: traffic is still pointing at IONOS Webhosting/CDN instead of Vercel.

Fix:
- Re-check A and CNAME records.
- Disable IONOS Webspace assignment.
- Remove stale redirects or proxy/CDN settings at IONOS.

### `ERR_SSL_PROTOCOL_ERROR`

Likely cause: SSL/CDN/DNS conflict.

Fix:
- Confirm Vercel domain status.
- Ensure no IONOS CDN/Cloudflare layer is intercepting TLS.
- Remove unexpected AAAA records.
- Wait for Vercel SSL provisioning.

### Clash Royale API IP Error

If `/api/health/clash` returns `IP_NOT_ALLOWED`, use a fixed-IP proxy or a fixed-IP VPS. See `docs/clash-api-vercel-ip-issue.md`.
