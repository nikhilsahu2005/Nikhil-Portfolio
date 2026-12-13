import { NextResponse } from "next/server";
import { fallbackRepositories, getRepositories } from "@/lib/github";

export const revalidate = 3600;

export async function GET() {
  const live = await getRepositories();
  const repositories = live.length ? live : fallbackRepositories();
  return NextResponse.json({
    repositories,
    source: live.length ? "github" : "resume-fallback",
    unavailable: live.length === 0,
  }, { headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" } });
}
