import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/session";

export async function proxy(request: NextRequest) {
    if (!request.cookies.has(SESSION_COOKIE)) {
        return NextResponse.redirect(new URL("/signin", request.url));
    }

    return NextResponse.next();

}

export const config = {
        matcher: ["/", "/reservations/:path*"],
    };