class ASCIIWebcam {
    constructor() {
        // Core elements
        this.video = document.getElementById('video');
        this.canvas = document.getElementById('canvas');
        this.ctx = this.canvas.getContext('2d');
        this.asciiOutput = document.getElementById('ascii-output');
        
        // Control elements
        this.startBtn = document.getElementById('startBtn');
        this.stopBtn = document.getElementById('stopBtn');
        this.captureBtn = document.getElementById('captureBtn');
        this.densitySlider = document.getElementById('densitySlider');
        this.densityValue = document.getElementById('densityValue');
        this.sizeSlider = document.getElementById('sizeSlider');
        this.sizeValue = document.getElementById('sizeValue');
        this.invertCheck = document.getElementById('invertCheck');
        this.colorModeCheck = document.getElementById('colorModeCheck');
        this.mirrorCheck = document.getElementById('mirrorCheck');
        this.charsetSelect = document.getElementById('charsetSelect');
        
        // New UI elements
        this.cameraStatus = document.getElementById('cameraStatus');
        this.recordingIndicator = document.getElementById('recordingIndicator');
        this.fpsCounter = document.getElementById('fpsCounter');
        this.resolutionDisplay = document.getElementById('resolutionDisplay');
        this.charCount = document.getElementById('charCount');
        this.asciiPlaceholder = document.querySelector('.ascii-placeholder');
        this.themeBtn = document.getElementById('themeBtn');
        this.fullscreenBtn = document.getElementById('fullscreenBtn');
        this.settingsBtn = document.getElementById('settingsBtn');
        this.settingsModal = document.getElementById('settingsModal');
        
        // Gallery elements
        this.galleryGrid = document.getElementById('galleryGrid');
        this.clearGalleryBtn = document.getElementById('clearGalleryBtn');
        
        // State management
        this.stream = null;
        this.animationId = null;
        this.isRecording = false;
        this.lastFrameTime = 0;
        this.frameCount = 0;
        this.fps = 0;
        this.capturedFrames = [];
        this.isDarkTheme = true;
        
        // ASCII character sets
        this.charsets = {
            default: ' .:-=+*#%@',
            simple: ' .-+*#',
            detailed: ' .\'`^",:;Il!i><~+_-?][}{1)(|\\/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$',
            blocks: ' ░▒▓█'
        };
        
        this.initEventListeners();
        this.updateUI();
    }
    
