# 🧾 InvoiceFlow — AI-Powered Invoice Builder

![InvoiceFlow](https://img.shields.io/badge/InvoiceFlow-AI%20v2-a78bfa?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-c9a84c?style=for-the-badge)
![Expo](https://img.shields.io/badge/Expo-SDK%2054-4e6ef2?style=for-the-badge)

> **Create beautiful, professional invoices in seconds — powered by AI.**  
> Built for Indonesian freelancers, agencies, and global professionals.

### 🌐 Live Demo (Web)

| Page | URL |
|------|-----|
| **Landing Page** | [https://stately-sherbet-79d8f6.netlify.app/web/](https://stately-sherbet-79d8f6.netlify.app/web/index.html) |

---

## 📁 Project Structure

```
Invoice_app/
├── app.html              # Original single-file reference
├── README.md             # This file
├── index.html            # Root redirect → web landing page
│
├── app/                  # 📱 Mobile App (React Native / Expo)
│   ├── App.js            # Main entry with tab navigation
│   ├── app.json          # Expo configuration
│   ├── package.json      # Dependencies
│   ├── theme.js          # Dark theme tokens
│   ├── screens/
│   │   ├── EditorScreen.js       # Invoice form editor
│   │   ├── AIAssistantScreen.js  # AI tax/price/notes tools
│   │   ├── PreviewScreen.js      # Invoice preview + PDF/email
│   │   └── InvoiceListScreen.js  # Saved invoices list
│   └── utils/
│       ├── taxData.js    # Tax DB (20+ countries)
│       ├── currency.js   # Currency formatting
│       └── storage.js    # AsyncStorage wrapper
│
└── web/                  # 🌐 Marketing Landing Page
    ├── index.html        # Landing page
    ├── style.css         # Styles
    └── script.js         # Interactions
```

---

## 📱 Mobile App — Getting Started

### Prerequisites
- **Node.js** 18+ installed
- **Expo Go** app on your phone ([Android](https://play.google.com/store/apps/details?id=host.exp.exponent) / [iOS](https://apps.apple.com/app/expo-go/id982107779))

### Run on your phone

```bash
# 1. Navigate to the app folder
cd app

# 2. Install dependencies (if not done)
npm install

# 3. Start Expo dev server
npx expo start

# 4. Scan the QR code with Expo Go on your phone!
```

> 💡 **Tip**: If on the same WiFi, use `npx expo start --lan`. If different network, use `npx expo start --tunnel`.

### Features (Mobile)

| Feature | Description |
|---------|-------------|
| ✏️ **Invoice Editor** | Full form with business/client details, line items, auto-tax |
| ⚡ **AI Assistant** | Tax advisor, price suggester, notes generator |
| 👁 **Preview** | Beautiful invoice preview with PDF export |
| 📋 **Invoice History** | List all saved invoices, tap to edit, long-press to delete |
| 📄 **PDF Export** | Generate & share professional PDFs via expo-print |
| ✉️ **Email** | Send invoices directly from the app |
| 📷 **Logo Upload** | Pick from camera roll via expo-image-picker |
| 🛡 **Auto Tax** | 20+ countries with automatic tax rate detection |
| 💰 **Multi-Currency** | IDR, USD, EUR, GBP, SGD, AUD, JPY, MYR |

---

## 🌐 Web Landing Page

The marketing website is deployed on Netlify. To run locally:

```bash
# Just open in your browser
open web/index.html
```

---

## 🌍 Supported Tax Rules

| Country | Tax | Rate |
|---------|-----|------|
| 🇮🇩 Indonesia | PPN | 11% |
| 🇸🇬 Singapore | GST | 9% |
| 🇦🇺 Australia | GST | 10% |
| 🇬🇧 UK | VAT | 20% |
| 🇺🇸 US | Sales Tax | By state |
| 🇩🇪 Germany | MwSt | 19% |
| 🇯🇵 Japan | CT | 10% |
| + 13 more... | | |

---

## 💻 Tech Stack

### Mobile App
- **React Native** 0.81 + **Expo SDK 54**
- **React Navigation** — Bottom tab navigation
- **AsyncStorage** — Local data persistence
- **expo-print** — PDF generation
- **expo-sharing** — Share PDFs
- **expo-mail-composer** — Email integration
- **expo-image-picker** — Logo upload

### Web Landing Page
- **HTML5 / CSS3 / Vanilla JS**
- Deployed on **Netlify**

---

## 📝 License

MIT License — Free to use, modify, and distribute.

---

<p align="center">
  <strong>Built with ❤️ for Indonesian creators and global professionals.</strong><br>
  <sub>InvoiceFlow AI v2 — 2024</sub>
</p>
