/**
 * ============================================================
 *  UI CONTROLLER
 *  Handles all DOM updates, modal, progress, status, etc.
 *  For Pixel Weaver - LSB Steganography Tool
 *  Pure Vanilla JS - No external dependencies.
 * ============================================================
 */

const UI = (function () {
    'use strict';

    // ---- CACHE DOM ELEMENTS ----
    var elements = {
        // Image upload
        imageDropZone: document.getElementById('imageDropZone'),
        imageInput: document.getElementById('imageInput'),
        imageFileInfo: document.getElementById('imageFileInfo'),
        imageFileName: document.getElementById('imageFileName'),
        imageFileSize: document.getElementById('imageFileSize'),

        // Secret file upload
        secretDropZone: document.getElementById('secretDropZone'),
        secretInput: document.getElementById('secretInput'),
        secretFileInfo: document.getElementById('secretFileInfo'),
        secretFileName: document.getElementById('secretFileName'),
        secretFileSize: document.getElementById('secretFileSize'),

        // Preview
        previewContainer: document.getElementById('previewContainer'),
        previewCanvas: document.getElementById('previewCanvas'),
        previewDimensions: document.getElementById('previewDimensions'),

        // Secret hash
        secretPreview: document.getElementById('secretPreview'),
        secretHash: document.getElementById('secretHash'),

        // Password
        passwordInput: document.getElementById('passwordInput'),
        togglePass: document.getElementById('togglePass'),
        passStrength: document.getElementById('passStrength'),

        // Capacity
        capacityBar: document.getElementById('capacityBar'),
        capacityFill: document.getElementById('capacityFill'),
        capacityText: document.getElementById('capacityText'),

        // Buttons
        embedBtn: document.getElementById('embedBtn'),
        extractBtn: document.getElementById('extractBtn'),

        // Status terminal
        statusOutput: document.getElementById('statusOutput'),

        // Progress
        progressContainer: document.getElementById('progressContainer'),
        progressBar: document.getElementById('progressBar'),
        progressText: document.getElementById('progressText'),

        // Modal
        modalOverlay: document.getElementById('modalOverlay'),
        modalTitle: document.getElementById('modalTitle'),
        modalMessage: document.getElementById('modalMessage'),
        modalCloseBtn: document.getElementById('modalCloseBtn')
    };

    // ---- PRIVATE HELPERS ----

    /**
     * Format bytes to human-readable string
     * @param {number} bytes
     * @returns {string}
     */
    function _formatBytes(bytes) {
        if (bytes === 0) return '0 B';
        var units = ['B', 'KB', 'MB', 'GB'];
        var i = Math.floor(Math.log(bytes) / Math.log(1024));
        var size = (bytes / Math.pow(1024, i)).toFixed(2);
        return size + ' ' + units[i];
    }

    // ---- PUBLIC API ----

    return {

        // ============================================================
        // STATUS / TERMINAL
        // ============================================================

        /**
         * Update the terminal status line
         * @param {string} message - The message to display
         * @param {string} type - 'info', 'success', or 'error'
         */
        updateStatus: function (message, type) {
            if (!elements.statusOutput) return;
            var prompt = '<span class="prompt">root@steganox:~$</span>';
            var cmd = '<span class="cmd">./weaver --status</span>';
            var responseClass = 'response';
            if (type === 'success') {
                responseClass += ' success';
            } else if (type === 'error') {
                responseClass += ' error';
            }
            var response = '<span class="' + responseClass + '">' + message + '</span>';
            elements.statusOutput.innerHTML = prompt + ' ' + cmd + ' ' + response;
        },

        // ============================================================
        // IMAGE UPLOAD
        // ============================================================

        /**
         * Show image file info in the drop zone
         * @param {File|null} file - The file object or null to clear
         */
        updateImageInfo: function (file) {
            if (file) {
                if (elements.imageFileName) {
                    elements.imageFileName.textContent = file.name;
                }
                if (elements.imageFileSize) {
                    elements.imageFileSize.textContent = _formatBytes(file.size);
                }
                if (elements.imageFileInfo) {
                    elements.imageFileInfo.classList.add('active');
                }
            } else {
                if (elements.imageFileInfo) {
                    elements.imageFileInfo.classList.remove('active');
                }
                if (elements.imageFileName) {
                    elements.imageFileName.textContent = 'no_image';
                }
                if (elements.imageFileSize) {
                    elements.imageFileSize.textContent = '0 B';
                }
            }
        },

        /**
         * Show secret file info in the drop zone
         * @param {File|null} file - The file object or null to clear
         */
        updateSecretInfo: function (file) {
            if (file) {
                if (elements.secretFileName) {
                    elements.secretFileName.textContent = file.name;
                }
                if (elements.secretFileSize) {
                    elements.secretFileSize.textContent = _formatBytes(file.size);
                }
                if (elements.secretFileInfo) {
                    elements.secretFileInfo.classList.add('active');
                }
            } else {
                if (elements.secretFileInfo) {
                    elements.secretFileInfo.classList.remove('active');
                }
                if (elements.secretFileName) {
                    elements.secretFileName.textContent = 'no_secret';
                }
                if (elements.secretFileSize) {
                    elements.secretFileSize.textContent = '0 B';
                }
            }
        },

        /**
         * Update image preview canvas with dimensions
         * @param {HTMLCanvasElement} canvas - Canvas element
         * @param {number} width - Image width
         * @param {number} height - Image height
         */
        updateImagePreview: function (canvas, width, height) {
            if (!canvas) return;

            if (width > 0 && height > 0) {
                if (elements.previewContainer) {
                    elements.previewContainer.classList.add('active');
                }
                if (elements.previewDimensions) {
                    elements.previewDimensions.textContent = width + ' × ' + height;
                }
            } else {
                if (elements.previewContainer) {
                    elements.previewContainer.classList.remove('active');
                }
                if (elements.previewDimensions) {
                    elements.previewDimensions.textContent = '0 × 0';
                }
            }
        },

        /**
         * Update secret hash preview
         * @param {string} hash - Hash string or null to hide
         */
        updateSecretHash: function (hash) {
            if (hash) {
                if (elements.secretPreview) {
                    elements.secretPreview.classList.add('active');
                }
                if (elements.secretHash) {
                    elements.secretHash.textContent = hash;
                }
            } else {
                if (elements.secretPreview) {
                    elements.secretPreview.classList.remove('active');
                }
                if (elements.secretHash) {
                    elements.secretHash.textContent = '—';
                }
            }
        },

        // ============================================================
        // CAPACITY BAR
        // ============================================================

        /**
         * Update capacity bar with current usage
         * @param {number} used - Bytes used
         * @param {number} total - Total capacity in bytes
         */
        updateCapacity: function (used, total) {
            if (!elements.capacityBar) return;

            if (total > 0) {
                elements.capacityBar.classList.add('active');
                var percent = Math.min(100, (used / total) * 100);
                if (elements.capacityFill) {
                    elements.capacityFill.style.width = percent + '%';
                }
                if (elements.capacityText) {
                    elements.capacityText.textContent = _formatBytes(used) + ' / ' + _formatBytes(total);
                }
            } else {
                elements.capacityBar.classList.remove('active');
                if (elements.capacityFill) {
                    elements.capacityFill.style.width = '0%';
                }
                if (elements.capacityText) {
                    elements.capacityText.textContent = '0 / 0 bytes';
                }
            }
        },

        // ============================================================
        // PASSWORD
        // ============================================================

        /**
         * Get the password from input
         * @returns {string}
         */
        getPassword: function () {
            return elements.passwordInput ? elements.passwordInput.value : '';
        },

        /**
         * Set password strength indicator
         * @param {string} text - Strength text
         */
        setPasswordStrength: function (text) {
            if (elements.passStrength) {
                elements.passStrength.textContent = '// encryption: ' + (text || 'disabled');
            }
        },

        /**
         * Toggle password visibility
         */
        togglePasswordVisibility: function () {
            if (!elements.passwordInput || !elements.togglePass) return;
            if (elements.passwordInput.type === 'password') {
                elements.passwordInput.type = 'text';
                elements.togglePass.textContent = '[HIDE]';
            } else {
                elements.passwordInput.type = 'password';
                elements.togglePass.textContent = '[SHOW]';
            }
        },

        // ============================================================
        // BUTTONS
        // ============================================================

        /**
         * Enable or disable action buttons
         * @param {boolean} embed - Enable embed button
         * @param {boolean} extract - Enable extract button
         */
        setButtonsEnabled: function (embed, extract) {
            if (elements.embedBtn) {
                elements.embedBtn.disabled = !embed;
            }
            if (elements.extractBtn) {
                elements.extractBtn.disabled = !extract;
            }
        },

        /**
         * Get file inputs
         * @returns {Object} { imageFile, secretFile }
         */
        getFiles: function () {
            var imageFile = null;
            var secretFile = null;

            if (elements.imageInput && elements.imageInput.files && elements.imageInput.files.length > 0) {
                imageFile = elements.imageInput.files[0];
            }

            if (elements.secretInput && elements.secretInput.files && elements.secretInput.files.length > 0) {
                secretFile = elements.secretInput.files[0];
            }

            return {
                imageFile: imageFile,
                secretFile: secretFile
            };
        },

        /**
         * Clear file inputs and reset UI
         */
        clearFileInputs: function () {
            if (elements.imageInput) {
                elements.imageInput.value = '';
            }
            if (elements.secretInput) {
                elements.secretInput.value = '';
            }
            this.updateImageInfo(null);
            this.updateSecretInfo(null);
            this.updateSecretHash(null);
            this.updateImagePreview(elements.previewCanvas, 0, 0);
            if (elements.previewCanvas) {
                var ctx = elements.previewCanvas.getContext('2d');
                ctx.clearRect(0, 0, elements.previewCanvas.width, elements.previewCanvas.height);
                elements.previewCanvas.width = 0;
                elements.previewCanvas.height = 0;
            }
            this.updateCapacity(0, 0);
        },

        // ============================================================
        // PROGRESS BAR
        // ============================================================

        /**
         * Show progress bar
         */
        showProgress: function () {
            if (elements.progressContainer) {
                elements.progressContainer.classList.add('active');
            }
            this.updateProgress(0);
        },

        /**
         * Hide progress bar
         */
        hideProgress: function () {
            if (elements.progressContainer) {
                elements.progressContainer.classList.remove('active');
            }
            this.updateProgress(0);
        },

        /**
         * Update progress percentage
         * @param {number} percent - 0 to 100
         */
        updateProgress: function (percent) {
            var clamped = Math.min(100, Math.max(0, percent));
            if (elements.progressBar) {
                elements.progressBar.style.width = clamped + '%';
            }
            if (elements.progressText) {
                elements.progressText.textContent = Math.round(clamped) + '%';
            }
        },

        // ============================================================
        // MODAL
        // ============================================================

        /**
         * Show modal with message
         * @param {string} title - Modal title
         * @param {string} message - Modal message
         * @param {string} type - 'error' or 'info'
         */
        showModal: function (title, message, type) {
            if (elements.modalTitle) {
                elements.modalTitle.textContent = title || '[ SYSTEM ALERT ]';
                if (type === 'error') {
                    elements.modalTitle.style.color = '#f87171';
                } else {
                    elements.modalTitle.style.color = 'var(--secondary-light)';
                }
            }
            if (elements.modalMessage) {
                elements.modalMessage.textContent = message || 'An error occurred.';
            }
            if (elements.modalOverlay) {
                elements.modalOverlay.classList.add('active');
            }
        },

        /**
         * Hide modal
         */
        hideModal: function () {
            if (elements.modalOverlay) {
                elements.modalOverlay.classList.remove('active');
            }
        },

        /**
         * Show error modal (shorthand)
         * @param {string} message - Error message
         */
        showError: function (message) {
            this.showModal('[ ERROR ]', message, 'error');
        },

        /**
         * Show success modal (shorthand)
         * @param {string} message - Success message
         */
        showSuccess: function (message) {
            this.showModal('[ SUCCESS ]', message, 'info');
        },

        // ============================================================
        // INIT / RESET
        // ============================================================

        /**
         * Reset UI to idle state
         */
        resetUI: function () {
            this.clearFileInputs();
            this.hideProgress();
            this.setButtonsEnabled(false, false);
            this.updateStatus('// waiting for payload ...', 'info');
            this.setPasswordStrength('disabled');
            this.hideModal();
            if (elements.passwordInput) {
                elements.passwordInput.value = '';
            }
        },

        /**
         * Initialize all event listeners
         */
        init: function () {
            // Toggle password visibility
            if (elements.togglePass) {
                elements.togglePass.addEventListener('click', this.togglePasswordVisibility.bind(this));
            }

            // Modal close button
            if (elements.modalCloseBtn) {
                elements.modalCloseBtn.addEventListener('click', this.hideModal.bind(this));
            }

            // Click on overlay closes modal
            if (elements.modalOverlay) {
                elements.modalOverlay.addEventListener('click', function (e) {
                    if (e.target === elements.modalOverlay) {
                        UI.hideModal();
                    }
                });
            }

            // Set initial state
            this.resetUI();
            this.setButtonsEnabled(false, false);

            console.log('✅ UI Controller initialized.');
        }
    };
})();

// Make UI globally accessible
window.UI = UI;