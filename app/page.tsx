"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Slider } from "@/components/ui/slider"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Separator } from "@/components/ui/separator"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { AlertCircle, Download, ExternalLink, ImageIcon, Loader2, Sparkles } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"

type LoraSel = { name: string; strength: number }

export default function StableDiffusionInterface() {
  const [apiUrl, setApiUrl] = useState("")
  const [prompt, setPrompt] = useState("")
  const [negativePrompt, setNegativePrompt] = useState("")
  const [steps, setSteps] = useState(20)
  const [cfgScale, setCfgScale] = useState(7)
  const [seed, setSeed] = useState(-1)
  const [width, setWidth] = useState(512)
  const [height, setHeight] = useState(512)
  const [sampler, setSampler] = useState("Euler a")
  const [useRandomSeed, setUseRandomSeed] = useState(true)
  const [batchSize, setBatchSize] = useState(1)
  const [enhancePrompt, setEnhancePrompt] = useState(true)

  const [images, setImages] = useState<string[]>([])
  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const [isCheckingConnection, setIsCheckingConnection] = useState(false)

  // Models, Embeddings, LoRAs
  const [availableModels, setAvailableModels] = useState<string[]>([])
  const [selectedModel, setSelectedModel] = useState("")
  const [isLoadingModels, setIsLoadingModels] = useState(false)

  const [availableEmbeddings, setAvailableEmbeddings] = useState<string[]>([])
  const [selectedEmbeddings, setSelectedEmbeddings] = useState<string[]>([])
  const [isLoadingEmbeddings, setIsLoadingEmbeddings] = useState(false)

  const [availableLoras, setAvailableLoras] = useState<string[]>([])
  const [selectedLoras, setSelectedLoras] = useState<LoraSel[]>([])
  const [defaultLoraStrength, setDefaultLoraStrength] = useState(0.75)
  const [isLoadingLoras, setIsLoadingLoras] = useState(false)

  const [previewOpen, setPreviewOpen] = useState(false)
  const [previewSrc, setPreviewSrc] = useState<string | null>(null)

  const samplers = useMemo(
    () => [
      "Euler a",
      "Euler",
      "LMS",
      "Heun",
      "DPM2",
      "DPM2 a",
      "DPM++ 2S a",
      "DPM++ 2M",
      "DPM++ SDE",
      "DPM fast",
      "DPM adaptive",
      "LMS Karras",
      "DPM2 Karras",
      "DPM2 a Karras",
      "DPM++ 2S a Karras",
      "DPM++ 2M Karras",
      "DPM++ SDE Karras",
      "DDIM",
      "PLMS",
    ],
    [],
  )

  // Enhanced negative prompt for better quality
  const defaultNegativePrompt =
    "blurry, low quality, worst quality, lowres, jpeg artifacts, bad anatomy, bad hands, deformed, ugly, watermark, signature, text, cropped, out of frame, duplicate, mutation, mutated, extra limbs, missing limbs, floating limbs, disconnected limbs"

  // Quality enhancement keywords
  const qualityEnhancements = [
    "masterpiece",
    "best quality",
    "ultra detailed",
    "high resolution",
    "sharp focus",
    "professional photography",
    "cinematic lighting",
    "8k uhd",
    "photorealistic",
  ]

  // Save all form data to localStorage
  const saveFormData = () => {
    try {
      const formData = {
        prompt,
        negativePrompt,
        steps,
        cfgScale,
        seed,
        width,
        height,
        sampler,
        useRandomSeed,
        batchSize,
        enhancePrompt,
        selectedEmbeddings,
        selectedLoras,
        defaultLoraStrength,
        selectedModel,
        availableModels,
        availableEmbeddings,
        availableLoras,
      }
      localStorage.setItem("sdFormData", JSON.stringify(formData))
    } catch (e) {
      console.warn("Failed to save form data:", e)
    }
  }

  // Load form data from localStorage
  const loadFormData = () => {
    try {
      const saved = localStorage.getItem("sdFormData")
      if (saved) {
        const data = JSON.parse(saved)
        setPrompt(data.prompt || "")
        setNegativePrompt(data.negativePrompt || defaultNegativePrompt)
        setSteps(data.steps || 20)
        setCfgScale(data.cfgScale || 7)
        setSeed(data.seed || -1)
        setWidth(data.width || 512)
        setHeight(data.height || 512)
        setSampler(data.sampler || "Euler a")
        setUseRandomSeed(data.useRandomSeed !== false)
        setBatchSize(data.batchSize || 1)
        setEnhancePrompt(data.enhancePrompt !== false)
        setSelectedEmbeddings(data.selectedEmbeddings || [])
        setSelectedLoras(data.selectedLoras || [])
        setDefaultLoraStrength(data.defaultLoraStrength || 0.75)
        setSelectedModel(data.selectedModel || "")
        setAvailableModels(data.availableModels || [])
        setAvailableEmbeddings(data.availableEmbeddings || [])
        setAvailableLoras(data.availableLoras || [])
      } else {
        // Set default negative prompt if no saved data
        setNegativePrompt(defaultNegativePrompt)
      }
    } catch (e) {
      console.warn("Failed to load form data:", e)
      setNegativePrompt(defaultNegativePrompt)
    }
  }

  useEffect(() => {
    // Load saved data on mount
    const savedUrl = localStorage.getItem("sdApiUrl") || ""
    const savedConnected = localStorage.getItem("sdIsConnected") === "true"

    if (savedUrl) {
      setApiUrl(savedUrl)
    }

    loadFormData()

    if (savedUrl && savedConnected) {
      // Optimistically mark connected and refresh metadata in background
      setIsConnected(true)
      Promise.all([loadModels(), loadEmbeddings(), loadLoras()]).catch(() => {
        setIsConnected(false)
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Save form data whenever any field changes
  useEffect(() => {
    saveFormData()
  }, [
    prompt,
    negativePrompt,
    steps,
    cfgScale,
    seed,
    width,
    height,
    sampler,
    useRandomSeed,
    batchSize,
    enhancePrompt,
    selectedEmbeddings,
    selectedLoras,
    defaultLoraStrength,
    selectedModel,
  ])

  // Build a base URL without any trailing sdapi/v1 suffix
  const getBaseApiUrl = () => apiUrl.replace(/\/sdapi\/v1\/.+$/, "").replace(/\/$/, "")

  // Use proxy for all requests to avoid CORS from Colab
  const proxyGet = async (endpoint: string) => {
    const base = getBaseApiUrl()
    const url = new URL("/api/sd-proxy", window.location.origin)
    url.searchParams.set("sdUrl", base)
    url.searchParams.set("endpoint", endpoint)
    const res = await fetch(url.toString())
    if (!res.ok) throw new Error(`Proxy GET ${endpoint} -> ${res.status}`)
    return res.json()
  }

  const proxyPost = async (endpoint: string, payload: any) => {
    const base = getBaseApiUrl()
    const res = await fetch("/api/sd-proxy", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sdUrl: base, endpoint, payload }),
    })
    if (!res.ok) {
      const t = await res.text().catch(() => "")
      throw new Error(`Proxy POST ${endpoint} -> ${res.status} ${res.statusText} ${t}`)
    }
    return res.json()
  }

  const checkConnection = async () => {
    if (!apiUrl) {
      setError("Please enter the Stable Diffusion base URL (Cloudflare or Gradio)")
      return
    }
    setIsCheckingConnection(true)
    setError(null)
    try {
      // sd-models is a lightweight endpoint to test connectivity
      await proxyGet("/sdapi/v1/sd-models")
      setIsConnected(true)
      try {
        localStorage.setItem("sdApiUrl", getBaseApiUrl())
        localStorage.setItem("sdIsConnected", "true")
      } catch {}
      await Promise.all([loadModels(), loadEmbeddings(), loadLoras()])
    } catch (err) {
      console.error(err)
      setIsConnected(false)
      try {
        localStorage.setItem("sdIsConnected", "false")
      } catch {}
      setError(
        err instanceof Error
          ? `Connection error: ${err.message}`
          : "Connection error. Check that Colab is running with --api.",
      )
    } finally {
      setIsCheckingConnection(false)
    }
  }

  const loadModels = async () => {
    setIsLoadingModels(true)
    try {
      const data = await proxyGet("/sdapi/v1/sd-models")
      const models: string[] = (data || []).map((m: any) => m.title || m.model_name || m.name)
      setAvailableModels(models)
      if (models.length > 0 && !selectedModel) setSelectedModel(models[0])
    } catch (e) {
      console.error(e)
    } finally {
      setIsLoadingModels(false)
    }
  }

  const loadEmbeddings = async () => {
    setIsLoadingEmbeddings(true)
    try {
      const data = await proxyGet("/sdapi/v1/embeddings")
      let names: string[] = []
      if (data?.loaded && typeof data.loaded === "object") {
        names = Object.keys(data.loaded)
      } else if (Array.isArray(data)) {
        names = data.map((e: any) => e.name || e.title || e)
      }
      setAvailableEmbeddings(names)
    } catch (e) {
      console.error(e)
    } finally {
      setIsLoadingEmbeddings(false)
    }
  }

  const loadLoras = async () => {
    setIsLoadingLoras(true)
    try {
      const data = await proxyGet("/sdapi/v1/loras")
      const names: string[] = Array.isArray(data) ? data.map((l: any) => l.alias || l.name || l) : []
      setAvailableLoras(names)
    } catch (e) {
      console.error(e)
    } finally {
      setIsLoadingLoras(false)
    }
  }

  const changeModel = async (modelName: string) => {
    if (!modelName) return
    setIsLoadingModels(true)
    setError(null)
    try {
      await proxyPost("/sdapi/v1/options", {
        sd_model_checkpoint: modelName,
      })
      setSelectedModel(modelName)
    } catch (e) {
      console.error(e)
      setError(e instanceof Error ? e.message : "Failed to change checkpoint model")
    } finally {
      setIsLoadingModels(false)
    }
  }

  const handleSeedToggle = (checked: boolean) => {
    setUseRandomSeed(checked)
    if (checked) setSeed(-1)
  }

  const addEmbedding = (embedding: string) => {
    if (!selectedEmbeddings.includes(embedding)) {
      setSelectedEmbeddings((prev) => [...prev, embedding])
    }
  }

  const removeEmbedding = (embedding: string) => {
    setSelectedEmbeddings((prev) => prev.filter((e) => e !== embedding))
  }

  const addLora = (lora: string) => {
    setSelectedLoras((prev) =>
      prev.some((l) => l.name === lora) ? prev : [...prev, { name: lora, strength: defaultLoraStrength }],
    )
  }

  const removeLora = (lora: string) => {
    setSelectedLoras((prev) => prev.filter((l) => l.name !== lora))
  }

  const updateLoraStrength = (name: string, strength: number) => {
    setSelectedLoras((prev) => prev.map((l) => (l.name === name ? { ...l, strength } : l)))
  }

  // Enhanced prompt building with quality improvements
  const buildFinalPrompt = () => {
    let base = prompt.trim()

    // Add quality enhancements if enabled
    if (enhancePrompt && base) {
      // Check if prompt already has quality keywords
      const hasQualityKeywords = qualityEnhancements.some((keyword) =>
        base.toLowerCase().includes(keyword.toLowerCase()),
      )

      if (!hasQualityKeywords) {
        // Add some quality keywords
        const selectedEnhancements = qualityEnhancements.slice(0, 3) // Take first 3
        base = `${selectedEnhancements.join(", ")}, ${base}`
      }
    }

    // Add embeddings by token name
    if (selectedEmbeddings.length > 0) {
      base = [base, ...selectedEmbeddings].filter(Boolean).join(", ")
    }

    // Add LoRAs as <lora:name:weight>
    if (selectedLoras.length > 0) {
      const loraTags = selectedLoras.map((l) => `<lora:${l.name}:${l.strength.toFixed(2)}>`)
      base = [base, ...loraTags].filter(Boolean).join(", ")
    }

    return base
  }

  const generateImage = async () => {
    if (!apiUrl) {
      setError("Please enter the Stable Diffusion base URL first")
      return
    }
    if (!prompt.trim()) {
      setError("Please enter a prompt")
      return
    }

    setError(null)
    setIsGenerating(true)
    setImages([])

    try {
      const finalNegativePrompt = negativePrompt || defaultNegativePrompt

      const payload = {
        prompt: buildFinalPrompt(),
        negative_prompt: finalNegativePrompt,
        steps,
        cfg_scale: cfgScale,
        width,
        height,
        sampler_name: sampler,
        seed: useRandomSeed ? -1 : seed,
        batch_size: batchSize,
      }

      const data = await proxyPost("/sdapi/v1/txt2img", payload)

      if (Array.isArray(data?.images) && data.images.length > 0) {
        const imgs: string[] = data.images.map((b64: string) => `data:image/png;base64,${b64}`)
        setImages(imgs)
      } else {
        throw new Error("No images returned from API")
      }
    } catch (e) {
      console.error("Generation error:", e)
      setError(e instanceof Error ? `Error generating image: ${e.message}` : "Failed to generate image")
    } finally {
      setIsGenerating(false)
    }
  }

  const downloadImage = (src: string, index: number) => {
    const link = document.createElement("a")
    link.href = src
    link.download = `sd-image-${index + 1}-${Date.now()}.png`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <div className="container mx-auto py-6 px-4">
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
          <Link className="text-sm text-muted-foreground hover:text-foreground" href="/examples">
            Examples
          </Link>
          <a
            className="text-sm inline-flex items-center gap-1 text-muted-foreground hover:text-foreground"
            href="https://github.com/AUTOMATIC1111/stable-diffusion-webui/wiki/API"
            target="_blank"
            rel="noreferrer"
          >
            API Docs <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </nav>
      </header>

      <h1 className="text-3xl font-bold mb-4 text-center">Stable Diffusion Web Interface</h1>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Google Colab Connection</CardTitle>
          <CardDescription>
            Paste your public URL (Cloudflare or Gradio). We'll proxy API calls to avoid CORS.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="api-url">Stable Diffusion Base URL</Label>
              <div className="flex gap-2">
                <Input
                  id="api-url"
                  placeholder="https://xxxx-xxxx.trycloudflare.com or https://xxxx.gradio.live"
                  value={apiUrl}
                  onChange={(e) => {
                    setApiUrl(e.target.value)
                    try {
                      localStorage.setItem("sdApiUrl", e.target.value)
                    } catch {}
                  }}
                  className="flex-1"
                />
                <Button onClick={checkConnection} disabled={isCheckingConnection || !apiUrl}>
                  {isCheckingConnection ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Connecting...
                    </>
                  ) : isConnected ? (
                    "Reconnect"
                  ) : (
                    "Connect"
                  )}
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Ensure you started WebUI with --api. For Cloudflare link: add --share --listen --api in Colab.
              </p>
            </div>

            {isConnected && (
              <Alert className="bg-green-50 dark:bg-green-950 border-green-200 dark:border-green-800">
                <AlertTitle className="text-green-700 dark:text-green-300">Connected</AlertTitle>
                <AlertDescription className="text-green-700 dark:text-green-300">
                  Successfully connected to Stable Diffusion API.
                </AlertDescription>
              </Alert>
            )}

            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
          </div>
        </CardContent>
      </Card>

      {isConnected && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2">
            <Tabs defaultValue="basic" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="basic">Basic</TabsTrigger>
                <TabsTrigger value="advanced">Advanced</TabsTrigger>
                <TabsTrigger value="models">Models & LoRAs</TabsTrigger>
              </TabsList>

              <TabsContent value="basic">
                <Card>
                  <CardHeader>
                    <CardTitle>Prompt Settings</CardTitle>
                    <CardDescription>Describe what you want to generate</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="prompt">Positive Prompt</Label>
                        <div className="flex items-center space-x-2">
                          <Switch id="enhance-prompt" checked={enhancePrompt} onCheckedChange={setEnhancePrompt} />
                          <Label htmlFor="enhance-prompt" className="text-sm flex items-center gap-1">
                            <Sparkles className="h-3 w-3" />
                            Auto-enhance
                          </Label>
                        </div>
                      </div>
                      <Textarea
                        id="prompt"
                        placeholder="A beautiful landscape with mountains, trees, and a lake"
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        className="min-h-[100px]"
                      />
                      {enhancePrompt && (
                        <p className="text-xs text-muted-foreground">
                          Auto-enhance adds quality keywords like "masterpiece, best quality, ultra detailed" to improve
                          results.
                        </p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="negative-prompt">Negative Prompt</Label>
                      <Textarea
                        id="negative-prompt"
                        placeholder="Enter what you want to avoid..."
                        value={negativePrompt}
                        onChange={(e) => setNegativePrompt(e.target.value)}
                      />
                      <p className="text-xs text-muted-foreground">
                        Pre-filled with common quality improvements. You can modify or add more.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="width">Width</Label>
                        <div className="flex items-center gap-2">
                          <Slider
                            id="width"
                            min={256}
                            max={1024}
                            step={64}
                            value={[width]}
                            onValueChange={(v) => setWidth(v[0])}
                          />
                          <span className="w-12 text-right">{width}</span>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="height">Height</Label>
                        <div className="flex items-center gap-2">
                          <Slider
                            id="height"
                            min={256}
                            max={1024}
                            step={64}
                            value={[height]}
                            onValueChange={(v) => setHeight(v[0])}
                          />
                          <span className="w-12 text-right">{height}</span>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="batch">Batch Size: {batchSize}</Label>
                        <Slider
                          id="batch"
                          min={1}
                          max={8}
                          step={1}
                          value={[batchSize]}
                          onValueChange={(v) => setBatchSize(v[0])}
                        />
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter>
                    <Button onClick={generateImage} className="w-full" disabled={isGenerating}>
                      {isGenerating ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Generating...
                        </>
                      ) : (
                        <>
                          <ImageIcon className="mr-2 h-4 w-4" />
                          Generate Image
                        </>
                      )}
                    </Button>
                  </CardFooter>
                </Card>
              </TabsContent>

              <TabsContent value="advanced">
                <Card>
                  <CardHeader>
                    <CardTitle>Advanced Settings</CardTitle>
                    <CardDescription>Fine-tune your generation</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="steps">Sampling Steps: {steps}</Label>
                      <Slider
                        id="steps"
                        min={1}
                        max={150}
                        step={1}
                        value={[steps]}
                        onValueChange={(v) => setSteps(v[0])}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="cfg">CFG Scale: {cfgScale}</Label>
                      <Slider
                        id="cfg"
                        min={1}
                        max={30}
                        step={0.5}
                        value={[cfgScale]}
                        onValueChange={(v) => setCfgScale(v[0])}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="sampler">Sampler</Label>
                      <Select value={sampler} onValueChange={setSampler}>
                        <SelectTrigger id="sampler">
                          <SelectValue placeholder="Select a sampler" />
                        </SelectTrigger>
                        <SelectContent>
                          {samplers.map((s) => (
                            <SelectItem key={s} value={s}>
                              {s}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="random-seed">Random Seed</Label>
                        <Switch id="random-seed" checked={useRandomSeed} onCheckedChange={handleSeedToggle} />
                      </div>
                      {!useRandomSeed && (
                        <div className="pt-2">
                          <Label htmlFor="seed">Seed</Label>
                          <Input
                            id="seed"
                            type="number"
                            value={seed}
                            onChange={(e) => setSeed(Number.parseInt(e.target.value) || 0)}
                            className="mt-1"
                          />
                        </div>
                      )}
                    </div>
                  </CardContent>
                  <CardFooter>
                    <Button onClick={generateImage} className="w-full" disabled={isGenerating}>
                      {isGenerating ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Generating...
                        </>
                      ) : (
                        <>
                          <ImageIcon className="mr-2 h-4 w-4" />
                          Generate Image
                        </>
                      )}
                    </Button>
                  </CardFooter>
                </Card>
              </TabsContent>

              <TabsContent value="models">
                <Card>
                  <CardHeader>
                    <CardTitle>Models & Extensions</CardTitle>
                    <CardDescription>Switch checkpoints, add embeddings and LoRAs</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-2">
                      <Label htmlFor="model">Checkpoint Model</Label>
                      <div className="flex gap-2 items-center">
                        <Select
                          value={selectedModel}
                          onValueChange={changeModel}
                          disabled={isLoadingModels || availableModels.length === 0}
                        >
                          <SelectTrigger id="model" className="flex-1">
                            <SelectValue
                              placeholder={
                                isLoadingModels
                                  ? "Loading models..."
                                  : availableModels.length === 0
                                    ? "No models found"
                                    : "Select a model"
                              }
                            />
                          </SelectTrigger>
                          <SelectContent>
                            {availableModels.map((m) => (
                              <SelectItem key={m} value={m}>
                                {m}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        {isLoadingModels && <Loader2 className="h-4 w-4 animate-spin" />}
                      </div>
                    </div>

                    <Separator />

                    <div className="space-y-2">
                      <Label>Textual Inversions (Embeddings)</Label>
                      <div className="flex gap-2 items-center">
                        <Select
                          onValueChange={addEmbedding}
                          disabled={isLoadingEmbeddings || availableEmbeddings.length === 0}
                        >
                          <SelectTrigger className="flex-1">
                            <SelectValue
                              placeholder={
                                isLoadingEmbeddings
                                  ? "Loading embeddings..."
                                  : availableEmbeddings.length === 0
                                    ? "No embeddings found"
                                    : "Add embedding"
                              }
                            />
                          </SelectTrigger>
                          <SelectContent>
                            {availableEmbeddings
                              .filter((e) => !selectedEmbeddings.includes(e))
                              .map((e) => (
                                <SelectItem key={e} value={e}>
                                  {e}
                                </SelectItem>
                              ))}
                          </SelectContent>
                        </Select>
                        {isLoadingEmbeddings && <Loader2 className="h-4 w-4 animate-spin" />}
                      </div>

                      {selectedEmbeddings.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-2">
                          {selectedEmbeddings.map((emb) => (
                            <Badge key={emb} variant="secondary" className="flex items-center gap-1 py-1 px-2">
                              {emb}
                              <button
                                onClick={() => removeEmbedding(emb)}
                                aria-label={`Remove ${emb}`}
                                className="ml-1 text-xs rounded-full hover:bg-muted p-1"
                              >
                                {"✕"}
                              </button>
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>

                    <Separator />

                    <div className="space-y-3">
                      <div className="space-y-2">
                        <Label>LoRAs</Label>
                        <div className="flex gap-2 items-center">
                          <Select onValueChange={addLora} disabled={isLoadingLoras || availableLoras.length === 0}>
                            <SelectTrigger className="flex-1">
                              <SelectValue
                                placeholder={
                                  isLoadingLoras
                                    ? "Loading LoRAs..."
                                    : availableLoras.length === 0
                                      ? "No LoRAs found"
                                      : "Add LoRA"
                                }
                              />
                            </SelectTrigger>
                            <SelectContent>
                              {availableLoras
                                .filter((l) => !selectedLoras.some((s) => s.name === l))
                                .map((l) => (
                                  <SelectItem key={l} value={l}>
                                    {l}
                                  </SelectItem>
                                ))}
                            </SelectContent>
                          </Select>
                          {isLoadingLoras && <Loader2 className="h-4 w-4 animate-spin" />}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="lora-default">Default LoRA Strength: {defaultLoraStrength.toFixed(2)}</Label>
                        <Slider
                          id="lora-default"
                          min={0}
                          max={1}
                          step={0.01}
                          value={[defaultLoraStrength]}
                          onValueChange={(v) => setDefaultLoraStrength(v[0])}
                        />
                      </div>

                      {selectedLoras.length > 0 && (
                        <div className="space-y-3">
                          {selectedLoras.map((l) => (
                            <div key={l.name} className="bg-muted/30 p-2 rounded-md">
                              <div className="flex justify-between items-center">
                                <span className="font-medium">{l.name}</span>
                                <button
                                  onClick={() => removeLora(l.name)}
                                  aria-label={`Remove ${l.name}`}
                                  className="text-xs rounded-full hover:bg-muted p-1"
                                >
                                  {"✕"}
                                </button>
                              </div>
                              <div className="flex items-center gap-2 mt-2">
                                <span className="text-xs w-12">Strength</span>
                                <Slider
                                  min={0}
                                  max={1}
                                  step={0.01}
                                  value={[l.strength]}
                                  onValueChange={(v) => updateLoraStrength(l.name, v[0])}
                                  className="flex-1"
                                />
                                <span className="text-xs w-10 text-right">{l.strength.toFixed(2)}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </CardContent>
                  <CardFooter>
                    <Button onClick={generateImage} className="w-full" disabled={isGenerating}>
                      {isGenerating ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Generating...
                        </>
                      ) : (
                        <>
                          <ImageIcon className="mr-2 h-4 w-4" />
                          Generate Image
                        </>
                      )}
                    </Button>
                  </CardFooter>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          <div>
            <Card className="h-full flex flex-col">
              <CardHeader>
                <CardTitle>Generated Images</CardTitle>
                <CardDescription>Preview and download</CardDescription>
              </CardHeader>
              <CardContent className="flex-grow">
                {error && <div className="text-red-500 mb-3 text-sm">{error}</div>}

                {isGenerating && (
                  <div className="flex flex-col items-center justify-center p-6">
                    <Loader2 className="h-12 w-12 animate-spin text-primary mb-3" />
                    <p className="text-muted-foreground">Generating your image(s)...</p>
                  </div>
                )}

                {!isGenerating && images.length === 0 && (
                  <div
                    className="flex flex-col items-center justify-center p-8 border-2 border-dashed border-muted-foreground/20 rounded-lg w-full aspect-square"
                    role="status"
                    aria-live="polite"
                  >
                    <ImageIcon className="h-16 w-16 text-muted-foreground/40 mb-4" />
                    <p className="text-muted-foreground text-center">
                      No images yet. Fill in the form and click Generate.
                    </p>
                  </div>
                )}

                {!isGenerating && images.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {images.map((src, idx) => (
                      <div key={idx} className="border rounded-md overflow-hidden">
                        <button
                          type="button"
                          onClick={() => {
                            setPreviewSrc(src)
                            setPreviewOpen(true)
                          }}
                          className="relative w-full aspect-square bg-muted focus:outline-none focus:ring-2 focus:ring-primary"
                          aria-label={`Open preview for image ${idx + 1}`}
                        >
                          <Image
                            src={src || "/placeholder.svg"}
                            alt={`Generated image ${idx + 1}`}
                            fill
                            className="object-contain"
                          />
                        </button>
                        <div className="p-2 flex items-center justify-between">
                          <span className="text-xs text-muted-foreground">#{idx + 1}</span>
                          <Button size="sm" variant="outline" onClick={() => downloadImage(src, idx)}>
                            <Download className="mr-2 h-4 w-4" />
                            Download
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
              <CardFooter>
                <Button onClick={generateImage} className="w-full" disabled={isGenerating}>
                  {isGenerating ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <ImageIcon className="mr-2 h-4 w-4" />
                      Generate Again
                    </>
                  )}
                </Button>
              </CardFooter>
            </Card>
          </div>
        </div>
      )}

      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="max-w-5xl">
          <DialogHeader>
            <DialogTitle>Image Preview</DialogTitle>
          </DialogHeader>
          <div className="relative w-full" style={{ height: "75vh" }}>
            {previewSrc ? (
              <Image
                src={previewSrc || "/placeholder.svg"}
                alt="Large preview"
                fill
                className="object-contain"
                sizes="100vw"
                priority
              />
            ) : null}
          </div>
          <DialogFooter className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">Click outside or press ESC to close</span>
            {previewSrc ? (
              <Button onClick={() => downloadImage(previewSrc, 0)} variant="default" size="sm">
                <Download className="mr-2 h-4 w-4" />
                Download
              </Button>
            ) : null}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
