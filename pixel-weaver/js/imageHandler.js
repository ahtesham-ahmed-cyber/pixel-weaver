/**
 * ============================================================
 *  IMAGE HANDLER
 *  Handles canvas operations, image loading, pixel data,
 *  and PNG export for steganography.
 *  Pure Vanilla JS - No external libraries.
 * ============================================================
 */

const ImageHandler = (function () {
    'use strict';

    // ---- PRIVATE STATE ----
    var _imageData = null;
    var _width = 0;
    var _height = 0;

    // ---- PRIVATE HELPERS ----

    /**
     * Load image from File object and draw on canvas
     * @param {File} file - Image file
     * @param {HTMLCanvasElement} canvas - Canvas element
     * @returns {Promise<Object>} { width, height, imageData }
     */
    function _loadImageToCanvas(file, canvas) {
        return new Promise(function (resolve, reject) {
            var reader = new FileReader();
            reader.onload = function (event) {
                var img = new Image();
                img.onload = function () {
                    // Set canvas size to image size
                    canvas.width = img.width;
                    canvas.height = img.height;

                    // Draw image on canvas
                    var ctx = canvas.getContext('2d');
                    ctx.clearRect(0, 0, canvas.width, canvas.height);
                    ctx.drawImage(img, 0, 0);

                    // Get image data
                    var imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

                    resolve({
                        width: img.width,
                        height: img.height,
                        imageData: imageData,
                        canvas: canvas
                    });
                };
                img.onerror = function () {
                    reject(new Error('Failed to load image. Please ensure it\'s a valid PNG or JPG.'));
                };
                img.src = event.target.result;
            };
            reader.onerror = function () {
                reject(new Error('Failed to read file.'));
            };
            reader.readAsDataURL(file);
        });
    }

    /**
     * Convert canvas to PNG blob
     * @param {HTMLCanvasElement} canvas - Canvas element
     * @returns {Promise<Blob>}
     */
    function _canvasToBlob(canvas) {
        return new Promise(function (resolve, reject) {
            canvas.toBlob(function (blob) {
                if (blob) {
                    resolve(blob);
                } else {
                    reject(new Error('Failed to convert canvas to PNG.'));
                }
            }, 'image/png');
        });
    }

    /**
     * Check if file is an image
     * @param {File} file - File to check
     * @returns {boolean}
     */
    function _isImageFile(file) {
        var validTypes = ['image/png', 'image/jpeg', 'image/webp', 'image/bmp', 'image/gif'];
        return validTypes.indexOf(file.type) !== -1;
    }

    // ---- PUBLIC API ----

    return {

        /**
         * Load an image file and display it on canvas
         * @param {File} file - Image file
         * @param {HTMLCanvasElement} canvas - Canvas element for preview
         * @param {Function} progressCallback - Optional progress callback
         * @returns {Promise<Object>} { width, height, imageData }
         */
        loadImage: async function (file, canvas, progressCallback) {
            if (!file) {
                throw new Error('No file provided');
            }

            if (!_isImageFile(file)) {
                throw new Error('Invalid file type. Please select a PNG, JPG, or WebP image.');
            }

            if (progressCallback) progressCallback(20);

            try {
                var result = await _loadImageToCanvas(file, canvas);

                if (progressCallback) progressCallback(50);

                // Store image data
                _imageData = result.imageData;
                _width = result.width;
                _height = result.height;

                if (progressCallback) progressCallback(80);

                return {
                    width: result.width,
                    height: result.height,
                    imageData: result.imageData,
                    canvas: result.canvas
                };
            } catch (error) {
                throw new Error('Failed to load image: ' + error.message);
            }
        },

        /**
         * Get current image data from canvas
         * @param {HTMLCanvasElement} canvas - Canvas element
         * @returns {ImageData|null}
         */
        getImageData: function (canvas) {
            if (!canvas) {
                return _imageData;
            }
            try {
                var ctx = canvas.getContext('2d');
                return ctx.getImageData(0, 0, canvas.width, canvas.height);
            } catch (_) {
                return null;
            }
        },

        /**
         * Update canvas with new ImageData
         * @param {ImageData} imageData - New image data
         * @param {HTMLCanvasElement} canvas - Canvas element
         * @returns {HTMLCanvasElement}
         */
        updateCanvas: function (imageData, canvas) {
            if (!imageData || !canvas) {
                throw new Error('Image data and canvas are required');
            }

            var ctx = canvas.getContext('2d');
            canvas.width = imageData.width;
            canvas.height = imageData.height;
            ctx.putImageData(imageData, 0, 0);

            // Store updated image data
            _imageData = imageData;
            _width = imageData.width;
            _height = imageData.height;

            return canvas;
        },

        /**
         * Export canvas as PNG blob
         * @param {HTMLCanvasElement} canvas - Canvas element
         * @returns {Promise<Blob>}
         */
        exportPNG: async function (canvas) {
            if (!canvas) {
                throw new Error('Canvas is required for export');
            }

            try {
                var blob = await _canvasToBlob(canvas);
                return blob;
            } catch (error) {
                throw new Error('Failed to export PNG: ' + error.message);
            }
        },

        /**
         * Download canvas as PNG file
         * @param {HTMLCanvasElement} canvas - Canvas element
         * @param {string} fileName - File name for download
         * @returns {Promise<void>}
         */
        downloadPNG: async function (canvas, fileName) {
            if (!canvas) {
                throw new Error('Canvas is required for download');
            }

            var fileNameToUse = fileName || 'stego_image.png';
            if (!fileNameToUse.endsWith('.png')) {
                fileNameToUse += '.png';
            }

            try {
                var blob = await _canvasToBlob(canvas);
                var url = URL.createObjectURL(blob);
                var link = document.createElement('a');
                link.href = url;
                link.download = fileNameToUse;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                setTimeout(function () {
                    URL.revokeObjectURL(url);
                }, 5000);
            } catch (error) {
                throw new Error('Failed to download image: ' + error.message);
            }
        },

        /**
         * Get image dimensions from canvas
         * @param {HTMLCanvasElement} canvas - Canvas element
         * @returns {Object} { width, height }
         */
        getDimensions: function (canvas) {
            if (!canvas) {
                return { width: _width, height: _height };
            }
            return {
                width: canvas.width,
                height: canvas.height
            };
        },

        /**
         * Check if canvas has image loaded
         * @param {HTMLCanvasElement} canvas - Canvas element
         * @returns {boolean}
         */
        hasImage: function (canvas) {
            if (!canvas) return false;
            return canvas.width > 0 && canvas.height > 0;
        },

        /**
         * Clear canvas
         * @param {HTMLCanvasElement} canvas - Canvas element
         */
        clearCanvas: function (canvas) {
            if (!canvas) return;
            var ctx = canvas.getContext('2d');
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            canvas.width = 0;
            canvas.height = 0;
            _imageData = null;
            _width = 0;
            _height = 0;
        },

        /**
         * Create an ImageData clone
         * @param {ImageData} imageData - Image data to clone
         * @returns {ImageData}
         */
        cloneImageData: function (imageData) {
            if (!imageData) {
                throw new Error('Image data is required');
            }
            var canvas = document.createElement('canvas');
            canvas.width = imageData.width;
            canvas.height = imageData.height;
            var ctx = canvas.getContext('2d');
            ctx.putImageData(imageData, 0, 0);
            return ctx.getImageData(0, 0, imageData.width, imageData.height);
        },

        /**
         * Check if file is a valid image type
         * @param {File} file - File to check
         * @returns {boolean}
         */
        isValidImage: function (file) {
            return _isImageFile(file);
        },

        /**
         * Get supported image types
         * @returns {string[]}
         */
        getSupportedTypes: function () {
            return ['image/png', 'image/jpeg', 'image/webp', 'image/bmp', 'image/gif'];
        },

        /**
         * Get image data stored in memory
         * @returns {ImageData|null}
         */
        getStoredImageData: function () {
            return _imageData;
        }
    };
})();

// Make ImageHandler globally accessible
window.ImageHandler = ImageHandler;