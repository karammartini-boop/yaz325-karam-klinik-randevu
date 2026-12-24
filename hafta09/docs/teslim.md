# H9 Teslim Belgesi (YAZ325)

- **Ogrenci:** Karam Martini (24118903)
- **Depo:** https://github.com/karammartini-boop/yaz325-karam-klinik-randevu
- **Surum Adayi:** `0.3.0-rc.1` (`hafta08/config/surum-adayi.json`)
- **Kaynak (Uygulama) Commit SHA:** `1362ad6` (PR #9)
- **Guncel main Commit SHA:** `8dd9dcb` (PR #10 sonrasi: 15/15 tarayici + 8/8 H8)
- **Aday ZIP SHA-256 (`karam-a.zip`):** `26ec5dd3436ce31bacb6063e6215367acb95039f4acb21ebf8118040291416e4`
- **Node Testleri (`npm test`):** `32/32` gecti
- **Tarayici Testleri (`tests/browser_smoke.py`):** `15/15` senaryo gecti (Playwright/Chromium)
- **CI:** `.github/workflows/ci.yml` aktif ve yesil
- **H8 Paket Dogrulama:** `scripts/build_candidate.py` (`IDENTICAL: True`) ve `scripts/check_candidate.py` (`8/8` kontrol gecti: `H8-P01 ACCEPT`, `H8-P02..H8-P08 REJECT`)

## Durum Ozeti (H1-H9)
| Asama | Durum | Not |
| --- | --- | --- |
| H1-H4 | Mevcut | `docs/`, `diagrams/`, `issues/`, `hafta-03/`, `hafta04/` |
| H5-H7 | Dogrulandi | Moduler yapi, `32/32` Node testi, Playwright smoke (`15/15`) |
| H8 | Dogrulandi | Ozdes ZIP (`IDENTICAL: True`), bozuk paket reddi, ayiklanan paketten test |
| H9 (`karam-panel`) | Tamamlandi | `karam-cakisma.diff`, `v0.9.0`/`v0.9.1`, `hotfix/0.9.1`, bundle SHA-256: `f806b2310ad2ef196ebf5a5d1327f904b880f157b67887ae132faff770a77262` (kanit: `hafta09/kanitlar/karam-h9-verify.txt`) |
| NFR-01/02/03 & Dis Inceleme | Olculmedi / Bekliyor | Gercek olcum ve bagimsiz inceleme bekleniyor |
