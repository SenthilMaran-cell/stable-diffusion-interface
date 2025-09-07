import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { gradioUrl, prompt, negativePrompt, steps, cfgScale, width, height } = await request.json()

    if (!gradioUrl) {
      return NextResponse.json({ error: "Missing Gradio URL" }, { status: 400 })
    }

    if (!prompt) {
      return NextResponse.json({ error: "Missing prompt" }, { status: 400 })
    }

    
    const simulatedResponse = {
      image: `/placeholder.svg?height=${height}&width=${width}`,
    }

    return NextResponse.json(simulatedResponse)
  } catch (error) {
    console.error("Error generating image:", error)
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unknown error" }, { status: 500 })
  }
}
