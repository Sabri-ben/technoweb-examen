import { NextResponse } from "next/server"
import { db } from "@/db"
import { sql } from "drizzle-orm"

export const dynamic = "force-dynamic"

export async function GET() {
  try {
    await db.execute(sql`SELECT 1`)

    return NextResponse.json({
      status: "ok",
      version: process.env.APP_VERSION ?? "dev",
    })
  } catch {
    return NextResponse.json({ status: "error" }, { status: 503 })
  }
}