    initEventListeners() {
        // Camera controls
        this.startBtn.addEventListener('click', () => this.startCamera());
        this.stopBtn.addEventListener('click', () => this.stopCamera());
        this.captureBtn.addEventListener('click', () => this.captureFrame());
        
        // Settings controls
        this.densitySlider.addEventListener('input', (e) => {
            this.densityValue.textContent = e.target.value;
            this.updateQualityPresets(e.target.value);
        });
        
        this.sizeSlider.addEventListener('input', (e) => {
            this.sizeValue.textContent = e.target.value + 'px';
            this.asciiOutput.style.fontSize = e.target.value + 'px';
        });
        
        // Visual effects toggles
        this.invertCheck.addEventListener('change', () => this.updateVisualEffects());
        this.colorModeCheck.addEventListener('change', () => this.updateVisualEffects());
        this.mirrorCheck.addEventListener('change', () => this.updateVisualEffects());
        
        // Quality presets
        document.querySelectorAll('.preset-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const density = e.target.dataset.density;
                this.densitySlider.value = density;
                this.densityValue.textContent = density;
                this.updateQualityPresets(density);
            });
        });
        
        // Header controls
        this.themeBtn.addEventListener('click', () => this.toggleTheme());
        this.fullscreenBtn.addEventListener('click', () => this.toggleFullscreen());
        this.settingsBtn.addEventListener('click', () => this.openSettings());
        
        // Tab navigation
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const tabName = e.target.dataset.tab;
                this.switchTab(tabName);
            });
        });
        
        // Modal controls
        document.getElementById('closeSettings').addEventListener('click', () => this.closeSettings());
        this.settingsModal.addEventListener('click', (e) => {
            if (e.target === this.settingsModal) this.closeSettings();
        });
        
        // Settings tabs
        document.querySelectorAll('.settings-tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const tabName = e.target.dataset.settingsTab;
                this.switchSettingsTab(tabName);
            });
        });
        
        // Gallery controls
        this.clearGalleryBtn.addEventListener('click', () => this.clearGallery());
        
        // Panel controls
        document.getElementById('copyBtn').addEventListener('click', () => this.copyToClipboard());
        document.getElementById('downloadBtn').addEventListener('click', () => this.downloadText());
        document.getElementById('shareBtn').addEventListener('click', () => this.shareArt());
        
        // Export format buttons
        document.querySelectorAll('.format-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const format = e.target.closest('.format-btn').dataset.format;
                this.exportAs(format);
            });
        });
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));
        
        // Window resize
        window.addEventListener('resize', () => this.updateCanvasSize());
    }
    
    updateUI() {
        this.updateCameraStatus('offline');
        this.updatePerformanceStats();
        this.updateVisualEffects();
    }
    
    async startCamera() {
        try {
            this.startBtn.disabled = true;
            this.startBtn.innerHTML = '<span class="btn-icon">⏳</span>Starting...';
            
            // Request camera access with preferred settings
            const constraints = {
                video: {
                    width: { ideal: 1280 },
                    height: { ideal: 720 },
                    facingMode: 'user',
                    frameRate: { ideal: 30 }
                }
            };
            
            this.stream = await navigator.mediaDevices.getUserMedia(constraints);
            this.video.srcObject = this.stream;
            
            // Wait for video to load
            await new Promise((resolve) => {
                this.video.onloadedmetadata = resolve;
            });
            
            // Update UI
            this.updateCameraStatus('online');
            this.asciiPlaceholder.classList.add('hidden');
            this.recordingIndicator.classList.add('active');
            this.isRecording = true;
            
            // Enable controls
            this.startBtn.innerHTML = '<span class="btn-icon">▶️</span>Start Camera';
            this.startBtn.disabled = false;
            this.stopBtn.disabled = false;
            this.captureBtn.disabled = false;
            
            // Set canvas size and start conversion
            this.updateCanvasSize();
            this.convertToASCII();
            
            this.showNotification('📹 Camera started successfully!', 'success');
            
        } catch (error) {
            console.error('Error accessing camera:', error);
            this.showNotification('❌ Camera access denied or unavailable', 'error');
            this.updateCameraStatus('offline');
            this.startBtn.disabled = false;
            this.startBtn.innerHTML = '<span class="btn-icon">▶️</span>Start Camera';
        }
    }
    
    stopCamera() {
        if (this.stream) {
            this.stream.getTracks().forEach(track => track.stop());
            this.stream = null;
        }
        
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
        
        // Update UI
        this.updateCameraStatus('offline');
        this.asciiOutput.innerHTML = '';
        this.asciiPlaceholder.classList.remove('hidden');
        this.recordingIndicator.classList.remove('active');
        this.isRecording = false;
        
        // Reset controls
        this.startBtn.disabled = false;
        this.stopBtn.disabled = true;
        this.captureBtn.disabled = true;
        
        this.showNotification('⏹️ Camera stopped', 'info');
    }
    
    captureFrame() {
        if (!this.isRecording) return;
        
        const currentAscii = this.asciiOutput.innerHTML;
        const timestamp = new Date().toISOString();
        const frame = {
            id: Date.now(),
            ascii: currentAscii,
            timestamp: timestamp,
            settings: {
                density: this.densitySlider.value,
                size: this.sizeSlider.value,
                colorMode: this.colorModeCheck.checked,
                inverted: this.invertCheck.checked,
                charset: this.charsetSelect.value
            }
        };
        
        this.capturedFrames.push(frame);
        this.updateGallery();
        this.showNotification('📸 Frame captured!', 'success');
    }
    
    updateCanvasSize() {
        if (!this.stream) return;
        
        const density = parseInt(this.densitySlider.value);
        const asciiContainer = this.asciiOutput.parentElement;
        
        // Get container dimensions
        const containerWidth = asciiContainer.clientWidth - 32;
        const containerHeight = asciiContainer.clientHeight - 32;
        const fontSize = parseInt(this.sizeSlider.value);
        
        // Calculate character dimensions
        const charWidth = fontSize * 0.6;
        const charHeight = fontSize * 1.0;
        
        // Calculate optimal ASCII dimensions
        const maxCharsWidth = Math.floor(containerWidth / charWidth);
        const maxCharsHeight = Math.floor(containerHeight / charHeight);
        
        const baseWidth = Math.min(120, maxCharsWidth);
        const baseHeight = Math.min(80, maxCharsHeight);
        
        this.canvas.width = Math.floor(baseWidth * (density / 5));
        this.canvas.height = Math.floor(baseHeight * (density / 5));
        
        // Ensure minimum size
        this.canvas.width = Math.max(20, this.canvas.width);
        this.canvas.height = Math.max(15, this.canvas.height);
        
        this.updatePerformanceStats();
    }
    
    convertToASCII() {
        if (!this.stream || !this.isRecording) return;
        
        const currentTime = performance.now();
        if (currentTime - this.lastFrameTime >= 16.67) { // ~60fps limit
            this.updateCanvasSize();
            
            // Draw video frame to canvas
            this.ctx.drawImage(this.video, 0, 0, this.canvas.width, this.canvas.height);
            
            // Get image data
            const imageData = this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height);
            const pixels = imageData.data;
            
            // Get current character set
            const charset = this.charsets[this.charsetSelect.value];
            let asciiStr = '';
            
            // Convert pixels to ASCII
            for (let y = 0; y < this.canvas.height; y++) {
                for (let x = 0; x < this.canvas.width; x++) {
                    const pixelIndex = (y * this.canvas.width + x) * 4;
                    
                    // Get RGB values
                    const r = pixels[pixelIndex];
                    const g = pixels[pixelIndex + 1];
                    const b = pixels[pixelIndex + 2];
                    
                    // Calculate brightness
                    const brightness = (r + g + b) / 3;
                    
                    // Map brightness to ASCII character
                    const charIndex = Math.floor((brightness / 255) * (charset.length - 1));
                    let asciiChar = this.invertCheck.checked 
                        ? charset[charset.length - 1 - charIndex]
                        : charset[charIndex];
                    
                    // Apply color
                    if (this.colorModeCheck.checked) {
                        asciiChar = `<span style="color: rgb(${r}, ${g}, ${b})">${asciiChar}</span>`;
                    } else {
                        asciiChar = `<span style="color: #00ff41">${asciiChar}</span>`;
                    }
                    
                    asciiStr += asciiChar;
                }
                asciiStr += '\n';
            }
            
            // Update ASCII output
            this.asciiOutput.innerHTML = asciiStr;
            
            // Update performance counters
            this.frameCount++;
            if (currentTime - this.lastFrameTime >= 1000) {
                this.fps = Math.round(this.frameCount * 1000 / (currentTime - this.lastFrameTime));
                this.frameCount = 0;
                this.lastFrameTime = currentTime;
                this.updatePerformanceStats();
            }
        }
        
        // Continue animation
        this.animationId = requestAnimationFrame(() => this.convertToASCII());
    }
    
    updateVisualEffects() {
        // Apply mirror effect
        if (this.mirrorCheck && this.mirrorCheck.checked) {
            this.asciiOutput.classList.add('mirror');
        } else {
            this.asciiOutput.classList.remove('mirror');
        }
    }
    
    updateCameraStatus(status) {
        const statusIndicator = this.cameraStatus.querySelector('.status-indicator');
        const statusText = this.cameraStatus.querySelector('.status-text');
        
        statusIndicator.className = `status-indicator ${status}`;
        statusText.textContent = status === 'online' ? 'Camera Active' : 'Camera Offline';
        
        // Update connection status in status bar
        const connectionStatus = document.getElementById('connectionStatus');
        if (connectionStatus) {
            connectionStatus.textContent = status === 'online' ? 'Live' : 'Offline';
        }
    }
    
    updatePerformanceStats() {
        if (this.fpsCounter) this.fpsCounter.textContent = this.fps;
        if (this.resolutionDisplay) {
            this.resolutionDisplay.textContent = `${this.canvas.width}×${this.canvas.height}`;
        }
        if (this.charCount) {
            this.charCount.textContent = (this.canvas.width * this.canvas.height).toLocaleString();
        }
    }
    
    updateQualityPresets(density) {
        document.querySelectorAll('.preset-btn').forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.density === density) {
                btn.classList.add('active');
            }
        });
    }
    
    toggleTheme() {
        this.isDarkTheme = !this.isDarkTheme;
        document.body.classList.toggle('light-theme', !this.isDarkTheme);
        this.themeBtn.querySelector('.icon').textContent = this.isDarkTheme ? '🌙' : '☀️';
        this.showNotification(`Switched to ${this.isDarkTheme ? 'dark' : 'light'} theme`, 'info');
    }
    
    toggleFullscreen() {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch(err => {
                this.showNotification('Fullscreen not supported', 'error');
            });
        } else {
            document.exitFullscreen();
        }
    }
    
    openSettings() {
        this.settingsModal.classList.add('active');
    }
    
    closeSettings() {
        this.settingsModal.classList.remove('active');
    }
    
    switchTab(tabName) {
        // Update tab buttons
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
        
        // Update tab content
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });
        document.getElementById(`${tabName}Tab`).classList.add('active');
    }
    
    switchSettingsTab(tabName) {
        // Update settings tab buttons
        document.querySelectorAll('.settings-tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-settings-tab="${tabName}"]`).classList.add('active');
        
        // Update settings tab content
        document.querySelectorAll('.settings-tab-content').forEach(content => {
            content.classList.remove('active');
        });
        document.getElementById(`${tabName}Settings`).classList.add('active');
    }
    
    updateGallery() {
        if (!this.galleryGrid) return;
        
        // Clear existing gallery except placeholder
        const placeholder = this.galleryGrid.querySelector('.gallery-placeholder');
        this.galleryGrid.innerHTML = '';
        
        if (this.capturedFrames.length === 0) {
            this.galleryGrid.appendChild(placeholder);
            return;
        }
        
        // Add captured frames
        this.capturedFrames.forEach(frame => {
            const item = document.createElement('div');
            item.className = 'gallery-item';
            item.innerHTML = `
                <div class="gallery-preview">${frame.ascii}</div>
                <div class="gallery-actions">
                    <button class="btn btn-outline gallery-btn" onclick="app.downloadFrame(${frame.id})">
                        Download
                    </button>
                    <button class="btn btn-outline gallery-btn" onclick="app.deleteFrame(${frame.id})">
                        Delete
                    </button>
                </div>
            `;
            this.galleryGrid.appendChild(item);
        });
    }
    
    clearGallery() {
        this.capturedFrames = [];
        this.updateGallery();
        this.showNotification('🗑️ Gallery cleared', 'info');
    }
    
    downloadFrame(frameId) {
        const frame = this.capturedFrames.find(f => f.id === frameId);
        if (!frame) return;
        
        const textContent = frame.ascii.replace(/<[^>]*>/g, ''); // Strip HTML
        this.downloadTextContent(textContent, `ascii-frame-${frameId}.txt`);
    }
    
    deleteFrame(frameId) {
        this.capturedFrames = this.capturedFrames.filter(f => f.id !== frameId);
        this.updateGallery();
        this.showNotification('🗑️ Frame deleted', 'info');
    }
    
    copyToClipboard() {
        if (!this.isRecording) return;
        
        const textContent = this.asciiOutput.textContent;
        navigator.clipboard.writeText(textContent).then(() => {
            this.showNotification('📋 Copied to clipboard!', 'success');
        }).catch(() => {
            this.showNotification('❌ Failed to copy', 'error');
        });
    }
    
    downloadText() {
        if (!this.isRecording) return;
        
        const textContent = this.asciiOutput.textContent;
        this.downloadTextContent(textContent, 'ascii-art.txt');
    }
    
    downloadTextContent(content, filename) {
        const blob = new Blob([content], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);
        this.showNotification('⬇️ Downloaded!', 'success');
    }
    
    shareArt() {
        if (navigator.share && this.isRecording) {
            const textContent = this.asciiOutput.textContent;
            navigator.share({
                title: 'My ASCII Art',
                text: textContent
            }).catch(console.error);
        } else {
            this.copyToClipboard();
        }
    }
    
    exportAs(format) {
        if (!this.isRecording) {
            this.showNotification('❌ No active camera to export', 'error');
            return;
        }
        
        const currentAscii = this.asciiOutput.innerHTML;
        const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
        
        switch (format) {
            case 'txt':
                const textContent = this.asciiOutput.textContent;
                this.downloadTextContent(textContent, `ascii-export-${timestamp}.txt`);
                break;
                
            case 'html':
                const htmlContent = `<!DOCTYPE html>
<html><head><title>ASCII Art Export</title>
<style>body{background:#000;color:#00ff41;font-family:monospace;white-space:pre;padding:20px;}</style>
</head><body>${currentAscii}</body></html>`;
                const htmlBlob = new Blob([htmlContent], { type: 'text/html' });
                this.downloadBlob(htmlBlob, `ascii-export-${timestamp}.html`);
                break;
                
            case 'svg':
                this.exportAsSVG(currentAscii, timestamp);
                break;
                
            case 'gif':
                this.showNotification('🎞️ GIF export coming soon!', 'info');
                break;
        }
    }
    
    exportAsSVG(htmlContent, timestamp) {
        // Convert HTML ASCII to SVG
        const textContent = this.asciiOutput.textContent;
        const lines = textContent.split('\n');
        const fontSize = parseInt(this.sizeSlider.value);
        const lineHeight = fontSize * 1.2;
        
        const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" 
            width="${lines[0].length * fontSize * 0.6}" 
            height="${lines.length * lineHeight}"
            style="background: black;">
            <style>text { font-family: monospace; font-size: ${fontSize}px; fill: #00ff41; }</style>
            ${lines.map((line, i) => 
                `<text x="5" y="${(i + 1) * lineHeight}">${line}</text>`
            ).join('\n')}
        </svg>`;
        
        const svgBlob = new Blob([svgContent], { type: 'image/svg+xml' });
        this.downloadBlob(svgBlob, `ascii-export-${timestamp}.svg`);
    }
    
    downloadBlob(blob, filename) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);
        this.showNotification('⬇️ Export complete!', 'success');
    }
    
    handleKeyboard(e) {
        // Fullscreen toggle
        if (e.key === 'f' || e.key === 'F') {
            e.preventDefault();
            this.toggleFullscreen();
        }
        
        // Camera controls
        if (e.key === ' ') {
            e.preventDefault();
            if (this.isRecording) {
                this.stopCamera();
            } else {
                this.startCamera();
            }
        }
        
        // Capture frame
        if (e.key === 'c' || e.key === 'C') {
            if (this.isRecording) {
                e.preventDefault();
                this.captureFrame();
            }
        }
        
        // Theme toggle
        if (e.key === 't' || e.key === 'T') {
            e.preventDefault();
            this.toggleTheme();
        }
    }
    
    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.style.cssText = `
            position: fixed;
            top: 80px;
            right: 20px;
            padding: 12px 20px;
            background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#6366f1'};
            color: white;
            border-radius: 8px;
            z-index: 2000;
            font-family: 'Inter', sans-serif;
            font-weight: 500;
            font-size: 14px;
            box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
            transform: translateX(400px);
            transition: transform 0.3s ease;
        `;
        notification.textContent = message;
        document.body.appendChild(notification);
        
        // Animate in
        requestAnimationFrame(() => {
            notification.style.transform = 'translateX(0)';
        });
        
        // Remove after delay
        setTimeout(() => {
            notification.style.transform = 'translateX(400px)';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
}

// Initialize the application
let app;
document.addEventListener('DOMContentLoaded', () => {
    // Check browser support
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        document.body.innerHTML = `
            <div style="text-align: center; padding: 50px; font-family: Arial;">
                <h2>❌ Browser Not Supported</h2>
                <p>Your browser does not support camera access. Please use a modern browser like Chrome, Firefox, or Safari.</p>
            </div>
        `;
        return;
    }
    
    // Initialize the app
    app = new ASCIIWebcam();
    console.log('🎥 PixelVision Pro initialized successfully!');
});

// Global functions for gallery actions
window.app = null;
document.addEventListener('DOMContentLoaded', () => {
    window.app = app;
});




