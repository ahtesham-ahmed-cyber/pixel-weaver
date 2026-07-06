---

### File: `README.md`

```markdown
# 🎨 Pixel Weaver — LSB Steganography Tool

**Hide any file inside an image without changing its visual appearance.**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![Made with Vanilla JS](https://img.shields.io/badge/Made%20with-Vanilla%20JS-yellow.svg)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![AES-256](https://img.shields.io/badge/Encryption-AES--256--GCM-brightgreen.svg)](https://en.wikipedia.org/wiki/Galois/Counter_Mode)
[![Netlify](https://img.shields.io/badge/Deploy-Netlify-brightgreen.svg)](https://www.netlify.com/)

Pixel Weaver is a **client-side LSB (Least Significant Bit) steganography tool** that lets you hide any file (documents, images, audio, zip, etc.) inside a PNG/JPG image. The modified image looks identical to the original — to the naked eye, nothing has changed.

🔐 **Optional AES-256-GCM encryption** ensures your payload remains secure, even if the image is intercepted.

---

## ✨ Features

- 🖼️ **LSB Steganography** — Hides data in the least significant bits of RGB channels
- 🔐 **AES-256-GCM Encryption** — Optional password-based encryption (Web Crypto API)
- 📦 **Any File Type** — Hide documents, images, audio, videos, zip files, etc.
- 🎯 **Capacity Calculator** — Shows exactly how much data fits in your cover image
- 🖱️ **Drag & Drop** — Intuitive file upload with real-time preview
- 📊 **Live Progress** — Terminal-style status updates with progress bar
- 🎨 **Glassmorphism UI** — Modern, vibrant design (Purple + Pink + Cyan theme)
- 📱 **Fully Responsive** — Works on desktop, tablet, and mobile
- 🔒 **100% Client-Side** — No data ever leaves your browser

---

## 🚀 Live Demo

**[👉 Click here to try Pixel Weaver](https://your-demo-url.netlify.app)**  
*(Replace with your actual Netlify URL after deployment)*

---

## 🧠 How It Works

### Embed Flow

```
┌─────────────────┐     ┌──────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   Cover Image   │ ──▶ │   Load Image     │ ──▶ │  Check Capacity │ ──▶ │  Embed Payload  │
│   (PNG/JPG)     │     │   to Canvas      │     │                  │     │  into Pixels    │
└─────────────────┘     └──────────────────┘     └─────────────────┘     └─────────────────┘
                                                                                   │
┌─────────────────┐     ┌──────────────────┐     ┌─────────────────┐              ▼
│   Secret File   │ ──▶ │   Read File      │ ──▶ │   Encrypt (opt) │ ──▶ ┌─────────────────┐
│   (Any File)    │     │   as ArrayBuffer │     │   AES-256-GCM   │     │   Export PNG    │
└─────────────────┘     └──────────────────┘     └─────────────────┘     └─────────────────┘
```

### Extract Flow

```
┌─────────────────┐     ┌──────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   Stego Image   │ ──▶ │   Load Image     │ ──▶ │  Extract LSB    │ ──▶ │   Decrypt (opt) │
│   (PNG)         │     │   to Canvas      │     │  from Pixels    │     │   AES-256-GCM   │
└─────────────────┘     └──────────────────┘     └─────────────────┘     └─────────────────┘
                                                                                   │
                                                                                   ▼
                                                                          ┌─────────────────┐
                                                                          │  Download File  │
                                                                          │   (Original)    │
                                                                          └─────────────────┘
```

### LSB Technique

Each pixel in an image has **3 channels** (Red, Green, Blue). Each channel has a value from **0 to 255**.

By modifying only the **last bit** of each channel, we can store 1 bit per channel without any visible change:

```
Original Pixel:   (10110101, 11001010, 11100001)
Modified Pixel:   (10110100, 11001011, 11100000)
                    ↑          ↑          ↑
               LSB changed from 1 to 0 (data bit)
```

- **3 bits per pixel** (R, G, B)
- **~0.375 bytes per pixel**
- A 1024×1024 image can hide ~400 KB of data

---

## 📸 Screenshots

### Main Interface — Embed Mode
```
┌─────────────────────────────────────────────────────────────────────┐
│  root@steganox:~$ _                                                │
│  ╔═══════════════════════════════════════╗                        │
│  ║   >_ PIXEL WEAVER  v1.0              ║                        │
│  ║   // LSB Steganography · Offline     ║                        │
│  ╚═══════════════════════════════════════╝                        │
│                                                                     │
│  ┌─ COVER IMAGE ───────────┐  ┌─ SECRET FILE ───────────┐        │
│  │  [DROP IMAGE]           │  │  [DROP SECRET]           │        │
│  │  — or click to browse — │  │  — or click to browse — │        │
│  │                         │  │                         │        │
│  │  [Image Preview]        │  │  // payload hash:       │        │
│  │  1024 × 768             │  │  1a2b3c4d...            │        │
│  └─────────────────────────┘  └─────────────────────────┘        │
│                                                                     │
│  > ENCRYPTION PASSPHRASE    (optional)                             │
│  [• • • • • • • •]   [SHOW]                                        │
│  // encryption: disabled                                           │
│                                                                     │
│  ──── PAYLOAD CAPACITY ───────────────────                         │
│  ████████████░░░░░░░░░░░  256 KB / 400 KB                         │
│                                                                     │
│  [🔒 EMBED & EXPORT PNG]  [🔓 EXTRACT & DECRYPT]                  │
│                                                                     │
│  root@steganox:~$ ./weaver --status                               │
│  // image loaded: cover.jpg (2.4 MB)                             │
│  // capacity: 400 KB available                                   │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | HTML5, CSS3, Vanilla JavaScript |
| **Cryptography** | Web Crypto API — AES-256-GCM + PBKDF2 |
| **Image Processing** | Canvas API — LSB embedding & extraction |
| **Styling** | CSS3 — Glassmorphism, clamp(), CSS Grid |
| **Fonts** | Inter + JetBrains Mono (Google Fonts) |
| **Deployment** | Netlify / Vercel (Static Hosting) |

