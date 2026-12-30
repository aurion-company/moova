import { NextResponse, type NextRequest } from "next/server";

const LANG_COOKIE_NAME = "moova_lang";

const BYPASS_PREFIXES = [
  "/api",
  "/_next",
  "/brand",
  "/favicon",
  "/manifest",
  "/sw.js",
  "/robots.txt",
  "/sitemap.xml",
];

function shouldBypass(pathname: string): boolean {
  if (BYPASS_PREFIXES.some((p) => pathname.startsWith(p))) return true;
  // Ignora arquivos estáticos com extensão (.png, .svg, .js, .css, etc.)
  if (/\.[a-z0-9]+$/i.test(pathname)) return true;
  return false;
}

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (shouldBypass(pathname)) {
    return NextResponse.next();
  }

  // Prefixo explícito /us ou /es na URL -> define header + cookie e faz rewrite transparente
  if (pathname === "/us" || pathname.startsWith("/us/")) {
    const targetPath = pathname === "/us" ? "/" : pathname.slice(3);
    const url = request.nextUrl.clone();
    url.pathname = targetPath;
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set("x-moova-lang", "en");
    const response = NextResponse.rewrite(url, {
      request: { headers: requestHeaders },
    });
    response.cookies.set(LANG_COOKIE_NAME, "en", {
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
    });
    return response;
  }

  if (pathname === "/es" || pathname.startsWith("/es/")) {
    const targetPath = pathname === "/es" ? "/" : pathname.slice(3);
    const url = request.nextUrl.clone();
    url.pathname = targetPath;
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set("x-moova-lang", "es");
    const response = NextResponse.rewrite(url, {
      request: { headers: requestHeaders },
    });
    response.cookies.set(LANG_COOKIE_NAME, "es", {
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
    });
    return response;
  }

  // Prefixo explícito /pt -> limpa para pt-BR e redireciona para rota raiz
  if (pathname === "/pt" || pathname.startsWith("/pt/")) {
    const targetPath = pathname === "/pt" ? "/" : pathname.slice(3);
    const url = request.nextUrl.clone();
    url.pathname = targetPath;
    const response = NextResponse.redirect(url);
    response.cookies.set(LANG_COOKIE_NAME, "pt-BR", {
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
    });
    return response;
  }

  // Sem prefixo na URL: se o usuário já escolheu EN ou ES, mantém o sufixo /us ou /es em todas as telas!
  const cookieLang = request.cookies.get(LANG_COOKIE_NAME)?.value;
  if (request.method === "GET" && (cookieLang === "en" || cookieLang === "es")) {
    const prefix = cookieLang === "en" ? "/us" : "/es";
    const target = `${prefix}${pathname === "/" ? "" : pathname}${search}`;
    return NextResponse.redirect(new URL(target, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
