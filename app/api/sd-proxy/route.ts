import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  try {
    const url = new URL(request.url)
    const sdUrl = url.searchParams.get("sdUrl")
    const endpoint = url.searchParams.get("endpoint") || "/sdapi/v1/sd-models"

    if (!sdUrl) {
      return NextResponse.json({ error: "Missing sdUrl" }, { status: 400 })
    }

    const target = `${sdUrl}${endpoint}`
    const res = await fetch(target, { cache: "no-store" })
    if (!res.ok) {
      return NextResponse.json({ error: `Upstream ${res.status} ${res.statusText}` }, { status: res.status })
    }
    const data = await res.json()
    return NextResponse.json(data)
  } catch (error) {
    console.error("Proxy GET error:", error)
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unknown error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { sdUrl, endpoint = "/sdapi/v1/txt2img", payload = {} } = body || {}

    if (!sdUrl) {
      return NextResponse.json({ error: "Missing sdUrl" }, { status: 400 })
    }

    const target = `${sdUrl}${endpoint}`
    const res = await fetch(target, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })

    if (!res.ok) {
      const t = await res.text().catch(() => "")
      return NextResponse.json({ error: `Upstream ${res.status} ${res.statusText} ${t}` }, { status: res.status })
    }

    const data = await res.json()
    return NextResponse.json(data)
  } catch (error) {
    console.error("Proxy POST error:", error)
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unknown error" }, { status: 500 })
  }
}
