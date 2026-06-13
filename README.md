# PDF Manager | PDF Yönetim Sistemi

[![React](https://img.shields.io/badge/React-18.3-blue.svg)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-blue.svg)](https://www.typescriptlang.org/)
[![PWA](https://img.shields.io/badge/PWA-Enabled-purple.svg)](https://web.dev/progressive-web-apps/)
[![TanStack Query](https://img.shields.io/badge/TanStack_Query-5.0-FF4154.svg)](https://tanstack.com/query)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC.svg)](https://tailwindcss.com/)
[![Vite](https://img.shields.io/badge/Vite-6.0-yellow.svg)](https://vitejs.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

> 🇹🇷 Türkçe | 🇬🇧 English | React 18 | TypeScript | PDF.js | PWA

---

## 🇹🇷 Türkçe

### Proje Özeti

**PDF Manager**, profesyonel, web tabanlı bir PDF yönetim sistemidir. React + TypeScript ile geliştirilmiş, **PWA** desteğiyle çevrimdışı çalışabilen, zengin özelliklere sahip bir uygulamadır. Kullanıcıların PDF dosyalarını yüklemesine, düzenlemesine, arama yapmasına ve paylaşmasına olanak tanır.

### Kullanım Senaryoları

- PDF dosyalarının sürükle-bırak ile yüklenmesi
- PDF içinde tam metin arama ve vurgulama
- Not ekleme ve doküman üzerinde açıklama yapma
- Klasörlerle PDF'leri organize etme
- Paylaşım linkleri oluşturma (mock REST)
- PWA sayesinde çevrimdışı erişim ve kurulabilme

### Kullanılan Teknolojiler

| Teknoloji | Sürüm | Amaç |
|-----------|-------|------|
| React | 18.3 | UI kütüphanesi |
| TypeScript | 5.6 | Tip güvenliği |
| Vite | 6.0 | Hızlı geliştirme ve build |
| TanStack Query | 5.0 | Server-state yönetimi ve caching |
| Tailwind CSS | 3.4 | Responsive modern UI |
| PDF.js (pdfjs-dist) | - | PDF render, arama, küçük resim |
| react-dropzone | - | Sürükle-bırak dosya yükleme |
| Vite PWA Plugin + Workbox | - | PWA desteği (offline + kurulabilir) |
| Framer Motion | 11.0 | Akıcı interaksiyonlar ve animasyonlar |
| Lucide React | - | Modern ikon seti |
| Sonner | - | Bildirimler ve toasts |

### Proje Yapısı

    PDFManager/
    │   .gitignore
    │   eslint.config.js
    │   index.html
    │   LICENSE
    │   package-lock.json
    │   package.json
    │   postcss.config.js
    │   README.md
    │   tailwind.config.js
    │   tsconfig.app.json
    │   tsconfig.json
    │   tsconfig.node.json
    │   vite.config.ts
    │
    ├───dist/
    │   ├───assets/
    │   │       index-*.css
    │   │       index-*.js
    │   └─── ... (PWA dosyaları)
    │
    ├───node_modules/
    │
    ├───public/
    │       favicon.svg
    │       icons.svg
    │       manifest.webmanifest
    │       registerSW.js
    │       sw.js
    │
    └───src/
        │   App.css
        │   App.tsx
        │   index.css
        │   main.tsx
        │
        ├───assets/
        │       hero.png
        │       react.svg
        │       vite.svg
        │
        └───components/
                PDFManager.tsx

## Özellikler

| Özellik | Açıklama |
|---------|----------|
| **Sürükle-Bırak Yükleme** | react-dropzone ile kolay dosya yükleme |
| **Küçük Resim Önizleme** | PDF.js ile otomatik thumbnail oluşturma |
| **Satır İçi PDF Görüntüleyici** | Canvas tabanlı PDF render |
| **Tam Metin Arama** | PDF içinde metin çıkarma ve regex arama |
| **Not ve Vurgulama Araçları** | Overlay canvas ile annotation desteği |
| **Klasör Organizasyonu** | usePDFStore ile klasör bazlı düzenleme |
| **Paylaşım Linkleri** | Mock REST API ile paylaşım linki oluşturma |
| **PWA Desteği** | Workbox ile offline çalışma ve kurulabilirlik |
| **Responsive Tasarım** | Tailwind CSS ile mobil/tablet/desktop uyumlu |
| **Animasyonlar** | Framer Motion ile akıcı geçişler |

## Hızlı Başlangıç

### 1. Projeyi Klonla

    git clone https://github.com/omertarikbayir/pdf-manager.git
    cd pdf-manager

### 2. Bağımlılıkları Yükle

    npm install

### 3. Geliştirme Sunucusunu Başlat

    npm run dev

### 4. Production Build

    npm run build

## PDF.js Kullanımı

    // PDF yükleme ve render örneği
    import * as pdfjsLib from 'pdfjs-dist';

    pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.mjs';

    const loadPDF = async (file: File) => {
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      const page = await pdf.getPage(1);
      
      const viewport = page.getViewport({ scale: 1.5 });
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');
      
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      
      await page.render({ canvasContext: context, viewport }).promise;
      return canvas.toDataURL();
    };

## PDF İçi Arama Kullanımı

    // PDF içinde metin arama örneği
    const searchInPDF = async (pdf: pdfjsLib.PDFDocumentProxy, searchTerm: string) => {
      const results = [];
      
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items.map(item => 'str' in item ? item.str : '').join(' ');
        
        if (pageText.toLowerCase().includes(searchTerm.toLowerCase())) {
          results.push({ pageNumber: i, text: pageText });
        }
      }
      
      return results;
    };

## PWA Yapılandırması

    // vite.config.ts içinde PWA yapılandırması
    import { VitePWA } from 'vite-plugin-pwa';

    export default {
      plugins: [
        VitePWA({
          registerType: 'autoUpdate',
          manifest: {
            name: 'PDF Manager',
            short_name: 'PDF Manager',
            theme_color: '#ffffff',
            icons: [...]
          }
        })
      ]
    };

## Gelecek Geliştirmeler

- [ ] Gerçek backend entegrasyonu (Node.js + MongoDB/PostgreSQL)
- [ ] JWT ile güvenli kimlik doğrulama
- [ ] WebSocket ile gerçek zamanlı paylaşım güncellemeleri
- [ ] PDF birleştirme ve bölme özellikleri
- [ ] İmza ekleme desteği
- [ ] OCR ile taranmış PDF'lerde arama
- [ ] Dark mode desteği

---

## 🇬🇧 English

### Project Summary

**PDF Manager** is a professional, web-based PDF management system. Built with React + TypeScript, featuring **PWA support** for offline capability and rich tooling. It allows users to upload, organize, search, annotate, and share PDF documents.

### Use Cases

- Drag & drop PDF upload and management
- Full-text search and highlighting within PDFs
- Note taking and document annotation
- PDF organization with folders
- Shareable link generation (mock REST)
- Offline access and installability via PWA

### Technologies Used

| Technology | Version | Purpose |
|------------|---------|---------|
| React | 18.3 | UI library |
| TypeScript | 5.6 | Type safety |
| Vite | 6.0 | Fast development & build |
| TanStack Query | 5.0 | Server-state management & caching |
| Tailwind CSS | 3.4 | Responsive modern UI |
| PDF.js (pdfjs-dist) | - | PDF rendering, search, thumbnails |
| react-dropzone | - | Drag & drop file upload |
| Vite PWA Plugin + Workbox | - | PWA support (offline + installable) |
| Framer Motion | 11.0 | Smooth interactions & animations |

### Quick Start

    git clone https://github.com/omertarikbayir/pdf-manager.git
    cd pdf-manager

    npm install

    npm run dev

    npm run build

## Features

| Feature | Description |
|---------|-------------|
| **Drag & Drop Upload** | Easy file upload with react-dropzone |
| **Thumbnail Previews** | Automatic thumbnail generation with PDF.js |
| **Inline PDF Viewer** | Canvas-based PDF rendering |
| **Full-Text Search** | Text extraction and regex search within PDFs |
| **Annotation Tools** | Overlay canvas for highlights & notes |
| **Folder Organization** | Folder-based organization with usePDFStore |
| **Share Links** | Share link generation (mock REST API) |
| **PWA Support** | Offline capability & installability with Workbox |
| **Responsive Design** | Mobile/tablet/desktop compatible with Tailwind CSS |
| **Animations** | Smooth transitions with Framer Motion |

---

## 📝 Notlar | Notes

- Bu proje **production-ready** seviyesinde tasarlanmıştır | This project is designed as **production-ready**
- PDF.js worker dosyası `public/` klasöründe bulunmaktadır | PDF.js worker file is located in the `public/` folder
- PWA servis worker'ı Workbox tarafından otomatik oluşturulur | PWA service worker is automatically generated by Workbox
- Paylaşım linkleri şu an için mock API kullanmaktadır | Share links currently use mock API

---

## 📄 Lisans | License

MIT License - detaylar için [LICENSE](LICENSE) dosyasına bakın | See [LICENSE](LICENSE) file for details.

---

**Modern, responsive, production-ready PDF management system with PWA support.**  
**PWA desteğiyle modern, responsive ve production-ready PDF yönetim sistemi.**