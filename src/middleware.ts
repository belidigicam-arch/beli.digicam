import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import {
  DEMO_SESSION_COOKIE,
  isAdminSupabaseUser,
  isSupabaseConfigured,
  readDemoSession,
} from "@/lib/security/validation";

function isApiAdminPath(pathname: string): boolean {
  return pathname === "/api/admin" || pathname.startsWith("/api/admin/");
}

function buildLoginRedirect(request: NextRequest): NextResponse {
  const loginUrl = new URL("/login", request.url);
  const { pathname, search } = request.nextUrl;
  const target = pathname.startsWith("/admin") ? `${pathname}${search}` : "/admin";
  loginUrl.searchParams.set("redirect", target);
  return NextResponse.redirect(loginUrl);
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isApi = isApiAdminPath(pathname);

  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  if (isSupabaseConfigured()) {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!.trim();
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!.trim();

    const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          for (const { name, value } of cookiesToSet) {
            request.cookies.set(name, value);
          }
          response = NextResponse.next({
            request: {
              headers: request.headers,
            },
          });
          for (const { name, value, options } of cookiesToSet) {
            response.cookies.set(name, value, options);
          }
        },
      },
    });

    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      if (isApi) {
        return NextResponse.json(
          { error: "Silakan login terlebih dahulu." },
          { status: 401 }
        );
      }
      return buildLoginRedirect(request);
    }

    if (!isAdminSupabaseUser(user)) {
      if (isApi) {
        return NextResponse.json(
          { error: "Akses ditolak: hanya admin yang diizinkan." },
          { status: 403 }
        );
      }
      return buildLoginRedirect(request);
    }

    return response;
  }

  // Demo mode: verify HMAC-signed HttpOnly cookie
  const token = request.cookies.get(DEMO_SESSION_COOKIE)?.value;
  const sessionUser = await readDemoSession(token);

  if (!sessionUser) {
    if (isApi) {
      return NextResponse.json(
        { error: "Silakan login terlebih dahulu." },
        { status: 401 }
      );
    }
    return buildLoginRedirect(request);
  }

  if (sessionUser.role !== "admin") {
    if (isApi) {
      return NextResponse.json(
        { error: "Akses ditolak: hanya admin yang diizinkan." },
        { status: 403 }
      );
    }
    return buildLoginRedirect(request);
  }

  return response;
}

export const config = {
  matcher: ["/admin", "/admin/:path*", "/api/admin/:path*"],
};
