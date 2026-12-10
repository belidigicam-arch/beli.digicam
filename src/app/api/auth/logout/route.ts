import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {
  DEMO_SESSION_COOKIE,
  getDemoSessionCookieOptions,
  isSupabaseConfigured,
} from "@/lib/security/validation";

export async function POST() {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set(DEMO_SESSION_COOKIE, "", {
    ...getDemoSessionCookieOptions(0),
    maxAge: 0,
  });

  return response;
}
