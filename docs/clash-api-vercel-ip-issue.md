# Clash Royale API And Vercel IP Issue

## Problem

The official Clash Royale API allows API keys only from configured IP addresses. Vercel Serverless deployments, especially on Hobby-style setups, do not provide a stable outbound IP for every request.

That can cause:

```text
Invalid authorization: API key does not allow access from IP ...
```

This is not a WarStats token leak and not a frontend bug. It means the official API rejected the server IP that Vercel used for that request.

## Why It Happens

- The Clash Royale API token is restricted by IP.
- Vercel functions can egress from changing IP addresses.
- The token works only when the current outbound IP is on the API key allowlist.

## Recommended Solutions

### A. API Proxy With Stable IP

Run a small API proxy on infrastructure with a fixed outbound IP. The proxy calls the official API and WarStats calls the proxy.

Set:

```env
CLASH_ROYALE_API_BASE_URL=https://your-proxy.example.com/v1
CLASH_ROYALE_API_TOKEN=proxy-or-official-token
```

All WarStats endpoints use the central base URL automatically.

### B. VPS With Fixed IP

Deploy WarStats or only the API proxy on a VPS with a static outbound IP. Add that IP to the Clash Royale developer portal key configuration.

### C. Vercel Pro/Enterprise Network Option

If your Vercel plan provides a stable egress/networking solution, configure that IP with the Clash Royale API key. Confirm availability with Vercel before relying on it.

## WarStats Health Check

Open:

```text
https://warstats.info/api/health/clash
```

Example success:

```json
{
  "ok": true,
  "baseUrl": "https://api.clashroyale.com/v1",
  "tokenConfigured": true,
  "checkedAt": "2026-06-15T18:00:00.000Z"
}
```

Example IP-blocked response:

```json
{
  "ok": false,
  "errorCode": "IP_NOT_ALLOWED",
  "message": "The configured Clash Royale API token is not allowed from this server IP.",
  "hint": "Use a proxy or deploy on a server with a fixed outbound IP."
}
```

The health route never returns the token.
