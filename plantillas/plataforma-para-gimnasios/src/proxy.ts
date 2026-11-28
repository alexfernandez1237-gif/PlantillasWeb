import { NextResponse, type NextRequest } from "next/server";

/**
 * Chequeo optimista: si no hay cookie de sesión, las áreas privadas redirigen al ingreso.
 * La verificación real (sesión válida, gimnasio y rol) se hace en el servidor, en cada página y acción.
 */
export function proxy(request: NextRequest) {
  const hasSession = request.cookies.has("gym_session");
  if (!hasSession) {
    const url = request.nextUrl.clone();
    url.pathname = "/ingresar";
    url.search = `?next=${encodeURIComponent(request.nextUrl.pathname + request.nextUrl.search)}`;
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/app/:path*", "/admin/:path*"],
};
