import { NextResponse, type NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  const hasSession = request.cookies.getAll().some(c => c.name.startsWith("sb-"));

  const isProtected = ["/dashboard", "/settings", "/jobs", "/candidates"]
    .some((p) => request.nextUrl.pathname.startsWith(p));

  if (!hasSession && isProtected) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  if (hasSession && ["/login", "/signup"].includes(request.nextUrl.pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = "/dashboard";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};