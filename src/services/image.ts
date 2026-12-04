/** Downscales a user photo in the browser so it fits in local storage. Nothing is uploaded. */
export async function readPhoto(file: File, max = 1100): Promise<string> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) throw new Error('Please choose a JPG, PNG or WebP image.')
  if (file.size > 12 * 1024 * 1024) throw new Error('That image is over 12 MB. Please choose a smaller one.')
  const url = URL.createObjectURL(file)
  try {
    const image = new Image()
    image.src = url
    await image.decode()
    const scale = Math.min(1, max / Math.max(image.width, image.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(image.width * scale); canvas.height = Math.round(image.height * scale)
    canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height)
    return canvas.toDataURL('image/jpeg', 0.78)
  } catch { throw new Error('That file could not be read as an image.') }
  finally { URL.revokeObjectURL(url) }
}
