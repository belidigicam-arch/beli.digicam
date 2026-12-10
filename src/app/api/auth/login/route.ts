import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {
  checkLoginRateLimit,
  DEMO_SESSION_COOKIE,
  getDemoSessionCookieOptions,
  isAdminEmail,
  isSupabaseConfigured,
  sanitizeText,
  signDemoSession,
  toSafeSlug,
  toSessionUserFromSupabase,
  validateLoginInput,
  verifyAdminPassword,
} from "@/lib/security/validation";
import type { SessionUser } from "@/types/catalog";

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Format payload JSON tidak valid." },
      { status: 400 }
    );
  }

  const validated = validateLoginInput(body);
  if (!validated.ok) {
    return NextResponse.json(
      { error: validated.error, fieldErrors: validated.fieldErrors },
      { status: 400 }
    );
  }

  const { email, password } = validated.data;
  const clientIp =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip")?.trim() ||
    "local";
  const rateCheck = checkLoginRateLimit(`${clientIp}:${email}`);
  if (!rateCheck.allowed) {
    return NextResponse.json(
      {
        error: `Terlalu banyak percobaan masuk. Coba lagi dalam ${
          rateCheck.retryAfterSeconds ?? 60
        } detik.`,
      },
      { status: 429 }
    );
  }

  const rawBody = body as Record<string, unknown>;
  const mode = rawBody.mode === "register" ? "register" : "login";
  const displayName = sanitizeText(rawBody.name, 80);

  if (mode === "register" && isAdminEmail(email)) {
    return NextResponse.json(
      { error: "Email admin tidak dapat didaftarkan melalui formulir pelanggan." },
      { status: 403 }
    );
  }

  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    if (!supabase) {
      return NextResponse.json(
        { error: "Koneksi Supabase tidak tersedia." },
        { status: 500 }
      );
    }

    if (mode === "register") {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            name: displayName || email.split("@")[0] || "Pelanggan",
          },
        },
      });

      if (error) {
        return NextResponse.json(
          { error: error.message || "Pendaftaran akun gagal." },
          { status: 400 }
        );
      }

      if (!data.user) {
        return NextResponse.json(
          {
            error:
              "Pendaftaran berhasil. Silakan periksa email untuk verifikasi sebelum masuk.",
          },
          { status: 200 }
        );
      }

      const sessionUser = toSessionUserFromSupabase(data.user);
      return NextResponse.json({
        user: sessionUser,
        redirectTo: sessionUser.role === "admin" ? "/admin" : "/",
        mode: "supabase",
      });
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error || !data.user) {
      return NextResponse.json(
        { error: "Email atau kata sandi tidak valid." },
        { status: 401 }
      );
    }

    const sessionUser = toSessionUserFromSupabase(data.user);
    return NextResponse.json({
      user: sessionUser,
      redirectTo: sessionUser.role === "admin" ? "/admin" : "/",
      mode: "supabase",
    });
  }

  // Demo fallback authentication
  const isAdmin = isAdminEmail(email);
  if (isAdmin) {
    const validAdminPassword = await verifyAdminPassword(password);
    if (!validAdminPassword) {
      return NextResponse.json(
        { error: "Email atau kata sandi tidak valid." },
        { status: 401 }
      );
    }
  }

  const sessionUser: SessionUser = {
    id: isAdmin ? "demo-admin" : `demo-${toSafeSlug(email, 60) || "customer"}`,
    email,
    name:
      displayName ||
      (isAdmin ? "Admin Beli Digicam" : email.split("@")[0] || "Pelanggan"),
    role: isAdmin ? "admin" : "customer",
  };

  const token = await signDemoSession(sessionUser);
  const response = NextResponse.json({
    user: sessionUser,
    redirectTo: sessionUser.role === "admin" ? "/admin" : "/",
    mode: "demo",
  });

  response.cookies.set(
    DEMO_SESSION_COOKIE,
    token,
    getDemoSessionCookieOptions()
  );

  return response;
}
