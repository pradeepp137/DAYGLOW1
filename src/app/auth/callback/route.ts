import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

function redirectToLogin(origin: string) {
  const loginUrl = new URL("/login", origin);
  loginUrl.searchParams.set("error", "google_oauth");
  return NextResponse.redirect(loginUrl);
}

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");

  if (!code) {
    return redirectToLogin(requestUrl.origin);
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);

    if (error) {
      console.error("OAuth code exchange failed:", error.message);
      return redirectToLogin(requestUrl.origin);
    }

    if (!data.user) {
      console.error("OAuth code exchange returned no authenticated user.");
      return redirectToLogin(requestUrl.origin);
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("date_of_birth")
      .eq("id", data.user.id)
      .maybeSingle();

    if (profileError) {
      console.error("OAuth profile lookup failed:", profileError.message);
      return redirectToLogin(requestUrl.origin);
    }

    if (!profile?.date_of_birth) {
      return NextResponse.redirect(
        new URL("/complete-profile", requestUrl.origin)
      );
    }

    const next = requestUrl.searchParams.get("next");
    const redirectUrl = next?.startsWith("/")
      ? new URL(next, requestUrl.origin)
      : new URL("/dashboard", requestUrl.origin);

    if (redirectUrl.origin !== requestUrl.origin) {
      return NextResponse.redirect(new URL("/dashboard", requestUrl.origin));
    }

    return NextResponse.redirect(redirectUrl);
  } catch (error) {
    console.error("OAuth callback failed:", error);
    return redirectToLogin(requestUrl.origin);
  }
}
