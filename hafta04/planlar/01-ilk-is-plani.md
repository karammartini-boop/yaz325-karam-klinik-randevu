# 01 — İlk İş Planı / P0 (Sabit Kopya)

> Bu dosya **P0** sabit kopyasıdır. P1 güncellemesi ayrı belgede (`../docs/03-is-plani-ve-riskler.md`) tutulur; bu dosya değiştirilmez.

- **Birim:** 1 blok = 30 dakika (`t = 0` başlangıç)
- **Çalışan varsayımı:** Tek geliştirici (`Karam`), `G` adımında dış inceleyen (1 saat)
- **Kaynak kısıtı:** `A` sonrası `B`, `C`, `D` teknik olarak paralel olabilir; tek kişi kısıtı nedeniyle `D -> B -> C` sırası uygulanır.
- **Kritik yol:** `A - D - B - C - E - F - G - H - I` (her işte bolluk = **0**)

| İş | Çıktı | Yapan | Öncül | Blok | Erken | Geç | Bolluk |
| --- | --- | --- | --- | --- | --- | --- | --- |
| A | Sözleşme ve örnek | Karam | – | 2 | 0–2 | 0–2 | 0 |
| D | Ekran ve onay | Karam | A | 3 | 2–5 | 2–5 | 0 |
| B | Kayıt deposu | Karam | D | 4 | 5–9 | 5–9 | 0 |
| C | İptal kuralları | Karam | B | 3 | 9–12 | 9–12 | 0 |
| E | Bütünleştirme | Karam | B, C, D | 2 | 12–14 | 12–14 | 0 |
| F | Test ve kanıt | Karam | E | 3 | 14–17 | 14–17 | 0 |
| G | Dış inceleme | Dış kişi | F | 2 | 17–19 | 17–19 | 0 |
| H | Düzeltme ve tekrar | Karam | G | 2 | 19–21 | 19–21 | 0 |
| I | Teslim kaydı | Karam | H | 1 | 21–22 | 21–22 | 0 |

## P0 Özet
- **Kendi emeği (Karam):** 20 blok = **10 kişi-saat**
- **Dış inceleme (`G`):** 2 blok = **1 kişi-saat** (bekleme süresi hariç)
- **Toplam:** **22 blok = 11 saat**
