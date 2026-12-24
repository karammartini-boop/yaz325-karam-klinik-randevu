# H8 Kalite Ozeti ve Teknik Degerlendirme

- **Guncel main Commit SHA:** `8dd9dcb` (PR #10 sonrasi: 15/15 tarayici + 8/8 H8)
- **Kaynak (Uygulama) Commit SHA:** `1362ad6` (PR #9)
- **Moduler yapi:** `src/demo-data.js`, `src/repository.js`, `src/rules.js`, `src/ui.js`
- **Otomasyon:** GitHub Actions CI (`.github/workflows/ci.yml`, Node 24 + Playwright/Chromium)
- **Node Testleri (`npm test`):** `32/32` gecti (`h5-smoke`, `h6-decision`, `h6-regression`)
- **Tarayici Testleri (`tests/browser_smoke.py`):** `15/15` senaryo gecti (`kanitlar/h6-browser/`, `kanitlar/h8-paket/`)
- **Surum Adayi (`0.3.0-rc.1`) ZIP SHA-256:** `26ec5dd3436ce31bacb6063e6215367acb95039f4acb21ebf8118040291416e4`
- **Paket Dogrulama:** `build_candidate.py` (`IDENTICAL: True`) ve `check_candidate.py` (`8/8` kontrol gecti: `H8-P01 ACCEPT`, `H8-P02..H8-P08 REJECT`)
- **NFR-01 / NFR-02 / NFR-03:** `Olculmedi` (dis katilimci ve manuel olcum bekleniyor)
