/**
 * Formats byte size into human readable string (KB, MB).
 * @param {number} bytes
 * @returns {string}
 */
export function formatFileSize(bytes) {
  if (!bytes || bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i]
}

/**
 * Compresses an image file on the client side using HTML5 Canvas.
 * Generates an optimized JPEG Blob for Firebase Storage and a compact Base64 Data URL for fallback.
 *
 * @param {File} file
 * @param {Object} options
 * @param {number} options.maxWidth
 * @param {number} options.maxHeight
 * @param {number} options.quality
 * @returns {Promise<{
 *   blob: Blob,
 *   file: File,
 *   dataUrl: string,
 *   originalSize: number,
 *   compressedSize: number,
 *   originalSizeFormatted: string,
 *   compressedSizeFormatted: string,
 *   width: number,
 *   height: number
 * }>}
 */
export function compressImage(
  file,
  { maxWidth = 1200, maxHeight = 1200, quality = 0.78 } = {}
) {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      return reject(new Error('Selected file is not an image.'))
    }

    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Failed to read image file.'))
    reader.onload = (readerEvent) => {
      const img = new Image()
      img.onerror = () => reject(new Error('Failed to parse image data.'))
      img.onload = () => {
        let width = img.width
        let height = img.height

        // Calculate aspect ratio scaling
        if (width > height) {
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width)
            width = maxWidth
          }
        } else {
          if (height > maxHeight) {
            width = Math.round((width * maxHeight) / height)
            height = maxHeight
          }
        }

        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height

        const ctx = canvas.getContext('2d')
        if (!ctx) {
          return reject(new Error('Could not create canvas context for compression.'))
        }

        // Draw image onto canvas
        ctx.fillStyle = '#FFFFFF'
        ctx.fillRect(0, 0, width, height)
        ctx.drawImage(img, 0, 0, width, height)

        // Generate base64 data URL
        const dataUrl = canvas.toDataURL('image/jpeg', quality)

        // Generate Blob
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              return reject(new Error('Failed to convert canvas to blob.'))
            }

            const cleanFileName = (file.name || 'leak_photo')
              .replace(/\.[^/.]+$/, '')
              .replace(/[^a-zA-Z0-9_-]/g, '_') + '.jpg'

            const compressedFile = new File([blob], cleanFileName, {
              type: 'image/jpeg',
            })

            resolve({
              blob,
              file: compressedFile,
              dataUrl,
              originalSize: file.size,
              compressedSize: blob.size,
              originalSizeFormatted: formatFileSize(file.size),
              compressedSizeFormatted: formatFileSize(blob.size),
              width,
              height,
            })
          },
          'image/jpeg',
          quality
        )
      }
      img.src = readerEvent.target.result
    }
    reader.readAsDataURL(file)
  })
}
