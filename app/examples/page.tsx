"use client"

import Link from "next/link"
import { useCallback } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { useToast } from "@/hooks/use-toast"
import { Copy, ExternalLink } from "lucide-react"

type Example = {
  title: string
  modelLink: string
  positive: string
  negative: string
  sampler: string
  steps: number
  cfgScale: number
  seed: number
}

const EXAMPLES: Example[] = [
  {
    title: "Plant Milk 🌿 - Model Suite",
    modelLink: "https://civitai.com/api/download/models/1714002?type=Model&format=SafeTensor&size=pruned&fp=fp16",
    positive:
      "masterpiece, ultra-HD, cinematic lighting, photorealistic, impressionism, high detail, dramatic lighting, best quality, very aesthetic, 8k, fisheye, simple pastel gradient verde background, thick clouds, half up, from above, multicolored white hair, windy hair, swept bangs, blush, pretty, korean, choker, emotionless, dynamic angle, dynamic pose, portrait, girl, victorian black dress, no_socks, garden, decorative, white boots, half-closed_eyes, looking away, sitting, sunset, pastel cyan eyes, flat outline, flat vector illustration, chromatic aberration",
    negative:
      "bad quality, worst quality, lowres, jpeg artifacts, bad anatomy, bad hands, multiple views, signature, watermark, censored, ugly, (messy), abstract",
    sampler: "Euler",
    steps: 28,
    cfgScale: 3,
    seed: 144616737,
  },
  {
    title: "Realistic Vision V6.0 B1",
    modelLink: "https://civitai.com/api/download/models/501240?type=Model&format=SafeTensor&size=pruned&fp=fp16",
    positive:
      "masterpiece, best quality, cute woman, sci-fi armor with black and red colors, glowing elements, redhair",
    negative:
      "(nsfw, naked, nude, deformed iris, deformed pupils, semi-realistic, cgi, 3d, render, sketch, cartoon, drawing, anime, mutated hands and fingers:1.4), (deformed, distorted, disfigured:1.3), poorly drawn, bad anatomy, wrong anatomy, extra limb, missing limb, floating limbs, disconnected limbs, mutation, mutated, ugly, disgusting, amputation",
    sampler: "DPM++ SDE Karras",
    steps: 6,
    cfgScale: 1.5,
    seed: 1876016,
  },
]

export default function ExamplesPage() {
  const { toast } = useToast()

  const copyText = useCallback(
    async (label: string, text: string) => {
      try {
        await navigator.clipboard.writeText(text)
        toast({ title: "Copied", description: `${label} copied to clipboard.` })
      } catch {
        toast({ title: "Copy failed", description: "Unable to write to clipboard.", variant: "destructive" })
      }
    },
    [toast],
  )

  const buildAllAsJSON = (ex: Example) =>
    JSON.stringify(
      {
        prompt: ex.positive,
        negative_prompt: ex.negative,
        sampler_name: ex.sampler,
        steps: ex.steps,
        cfg_scale: ex.cfgScale,
        seed: ex.seed,
      },
      null,
      2,
    )

  return (
    <main className="container mx-auto py-8 px-4">
      <header className="flex items-center justify-between mb-6">
        <Link href="/" className="font-semibold text-lg">
          SD Web Interface
        </Link>
        <nav className="flex items-center gap-3">
          <Link className="text-sm text-muted-foreground hover:text-foreground" href="/">
            Home
          </Link>
          <Link className="text-sm text-muted-foreground hover:text-foreground" href="/guide">
            Guide
          </Link>
          <Link className="text-sm text-foreground" href="/examples">
            Examples
          </Link>
        </nav>
      </header>

      <h1 className="text-3xl font-bold mb-2">Prompt Examples</h1>
      <p className="text-muted-foreground mb-6">
        Copy-ready prompts with recommended parameters. Make sure the corresponding checkpoint is installed in your
        WebUI before generating.
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {EXAMPLES.map((ex, idx) => (
          <Card key={idx}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span>{ex.title}</span>
                <a
                  href={ex.modelLink}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm font-normal inline-flex items-center gap-1 text-muted-foreground hover:text-foreground"
                >
                  Model link <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </CardTitle>
              <CardDescription>Click to copy prompts or the full JSON of parameters.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-2">
                <Badge variant="secondary">Sampler: {ex.sampler}</Badge>
                <Badge variant="secondary">Steps: {ex.steps}</Badge>
                <Badge variant="secondary">CFG: {ex.cfgScale}</Badge>
                <Badge variant="secondary">Seed: {ex.seed}</Badge>
              </div>

              <Separator />

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-medium">Positive Prompt</span>
                  <Button size="sm" variant="outline" onClick={() => copyText("Positive prompt", ex.positive)}>
                    <Copy className="mr-2 h-4 w-4" />
                    Copy
                  </Button>
                </div>
                <pre className="text-xs bg-muted p-3 rounded max-h-56 overflow-auto whitespace-pre-wrap">
                  {ex.positive}
                </pre>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-medium">Negative Prompt</span>
                  <Button size="sm" variant="outline" onClick={() => copyText("Negative prompt", ex.negative)}>
                    <Copy className="mr-2 h-4 w-4" />
                    Copy
                  </Button>
                </div>
                <pre className="text-xs bg-muted p-3 rounded max-h-56 overflow-auto whitespace-pre-wrap">
                  {ex.negative}
                </pre>
              </div>

              <div className="flex items-center gap-2">
                <Button size="sm" onClick={() => copyText("All parameters (JSON)", buildAllAsJSON(ex))}>
                  <Copy className="mr-2 h-4 w-4" />
                  Copy all as JSON
                </Button>
                <span className="text-xs text-muted-foreground">Paste into your workflow or store as a preset.</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </main>
  )
}
