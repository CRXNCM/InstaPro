// Image utility functions for the Instagram-like app

/**
 * Compress and resize an image file
 * @param {File} file - The image file to compress
 * @param {Object} options - Compression options
 * @param {number} options.maxWidth - Maximum width (default: 1200)
 * @param {number} options.maxHeight - Maximum height (default: 1200)
 * @param {number} options.quality - JPEG quality 0-1 (default: 0.8)
 * @param {string} options.format - Output format (default: 'jpeg')
 * @returns {Promise<File>} - Compressed image file
 */
export const compressImage = (file, options = {}) => {
  const {
    maxWidth = 1200,
    maxHeight = 1200,
    quality = 0.8,
    format = 'jpeg'
  } = options;

  return new Promise((resolve, reject) => {
    // Validate file type
    if (!file.type.startsWith('image/')) {
      reject(new Error('Invalid file type. Please select an image.'));
      return;
    }

    // Check file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      reject(new Error('File size too large. Maximum 10MB allowed.'));
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        // Calculate new dimensions
        let { width, height } = img;
        
        if (width > height) {
          if (width > maxWidth) {
            height = (height * maxWidth) / width;
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = (width * maxHeight) / height;
            height = maxHeight;
          }
        }

        // Create canvas and compress
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        canvas.width = width;
        canvas.height = height;

        // Draw image with new dimensions
        ctx.drawImage(img, 0, 0, width, height);

        // Convert to blob
        canvas.toBlob(
          (blob) => {
            const compressedFile = new File([blob], file.name, {
              type: `image/${format}`,
              lastModified: Date.now(),
            });
            resolve(compressedFile);
          },
          `image/${format}`,
          quality
        );
      };
      
      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = e.target.result;
    };
    
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
};

/**
 * Validate image file
 * @param {File} file - File to validate
 * @param {Object} options - Validation options
 * @param {string[]} options.allowedTypes - Allowed MIME types (default: ['image/jpeg', 'image/png', 'image/gif'])
 * @param {number} options.maxSize - Maximum file size in bytes (default: 10MB)
 * @returns {Object} - Validation result with isValid and error properties
 */
export const validateImage = (file, options = {}) => {
  const {
    allowedTypes = ['image/jpeg', 'image/png', 'image/gif'],
    maxSize = 10 * 1024 * 1024 // 10MB
  } = options;

  // Check file type
  if (!allowedTypes.includes(file.type)) {
    return {
      isValid: false,
      error: `File type not supported. Allowed types: ${allowedTypes.join(', ')}`
    };
  }

  // Check file size
  if (file.size > maxSize) {
    return {
      isValid: false,
      error: `File size too large. Maximum ${Math.round(maxSize / (1024 * 1024))}MB allowed.`
    };
  }

  return { isValid: true, error: null };
};

/**
 * Generate a preview URL for an image file
 * @param {File} file - Image file
 * @returns {string} - Preview URL
 */
export const generatePreviewUrl = (file) => {
  return URL.createObjectURL(file);
};

/**
 * Clean up preview URLs to prevent memory leaks
 * @param {string[]} urls - Array of preview URLs to revoke
 */
export const cleanupPreviewUrls = (urls) => {
  urls.forEach(url => {
    if (url && url.startsWith('blob:')) {
      URL.revokeObjectURL(url);
    }
  });
};

/**
 * Convert file size to human readable format
 * @param {number} bytes - File size in bytes
 * @returns {string} - Human readable file size
 */
export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

/**
 * Get image dimensions from file
 * @param {File} file - Image file
 * @returns {Promise<{width: number, height: number}>} - Image dimensions
 */
export const getImageDimensions = (file) => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      resolve({ width: img.width, height: img.height });
    };
    img.onerror = () => reject(new Error('Failed to load image'));
    img.src = URL.createObjectURL(file);
  });
};

/**
 * Check if image is landscape or portrait
 * @param {File} file - Image file
 * @returns {Promise<string>} - 'landscape', 'portrait', or 'square'
 */
export const getImageOrientation = async (file) => {
  try {
    const { width, height } = await getImageDimensions(file);
    
    if (width > height) return 'landscape';
    if (width < height) return 'portrait';
    return 'square';
  } catch (error) {
    console.error('Error getting image orientation:', error);
    return 'unknown';
  }
};

/**
 * Create a thumbnail for an image
 * @param {File} file - Image file
 * @param {number} size - Thumbnail size (default: 150)
 * @returns {Promise<File>} - Thumbnail file
 */
export const createThumbnail = (file, size = 150) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        canvas.width = size;
        canvas.height = size;

        // Calculate thumbnail dimensions maintaining aspect ratio
        const aspectRatio = img.width / img.height;
        let thumbWidth, thumbHeight;
        
        if (aspectRatio > 1) {
          thumbWidth = size;
          thumbHeight = size / aspectRatio;
        } else {
          thumbHeight = size;
          thumbWidth = size * aspectRatio;
        }

        // Center the thumbnail
        const offsetX = (size - thumbWidth) / 2;
        const offsetY = (size - thumbHeight) / 2;

        ctx.drawImage(img, offsetX, offsetY, thumbWidth, thumbHeight);

        canvas.toBlob(
          (blob) => {
            const thumbnailFile = new File([blob], `thumb_${file.name}`, {
              type: 'image/jpeg',
              lastModified: Date.now(),
            });
            resolve(thumbnailFile);
          },
          'image/jpeg',
          0.7
        );
      };
      
      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = e.target.result;
    };
    
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
};
