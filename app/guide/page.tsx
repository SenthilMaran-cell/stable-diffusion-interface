"use client"

import Link from "next/link"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"

export default function GuidePage() {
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
          <Link className="text-sm text-foreground" href="/guide">
            Guide
          </Link>
          <Link className="text-sm text-muted-foreground hover:text-foreground" href="/examples">
            Examples
          </Link>
        </nav>
      </header>

      <h1 className="text-3xl font-bold mb-2">Guide & Parameters</h1>
      <p className="text-muted-foreground mb-6">
        Learn how to connect your Google Colab Stable Diffusion WebUI and how each parameter affects image generation.
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>How to Connect</CardTitle>
            <CardDescription>Use Cloudflare or Gradio links from your Colab session</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <ol className="list-decimal pl-5 space-y-2 text-sm">
              <li>Open your Stable Diffusion WebUI notebook in Google Colab.</li>
              <li>
                Launch the WebUI with API enabled. Common command:
                <pre className="mt-2 p-3 rounded bg-muted text-xs overflow-auto">
                  {`!python launch.py --share --listen --api`}
                </pre>
              </li>
              <li>
                Copy the public URL printed in the output. It may look like:
                <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <div className="p-2 rounded bg-muted">Cloudflare: https://xxxx-xxxx.trycloudflare.com</div>
                  <div className="p-2 rounded bg-muted">Gradio: https://xxxx.gradio.live</div>
                </div>
              </li>
              <li>
                Paste that URL into the Home page field and click Connect. This app proxies your requests to avoid CORS.
              </li>
            </ol>
            <p className="text-xs text-muted-foreground">
              If you only get a Gradio link, it can still work through the built-in proxy as long as WebUI started with
              --api.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Tips</CardTitle>
            <CardDescription>Defaults that work well</CardDescription>
          </CardHeader>
          <CardContent className="text-sm space-y-2">
            <div>
              <Badge variant="secondary">Steps</Badge> 20–30 for quality; higher = slower.
            </div>
            <div>
              <Badge variant="secondary">CFG</Badge> 6–9 typical; too high can overfit prompt.
            </div>
            <div>
              <Badge variant="secondary">Sampler</Badge> Start with Euler a or DPM++ 2M Karras.
            </div>
            <div>
              <Badge variant="secondary">Size</Badge> 512×512 is fast; large sizes need more VRAM/time.
            </div>
            <div>
              <Badge variant="secondary">Batch Size</Badge> Generates multiple images per prompt in one run; uses more
              VRAM.
            </div>
          </CardContent>
        </Card>
      </div>

      <Separator className="my-6" />

      <Card>
        <CardHeader>
          <CardTitle>Parameters Explained</CardTitle>
          <CardDescription>What each control does</CardDescription>
        </CardHeader>
        <CardContent>
          <Accordion type="multiple" className="w-full">
            <AccordionItem value="prompt">
              <AccordionTrigger>Positive Prompt</AccordionTrigger>
              <AccordionContent className="text-sm">
                A comma-separated description of what you want. Add styles, artists, lighting. Examples: "cinematic
                lighting, ultra-detailed, 35mm, volumetric fog".
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="negative">
              <AccordionTrigger>Negative Prompt</AccordionTrigger>
              <AccordionContent className="text-sm">
                Things to avoid: "blurry, lowres, extra fingers, deformed, watermark". Helps steer the model away from
                artifacts.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="steps">
              <AccordionTrigger>Sampling Steps</AccordionTrigger>
              <AccordionContent className="text-sm">
                Number of denoising iterations. More steps usually increase detail up to a point, then gives diminishing
                returns. 20–30 is a good start.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="sampler">
              <AccordionTrigger>Sampler</AccordionTrigger>
              <AccordionContent className="text-sm">
                The algorithm that performs denoising. Different samplers can yield different looks and speeds. Try
                Euler a, DPM++ 2M Karras, or DDIM.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="cfg">
              <AccordionTrigger>CFG Scale</AccordionTrigger>
              <AccordionContent className="text-sm">
                How strongly the image follows your prompt. Too low looks off-topic; too high can be overcooked. Typical
                range 6–9.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="seed">
              <AccordionTrigger>Seed</AccordionTrigger>
              <AccordionContent className="text-sm">
                Controls randomness. Use -1 for random. Reuse a specific seed to reproduce a result with the same
                settings.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="size">
              <AccordionTrigger>Width / Height</AccordionTrigger>
              <AccordionContent className="text-sm">
                Sets the output resolution. Larger images take longer and require more memory. 512×512 is fast; 768+ is
                heavier.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="batchSize">
              <AccordionTrigger>Batch Size (Images per Prompt)</AccordionTrigger>
              <AccordionContent className="text-sm">
                Number of images generated in a single run for the same prompt (A1111 parameter: batch_size). Increases
                VRAM usage and generation time linearly.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="models">
              <AccordionTrigger>Checkpoint Model</AccordionTrigger>
              <AccordionContent className="text-sm">
                The base model you generate with (e.g., realistic, anime, etc.). Switching checkpoints changes the style
                and capabilities.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="embeddings">
              <AccordionTrigger>Textual Inversions (Embeddings)</AccordionTrigger>
              <AccordionContent className="text-sm">
                Special learned tokens you add directly to the prompt (e.g., "my_style_embedding") to bias
                style/content. They’re appended to your positive prompt here.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="loras">
              <AccordionTrigger>LoRAs</AccordionTrigger>
              <AccordionContent className="text-sm">
                Lightweight adapters to add specific styles/concepts. They’re injected into your prompt as{" "}
                {"<lora:name:weight>"}; increase weight to amplify the effect.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </CardContent>
      </Card>
    </main>
  )
}
