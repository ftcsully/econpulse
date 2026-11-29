import { NextRequest, NextResponse } from "next/server";
import { syncNews } from "@/lib/news";
export const maxDuration = 60;
export async function GET(request: NextRequest) { const auth = request.headers.get("authorization"); if (!process.env.CRON_SECRET || auth !== `Bearer ${process.env.CRON_SECRET}`) return NextResponse.json({ error: "Unauthorized" }, { status: 401 }); return runSync(); }
export async function POST() { return runSync(); }
async function runSync() { try { const imported = await syncNews(); return NextResponse.json({ ok: true, imported }); } catch (error) { console.error(error); return NextResponse.json({ ok: false, error: "Could not sync feeds" }, { status: 500 }); } }
