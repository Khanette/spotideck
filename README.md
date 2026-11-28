# SPOTIDECK

> A frameless, genre-adaptive desktop Spotify gadget for Windows with **35 handcrafted live Canvas animations**, a slide-out **Spotify Wrapped** panel, **hover-only ambient animation mode**, smart track recommendations, percentage resolution scaling (`40%–100%`), and live **EN / TR** language switching.

[English Guide](#english-guide) · [Türkçe Kurulum ve Kullanım Rehberi](#türkçe-rehber)

---

## English Guide

### Key Features
- **Automatic Genre-Adaptive Themes & 35 Live Animated Scenes (Silent Background Mode):**
  SPOTIDECK automatically detects the genre of the song you're listening to and reshapes its color palette, typography, hardware style, and animated background scene — rotating through **5 distinct variants per genre** so visuals never feel repetitive:
  - **Synthwave:** 5 Synthwave supercar scenes (OutRun sunset highway, Miami DeLorean cruise, Cyberpunk rainy drift, hyper-tunnel turbo, twin-moon ridge)
  - **Electronic / EDM:** 5 Daft Punk-style helmeted dancing robot scenes (Alive pyramid lasers, disco floor & mirrorball, neon DJ booth, synchronized trio, zero-G space disco)
  - **Lo-Fi / Chill:** 5 spaceship scenes (nebula cruiser, asteroid starfighter, hyperdrive jump, ringed planet fleet, orbital docking runway)
  - **Hip-Hop / R&B:** 5 live drummer scenes (gold studio spotlight, sunset rooftop solo, underground neon club, rainy alley, arena drum riser)
  - **Rock / Metal:** 5 live guitarist scenes (pyro stadium shredder, stormy cliff lightning, Marshall amp wall, blood-moon rooftop, laser arena)
  - **Jazz:** 5 live pianist scenes (midnight grand piano lounge, rainy café window, moonlit rooftop, candlelit vintage salon, starry bay terrace)
  - **Pop / Indie:** 5 coastal/summer dancing scenes (Miami sunset beach, neon midnight pool, moonlit yacht deck, vaporwave beach club, tropical bonfire cove)
- **Slide-Out Left Panel (`WRAPPED // OVERVIEW`):**
  View your **Top Tracks**, **Top Artists**, **Recently Played**, `#1 Artist` / `#1 Track` spotlight cards, and listening vibe distribution across **4 Weeks**, **6 Months**, and **All Time** — click any track or artist to play immediately.
- **Hover-Only Ambient Mode:**
  Toggle the **Eye** button next to minimize to hide the entire UI when your cursor leaves the deck, turning SPOTIDECK into a pure living desktop animation frame. Move your mouse back over it and the controls glide smoothly back in.
- **Next Wave Smart Recommendations:**
  2026 Spotify Web API compliant hybrid recommendation engine (keyless Deezer Artist Radio similarity graph + Spotify Search URI resolution) with one-click play and `+` queue support.
- **Crisp Resolution Scaling (`40%–100%`) & Opacity:**
  Resize cleanly from a compact corner gadget (`40%`) up to a large HD showcase (`100%`) using Chromium vector scaling, plus smooth window opacity control.
- **Zero-CMD Native Windows Launch & System Tray:**
  Generate a custom-icon `SPOTIDECK.lnk` shortcut that launches directly without opening a terminal window, and minimizes cleanly to the Windows System Tray with playback shortcuts.
- **Bilingual (`EN` / `TR`):**
  English by default; switch between English and Turkish live in Settings without restarting.

---

### Prerequisites
- **Windows 10 / 11**
- **Node.js 18+** (tested on Node.js 22)
- **Spotify Premium Account** (required by Spotify Web API for playback controls & Development Mode apps)

---

### Step-by-Step Installation & Usage

#### Option 1: Download Prebuilt Windows `.exe` (Easiest — No Node.js Required)
1. Go to the [GitHub Releases](https://github.com/Khanette/spotideck/releases) page.
2. Download either:
   - **`SPOTIDECK-2.0.0-Portable.exe`** — Zero install, double-click and run immediately.
   - **`SPOTIDECK-Setup-2.0.0.exe`** — Standard Windows installer with Desktop & Start Menu shortcuts.
3. Launch **SPOTIDECK** and skip straight to **[Step 3: Create Your Spotify Developer App](#step-3-create-your-spotify-developer-app-required-once)**.

#### Option 2: Run from Source (Developers)

#### Step 1: Clone & Install Dependencies
```bash
git clone https://github.com/Khanette/spotideck.git
cd spotideck
npm install
```

#### Step 2: Launch the App (Two Ways)
- **Option A — Create a Zero-CMD Direct Windows Shortcut (Recommended):**
  ```bash
  npm run shortcut
  ```
  This generates `assets/spotideck.ico` and `SPOTIDECK.lnk` in the project folder. Double-click **`SPOTIDECK.lnk`** to launch directly without a console window. You can copy it to your Desktop or pin it to your Taskbar.
- **Option B — Launch from Terminal:**
  ```bash
  npm start
  ```

> **Tip:** Before connecting Spotify, SPOTIDECK starts in **Demo Mode** with a 14-track multi-genre demo catalog so you can preview all themes, animations, Hover Mode, and the Wrapped panel right away.

---

#### Step 3: Create Your Spotify Developer App (Required Once)
SPOTIDECK uses Spotify's secure **OAuth 2.0 Authorization Code Flow with PKCE** — **no Client Secret is needed**.

1. Go to the [Spotify Developer Dashboard](https://developer.spotify.com/dashboard) and sign in with your **Spotify Premium** account.
2. Click **Create app**.
3. Fill in any **App name** (e.g. `SPOTIDECK`) and **App description**.
4. In the **Redirect URIs** field, enter the exact loopback address below and click **Add**:
   ```text
   http://127.0.0.1:8888/callback
   ```
   > **Important:** Spotify no longer allows `http://localhost:...`. You must use `127.0.0.1` exactly as shown.
5. Check **Web API** under APIs used, accept the terms, and click **Save**.
6. Open your app's **Settings** page and copy your **Client ID**.

---

#### Step 4: Connect SPOTIDECK to Spotify
1. Click the **Settings (gear)** icon in SPOTIDECK's top bar.
2. Open the **SPOTIFY API** tab.
3. Paste your **Client ID** into the `SPOTIFY CLIENT ID` box.
4. Click **CONNECT SPOTIFY**.
5. Your browser will open Spotify's official authorization screen — click **Agree**.
6. Once you see **"Spotify Connected!"**, close the browser tab and return to SPOTIDECK.

---

#### Step 5: Explore Controls & Features
| Icon / Control | Action |
| :--- | :--- |
| **Bars (Top-Left)** | Toggle the slide-out **Wrapped** stats panel (`4 Weeks` / `6 Months` / `All Time`) |
| **✦ (Sparkle)** | Instantly switch to another visual animation variant for the current track's vibe |
| **Compact (`=`)** | Switch between Full Deck and Compact Mini Strip |
| **Pin** | Toggle Always on Top |
| **Gear** | Open Spotify API setup, **EN/TR Language**, **Size (`40%–100%`)**, **Opacity**, and **Spotify Connect Devices** |
| **Eye** | Toggle **Hover Mode** (shows only the live animation when your cursor is away) |
| **`—` / `×`** | Minimize to Windows System Tray / Quit SPOTIDECK |
| **Device Chip** | Click the active device pill (e.g. `DESKTOP-PC`) to switch Spotify Connect devices |

---

### Troubleshooting
- **Track doesn't change when clicking Play / Recommendations:**
  Make sure Spotify is open on your PC. If your phone was the last active device and went to sleep, SPOTIDECK will automatically attempt to switch playback to your online computer (`Computer` device), or you can click the device chip and pick your PC manually.
- **Wrapped panel asks for permission:**
  Click **ENABLE WRAPPED ACCESS** inside the left panel to approve the `user-top-read` and `user-read-recently-played` scopes in one click.
- **Port 8888 already in use during login:**
  Close any other local app using port `8888` while signing in; SPOTIDECK only opens `127.0.0.1:8888` briefly during the OAuth handshake and closes it immediately afterward.

---

## Türkçe Rehber

### Adım Adım Kurulum ve Kullanım

#### Kolay Yöntem: Hazır Windows `.exe` İndir (Node.js Gerekmez)
1. [GitHub Releases](https://github.com/Khanette/spotideck/releases) sayfasına git.
2. İstediğini indir:
   - **`SPOTIDECK-2.0.0-Portable.exe`** — Kurulumsuz; indirip çift tıkladığın anda açılır.
   - **`SPOTIDECK-Setup-2.0.0.exe`** — Klasik Windows kurulum sihirbazı (Masaüstü ve Başlat Menüsü kısayolu oluşturur).
3. SPOTIDECK'i açtıktan sonra doğrudan **3. Adım: Spotify Developer Uygulaması Oluştur** kısmına geç.

#### Geliştirici Yöntemi: Kaynak Koddan Çalıştır

#### 1. Projeyi İndir ve Bağımlılıkları Kur
Bilgisayarında **Node.js 18+** kurulu olduğundan emin ol, ardından terminalde çalıştır:
```bash
git clone https://github.com/Khanette/spotideck.git
cd spotideck
npm install
```

#### 2. CMD Penceresi Olmadan Doğrudan Çalıştırma Kısayolu Oluştur
```bash
npm run shortcut
```
Bu komut proje klasöründe özel ikonlu **`SPOTIDECK.lnk`** kısayolunu oluşturur. Çift tıklayarak siyah terminal penceresi açılmadan doğrudan başlatabilir, istersen Masaüstüne kopyalayabilir veya Görev Çubuğuna sabitleyebilirsin. *(Alternatif olarak terminalden `npm start` ile de açabilirsin.)*

#### 3. Spotify Developer Uygulaması Oluştur (Tek Seferlik)
SPOTIDECK güvenli **PKCE** akışı kullandığı için **Client Secret gerekmez**, sadece **Client ID** yeterlidir:
1. [Spotify Developer Dashboard](https://developer.spotify.com/dashboard) adresine **Spotify Premium** hesabınla giriş yap.
2. **Create app** butonuna tıkla; istediğin bir isim ve açıklama gir.
3. **Redirect URIs** alanına şu adresi birebir ekleyip **Add** de:
   ```text
   http://127.0.0.1:8888/callback
   ```
   *(Not: Spotify `localhost` adresini kabul etmez, mutlaka `127.0.0.1` yazılmalıdır.)*
4. **Web API** kutucuğunu işaretleyip **Save** butonuna bas.
5. Oluşturduğun uygulamanın **Settings** sayfasından **Client ID** değerini kopyala.

#### 4. SPOTIDECK'i Spotify'a Bağla ve Türkçe'ye Geç
1. SPOTIDECK üst çubuğundaki **Ayarlar (dişli)** simgesine tıkla.
2. **SETTINGS & DEVICES** sekmesinin en üstünden istersen dili **`TR`** olarak değiştir.
3. **SPOTIFY API** sekmesine geç, kopyaladığın **Client ID** değerini yapıştır ve **SPOTIFY İLE BAĞLAN** butonuna bas.
4. Tarayıcıda açılan Spotify ekranında onay ver — bağlantı tamamlandığında sekmeyi kapatabilirsin.

#### 5. Özellikleri Kullan
- **Sol Üst Grafik İkonu:** Açılır **WRAPPED // ÖZETİN** panelini açar (`4 Hafta`, `6 Ay`, `Tümü` en çok dinlediğin şarkılar, sanatçılar ve geçmiş — hepsi tek tıkla çalar).
- **✦ İkonu:** Çalan şarkının havasına uygun 5 farklı animasyon sahnesi arasında anında geçiş yapar.
- **Göz İkonu (Hover Modu):** Açıkken mouse'u deck'in üzerinden çektiğinde arayüz gizlenir ve sadece canlı animasyon görünür; mouse'u üzerine getirince arayüz geri gelir.
- **Çözünürlük / Boyut (`%40–%100`):** Ayarlar sekmesinden gadget boyutunu `%40`'tan büyük vitrin boyutu `%100`'e kadar netlik kaybetmeden ayarlayabilirsin.
- **Next Wave Önerileri:** Alt panelde çalan şarkıya benzer öneriler çıkar; tıklayınca anında çalar, **`+`** ile sıraya eklenir.

---

## License
MIT © [Khanette](https://github.com/Khanette)