---

## 📁 Project Structure

```
pixel-weaver/
│
├── index.html                 # Main application
├── README.md                  # This file
│
├── css/
│   └── style.css              # Main stylesheet
│
├── js/
│   ├── app.js                 # Main controller
│   ├── cryptoEngine.js        # AES-256-GCM encryption
│   ├── steganographyEngine.js # LSB core logic
│   ├── imageHandler.js        # Canvas operations
│   └── uiController.js        # DOM updates & UI
│
├── assets/
│   └── icons/                 # SVG icons
│
└── .vscode/
    └── settings.json          # VS Code settings
```

---

## 🚦 Installation & Usage

### Option 1: Run Locally

```bash
# Clone the repository
git clone https://github.com/yourusername/pixel-weaver.git
cd pixel-weaver

# Open with Live Server (VS Code)
# Right-click on index.html → "Open with Live Server"
# OR open directly in browser via file:// protocol
```

### Option 2: Deploy to Netlify

```bash
# 1. Drag and drop the pixel-weaver folder to Netlify
# 2. Or use Netlify CLI
npm install -g netlify-cli
netlify deploy --prod
```

### Option 3: Vercel

```bash
# Install Vercel CLI
npm install -g vercel
vercel --prod
```

---

## 🎯 Usage Guide

### Embed (Hide Data)

1. **Upload Cover Image** — Drag & drop a PNG, JPG, or WebP image
2. **Upload Secret File** — Drag & drop any file you want to hide
3. **(Optional) Set Password** — Enter a passphrase to encrypt the payload
4. Click **"EMBED & EXPORT PNG"**
5. Download the modified image (looks identical to original)

### Extract (Reveal Data)

1. **Upload Stego Image** — Drag & drop the image containing hidden data
2. **(Optional) Enter Password** — If the payload was encrypted
3. Click **"EXTRACT & DECRYPT"**
4. Download the extracted file

---

## 🔐 Security

| Feature | Specification |
|---------|---------------|
| **Encryption Algorithm** | AES-256-GCM |
| **Key Derivation** | PBKDF2 — 100,000 iterations |
| **Hash Function** | SHA-256 |
| **IV Length** | 12 bytes (GCM standard) |
| **Salt Length** | 16 bytes |
| **Data Storage** | 4-byte header (data length) + payload |

### Encryption Flow

```
User Password → PBKDF2 (100k iterations) → AES-256 Key
       ↓
Secret Data → AES-256-GCM → Encrypted Payload
       ↓
[IV (12B)] + [Salt (16B)] + [Encrypted Data] → Embed into LSB
```

---

## ⚠️ Limitations

| Limitation | Details |
|------------|---------|
| **Capacity** | Depends on image size — ~0.375 bytes per pixel |
| **Image Format** | Output is always PNG (lossless) |
| **File Size** | Chrome can handle up to ~2GB, but recommended < 50MB |
| **Steganalysis** | LSB is detectable by advanced steganalysis tools |
| **Cover Image** | JPG compression breaks data, always use PNG for extraction |

---

## 🧪 Testing

Tested on:
- ✅ Google Chrome 120+
- ✅ Mozilla Firefox 119+
- ✅ Microsoft Edge 120+
- ✅ Safari 17+ (with `-webkit-` prefixes)

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

**MIT License** — See [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgements

- [Web Crypto API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Crypto_API)
- [Canvas API](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API)
- [Google Fonts — Inter & JetBrains Mono](https://fonts.google.com/)

---

## 📞 Contact

**Your Name** — [your.email@example.com](mailto:your.email@example.com)  
**GitHub:** [@yourusername](https://github.com/yourusername)  
**LinkedIn:** [Your Profile](https://linkedin.com/in/yourprofile)

---

## ⭐ Star This Repo

If you find this project useful, please give it a star on GitHub! ⭐

---

## 🔗 Related Projects

- [File Encryption Suite](https://github.com/yourusername/file-encryption-tool) — Fake data wrapper + AES encryption
- [Ghost Vault](https://github.com/yourusername/ghost-vault) — Plausible deniability password manager

---

**Built with AHTESHAM AHMED  and Vanilla JS**