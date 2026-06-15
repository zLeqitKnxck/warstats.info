import { NextResponse } from "next/server";

import { ClashApiError, getPlayerBundle } from "@/lib/clash/client";

export async function GET(_request: Request, { params }: { params: Promise<{ tag: string }> }) {
  try {
    const { tag } = await params;
    const bundle = await getPlayerBundle(tag);
    return NextResponse.json(bundle);
  } catch (error) {
    if (error instanceof ClashApiError) {
      return NextResponse.json(
        { error: error.message, reason: error.reason, status: error.status, errorCode: error.code, hint: error.hint },
        { status: error.status }
      );
    }
    return NextResponse.json({ error: "Unexpected player API error" }, { status: 500 });
  }
}
