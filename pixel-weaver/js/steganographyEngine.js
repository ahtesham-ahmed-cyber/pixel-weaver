/**
 * ============================================================
 *  STEGANOGRAPHY ENGINE
 *  LSB (Least Significant Bit) embedding and extraction
 *  Uses 1 LSB per channel (R, G, B) = 3 bits per pixel
 *  Format: [32-bit length] + [data]
 *  Pure Vanilla JS - No external libraries.
 * ============================================================
 */

const SteganographyEngine = (function () {
    'use strict';

    // ---- CONSTANTS ----
    var HEADER_BITS = 32;          // 4 bytes for data length
    var BITS_PER_BYTE = 8;
    var CHANNELS_PER_PIXEL = 3;    // R, G, B (ignore alpha)

    /**
     * Convert ArrayBuffer to Uint8Array
     * @param {ArrayBuffer} buffer
     * @returns {Uint8Array}
     */
    function _toUint8(buffer) {
        return new Uint8Array(buffer);
    }

    /**
     * Convert Uint8Array to ArrayBuffer
     * @param {Uint8Array} bytes
     * @returns {ArrayBuffer}
     */
    function _toArrayBuffer(bytes) {
        return bytes.buffer;
    }

    /**
     * Convert a byte to 8-bit binary string (LSB first)
     * @param {number} byte - 0-255
     * @returns {string} Binary string of length 8
     */
    function _byteToBits(byte) {
        var bits = '';
        for (var i = 0; i < 8; i++) {
            bits += (byte >> i) & 1;
        }
        return bits;
    }

    /**
     * Convert binary string to byte (LSB first)
     * @param {string} bits - Binary string of length 8
     * @returns {number} Byte value 0-255
     */
    function _bitsToByte(bits) {
        var byte = 0;
        for (var i = 0; i < 8; i++) {
            if (bits[i] === '1') {
                byte |= (1 << i);
            }
        }
        return byte;
    }

    /**
     * Convert data (Uint8Array) to binary string (LSB first)
     * @param {Uint8Array} data
     * @returns {string} Binary string
     */
    function _dataToBits(data) {
        var bits = '';
        for (var i = 0; i < data.length; i++) {
            bits += _byteToBits(data[i]);
        }
        return bits;
    }

    /**
     * Convert binary string back to Uint8Array (LSB first)
     * @param {string} bits - Binary string
     * @returns {Uint8Array}
     */
    function _bitsToData(bits) {
        var byteCount = Math.floor(bits.length / 8);
        var data = new Uint8Array(byteCount);
        for (var i = 0; i < byteCount; i++) {
            var byteBits = bits.substring(i * 8, (i + 1) * 8);
            data[i] = _bitsToByte(byteBits);
        }
        return data;
    }

    /**
     * Get maximum payload capacity for an image
     * @param {number} width - Image width
     * @param {number} height - Image height
     * @returns {number} Maximum bytes that can be hidden
     */
    function _getMaxCapacity(width, height) {
        var totalPixels = width * height;
        var availableBits = (totalPixels * CHANNELS_PER_PIXEL) - HEADER_BITS;
        return Math.floor(availableBits / BITS_PER_BYTE);
    }

    // ---- PUBLIC API ----

    return {

        /**
         * Get maximum payload capacity for an image
         * @param {number} width - Image width
         * @param {number} height - Image height
         * @returns {Object} { bytes: number, bits: number, humanReadable: string }
         */
        getCapacity: function (width, height) {
            var bytes = _getMaxCapacity(width, height);
            var bits = bytes * BITS_PER_BYTE;
            var humanReadable = '';
            if (bytes > 1024 * 1024) {
                humanReadable = (bytes / (1024 * 1024)).toFixed(2) + ' MB';
            } else if (bytes > 1024) {
                humanReadable = (bytes / 1024).toFixed(2) + ' KB';
            } else {
                humanReadable = bytes + ' B';
            }
            return {
                bytes: bytes,
                bits: bits,
                humanReadable: humanReadable
            };
        },

        /**
         * Embed secret data into image pixel data using LSB
         * @param {ImageData} imageData - Image data from canvas
         * @param {Uint8Array} secretData - Secret data to embed
         * @returns {ImageData} Modified image data
         */
        embed: function (imageData, secretData) {
            var width = imageData.width;
            var height = imageData.height;
            var pixels = imageData.data;

            // Calculate capacity
            var capacity = _getMaxCapacity(width, height);
            var requiredBits = secretData.length * BITS_PER_BYTE + HEADER_BITS;

            if (requiredBits > capacity * BITS_PER_BYTE) {
                throw new Error(
                    'Secret data too large! Capacity: ' + capacity + ' bytes, ' +
                    'Required: ' + (secretData.length + 4) + ' bytes'
                );
            }

            // Step 1: Create header (32-bit length)
            var dataLength = secretData.length;
            var headerBytes = new Uint8Array(4);
            headerBytes[0] = (dataLength >> 24) & 0xFF;
            headerBytes[1] = (dataLength >> 16) & 0xFF;
            headerBytes[2] = (dataLength >> 8) & 0xFF;
            headerBytes[3] = dataLength & 0xFF;

            // Step 2: Combine header + data
            var combined = new Uint8Array(4 + secretData.length);
            combined.set(headerBytes, 0);
            combined.set(secretData, 4);

            // Step 3: Convert to bits (LSB first)
            var bits = _dataToBits(combined);

            // Step 4: Embed bits into pixels
            var bitIndex = 0;

            // Skip alpha channel (only R, G, B)
            for (var i = 0; i < pixels.length; i += 4) {
                for (var channel = 0; channel < 3; channel++) {
                    if (bitIndex >= bits.length) {
                        break;
                    }

                    // Get current pixel channel value
                    var idx = i + channel;
                    var currentValue = pixels[idx];

                    // Extract LSB
                    var bit = bits[bitIndex] === '1' ? 1 : 0;

                    // Set LSB to bit value
                    pixels[idx] = (currentValue & 0xFE) | bit;

                    bitIndex++;
                }
                if (bitIndex >= bits.length) {
                    break;
                }
            }

            // Return modified image data
            return imageData;
        },

        /**
         * Extract secret data from image pixel data using LSB
         * @param {ImageData} imageData - Image data from canvas
         * @returns {Uint8Array} Extracted secret data
         */
        extract: function (imageData) {
            var pixels = imageData.data;

            // Step 1: Extract all bits from pixels (R, G, B only)
            var extractedBits = '';
            for (var i = 0; i < pixels.length; i += 4) {
                for (var channel = 0; channel < 3; channel++) {
                    var idx = i + channel;
                    var value = pixels[idx];
                    // Get LSB
                    extractedBits += (value & 1) ? '1' : '0';

                    // Stop if we have enough bits for header
                    if (extractedBits.length >= HEADER_BITS) {
                        break;
                    }
                }
                if (extractedBits.length >= HEADER_BITS) {
                    break;
                }
            }

            // Step 2: Read header (first 32 bits)
            if (extractedBits.length < HEADER_BITS) {
                throw new Error('No data found in image (header too short)');
            }

            var headerBits = extractedBits.substring(0, HEADER_BITS);
            var headerBytes = _bitsToData(headerBits);

            // Reconstruct length from 4 bytes
            var dataLength = (headerBytes[0] << 24) |
                (headerBytes[1] << 16) |
                (headerBytes[2] << 8) |
                headerBytes[3];

            if (dataLength === 0) {
                throw new Error('No data found in image (length is 0)');
            }

            // Step 3: Extract data bits
            var totalRequiredBits = HEADER_BITS + (dataLength * BITS_PER_BYTE);

            // Continue extracting if we don't have enough bits yet
            var allBits = extractedBits;
            if (allBits.length < totalRequiredBits) {
                var bitIndex = allBits.length;
                for (var j = 0; j < pixels.length; j += 4) {
                    for (var ch = 0; ch < 3; ch++) {
                        if (bitIndex >= totalRequiredBits) {
                            break;
                        }
                        var idx2 = j + ch;
                        allBits += (pixels[idx2] & 1) ? '1' : '0';
                        bitIndex++;
                    }
                    if (bitIndex >= totalRequiredBits) {
                        break;
                    }
                }
            }

            if (allBits.length < totalRequiredBits) {
                throw new Error('Incomplete data in image (expected ' + dataLength + ' bytes, got ' +
                    Math.floor((allBits.length - HEADER_BITS) / 8) + ' bytes)');
            }

            // Step 4: Extract data bits (after header)
            var dataBits = allBits.substring(HEADER_BITS, HEADER_BITS + (dataLength * BITS_PER_BYTE));

            // Step 5: Convert bits back to bytes
            var extractedData = _bitsToData(dataBits);

            // Trim to exact length
            if (extractedData.length > dataLength) {
                extractedData = extractedData.slice(0, dataLength);
            }

            return extractedData;
        },

        /**
         * Check if an image contains hidden data
         * @param {ImageData} imageData - Image data from canvas
         * @returns {boolean} True if data exists
         */
        hasData: function (imageData) {
            try {
                var result = this.extract(imageData);
                return result && result.length > 0;
            } catch (_) {
                return false;
            }
        },

        /**
         * Helper: Convert ArrayBuffer to Uint8Array
         * @param {ArrayBuffer} buffer
         * @returns {Uint8Array}
         */
        toUint8: function (buffer) {
            return _toUint8(buffer);
        },

        /**
         * Helper: Convert Uint8Array to ArrayBuffer
         * @param {Uint8Array} bytes
         * @returns {ArrayBuffer}
         */
        toArrayBuffer: function (bytes) {
            return _toArrayBuffer(bytes);
        }
    };
})();

// Make SteganographyEngine globally accessible
window.SteganographyEngine = SteganographyEngine;