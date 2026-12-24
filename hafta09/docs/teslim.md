# H9 Teslim Belgesi (YAZ325)

- **Ogrenci:** Karam Martini (24118903)
- **Depo:** https://github.com/karammartini-boop/yaz325-karam-klinik-randevu
- **Surum Adayi:** `0.3.0-rc.1` (`hafta08/config/surum-adayi.json`)
- **Kaynak (Uygulama) Commit SHA:** `1362ad6` (PR #9)
- **CI / Otomasyon PR:** PR #10 (`feat/h6-h8-polish` -> `main`)
- **Node Testleri (`npm test`):** `32/32` gecti (`h5-smoke`, `h6-decision`, `h6-regression`)
- **Tarayici Testleri (`tests/browser_smoke.py`):** Playwright/Chromium ile `8/8` senaryo gecti (`T01`, `T02`, `T03`, `B07`, `T06`, `H7-B01`, `H7-B03`, `B09`); kanitlar: `kanitlar/h6-browser/` ve `kanitlar/h8-paket/`
- **CI:** `.github/workflows/ci.yml` aktif ve yesil (Node 24 + Playwright/Chromium)
- **H8 Paket Dogrulama:** `scripts/build_candidate.py` (2 ozdes ZIP, `IDENTICAL: True`) ve `scripts/check_candidate.py` (`H8-P01 ACCEPT`, `H8-P04 REJECT`, `H8-P06 REJECT`)
- **NFR-01 / Dis Inceleme Durumu:** `Olculmedi` / `Bekliyor`
