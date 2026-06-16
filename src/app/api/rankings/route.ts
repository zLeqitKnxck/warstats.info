import { NextResponse } from "next/server";

import { ClashApiError, getRankingBundle } from "@/lib/clash/client";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const bundle = await getRankingBundle(searchParams.get("location") || "global");
    return NextResponse.json(bundle);
  } catch (error) {
    if (error instanceof ClashApiError) {
      return NextResponse.json(
        {
          error: error.message,
          reason: error.reason,
          status: error.status,
          errorCode: error.code,
          hint: error.hint
        },
        { status: error.status }
      );
    }
    return NextResponse.json({ error: "Unexpected rankings API error" }, { status: 500 });
  }
}
