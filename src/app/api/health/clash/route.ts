import { NextResponse } from "next/server";

import { checkClashApiHealth } from "@/lib/clash/client";

export async function GET() {
  const health = await checkClashApiHealth();
  return NextResponse.json(health, {
    status: health.ok ? 200 : 503,
    headers: {
      "Cache-Control": "no-store"
    }
  });
}
