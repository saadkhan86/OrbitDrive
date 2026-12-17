import { cloudinaryService } from '../Services/cloudinary.service'

export const uploaderUtils = {
  isValidUrl: (url: string): boolean => {
    if (!url || url.trim() === '') return false
    if (!url.startsWith('http://') && !url.startsWith('https://')) return false
    try {
      new URL(url)
      return true
    } catch {
      return false
    }
  },
  isValidBase64: (str: string): boolean => {
    if (!str || str.trim() === '') return false
    const base64Part = (str.includes(',') ? str.split(',')[1] : str) ?? ''
    const base64Regex =
      /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/

    return base64Part.length > 0 && base64Regex.test(base64Part.trim())
  },
  convertToUrl: async (data: {
    userId: string
    image: string
  }): Promise<string | null> => {
    const trimmed = data.image?.trim()
    if (!trimmed) {
      return null
    }
    if (uploaderUtils.isValidUrl(trimmed)) {
      return trimmed
    }
    if (uploaderUtils.isValidBase64(trimmed)) {
      const formattedImage = trimmed.startsWith('data:image/')
        ? trimmed
        : `data:image/png;base64,${trimmed}`
      return await cloudinaryService.upload({
        userId: data.userId,
        image: formattedImage,
      })
    }

    return null
  },
}
