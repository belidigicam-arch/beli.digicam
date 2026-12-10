import { NextRequest, NextResponse } from "next/server";
import { verifyAdminSession } from "@/lib/security/validation";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const auth = await verifyAdminSession(request);
  return NextResponse.json({
    authenticated: auth.authenticated,
    isAdmin: auth.isAdmin,
    user: auth.user,
    mode: auth.mode,
  });
}
