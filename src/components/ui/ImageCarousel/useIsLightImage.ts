'use client'

import { useEffect, useState } from 'react'

/** One answer per image: showing it again costs nothing */
const cache = new Map<string, Promise<boolean>>()

/** Whether the strip where the controls sit (bottom centre of the image) is light */
async function measure(src: string): Promise<boolean> {
  const width = 48
  const height = 18
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d', { willReadFrequently: true })
  if (!context) return false

  // A bitmap is decoded off the main thread; drawing the <img> would decode it here, up to 20 ms each
  const image = await createImageBitmap(await (await fetch(src)).blob())
  const sampleWidth = Math.max(1, image.width * 0.28)
  const sampleHeight = Math.max(1, image.height * 0.12)
  context.drawImage(
    image,
    Math.max(0, (image.width - sampleWidth) / 2),
    image.height * 0.82,
    sampleWidth,
    sampleHeight,
    0,
    0,
    width,
    height,
  )
  image.close()

  const pixels = context.getImageData(0, 0, width, height).data
  let luminance = 0
  for (let index = 0; index < pixels.length; index += 4) {
    luminance += (0.2126 * pixels[index] + 0.7152 * pixels[index + 1] + 0.0722 * pixels[index + 2]) / 255
  }

  return luminance / (pixels.length / 4) > 0.62
}

/** Keeps the previous answer until the new image has been measured, which only happens while it is `enabled` */
export function useIsLightImage(src: string, enabled: boolean): boolean {
  const [isLight, setIsLight] = useState(false)

  useEffect(() => {
    if (!enabled) return

    let cancelled = false
    const result = cache.get(src) ?? measure(src).catch(() => false)
    cache.set(src, result)
    result.then((value) => {
      if (!cancelled) setIsLight(value)
    })

    return () => {
      cancelled = true
    }
  }, [src, enabled])

  return isLight
}
