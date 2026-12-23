# 03 — Güncel İş Planı (P1) ve Riskler (H4)

- **Sabit ilk plan (P0):** `../planlar/01-ilk-is-plani.md` (**22 blok = 11 saat**; değiştirilmedi)
- **Değişiklik kaynağı:** `../kartlar/01-karar-tablosu-ve-kanit.md` (`H4-DK-01`)
- **Eklenen süre:**
  - `C` işine **+2 blok** (yedi karar satırını kurallara bağlama + ayrı başlangıç verisi hazırlama)
  - `F` işine **+1 blok** (her karar satırı için ayrı kanıt yolu kaydetme)
  - `G` ve `H` süreleri korundu.

## 1. Güncel Plan (P1)
- **Birim:** 1 blok = 30 dakika (`t = 0` başlangıç)
- **Kritik yol:** `A - D - B - C - E - F - G - H - I` (her işte bolluk = **0**)

| İş | Çıktı | Yapan | Öncül | Blok | Erken | Geç | Bolluk |
| --- | --- | --- | --- | --- | --- | --- | --- |
| A | Sözleşme ve örnek | Karam | – | 2 | 0–2 | 0–2 | 0 |
| D | Ekran ve onay | Karam | A | 3 | 2–5 | 2–5 | 0 |
| B | Kayıt deposu | Karam | D | 4 | 5–9 | 5–9 | 0 |
| C | İptal kuralları | Karam | B | **5** | 9–14 | 9–14 | 0 |
| E | Bütünleştirme | Karam | B, C, D | 2 | 14–16 | 14–16 | 0 |
| F | Test ve kanıt | Karam | E | **4** | 16–20 | 16–20 | 0 |
| G | Dış inceleme | Dış kişi | F | 2 | 20–22 | 20–22 | 0 |
| H | Düzeltme ve tekrar | Karam | G | 2 | 22–24 | 22–24 | 0 |
| I | Teslim kaydı | Karam | H | 1 | 24–25 | 24–25 | 0 |

## 2. P0 -> P1 Karşılaştırması ve Karar
- **Kendi emeği (Karam):** 20 -> **23 blok** (10 -> **11,5 kişi-saat**)
- **Dış inceleme (`G`):** 2 blok (**1 kişi-saat**, bekleme süresi hariç)
- **Toplam:** 22 -> **25 blok** (**12,5 saat**; artış: **+3 blok / +1,5 saat**)
- **Gerekçe:** Aynı bitiş tarihine yetişmek için ayrı kanıtları atlamak kalite riskini artırır. Bunun yerine yeni bitiş zamanı plana işlenir ve dış inceleyenin geri dönüş bekleme süresi takvimde ayrıca izlenir.

## 3. Riskler

| Risk | Erken İşaret | Önlem ve Deneme |
| --- | --- | --- |
| Eski kopya | H3 açıklaması (`#cancel-help`) görünmüyor. | Ana dal ile `index.html` farkını (`git diff main -- index.html`) ve T01'i doğrula. |
| Yanlış kapsam | Ekran doğrudan veriyi yazıyor. | Mimari çizimi izle: `Arayüz -> İş kuralları -> Randevu deposu` olmalı. |
| Kişi çakışması | İki iş aynı blokta aynı kişiye atanmış. | Tek geliştirici kısıtında `D -> B -> C` sırasını koru. |
| Eksik karar | Farklı retlerde aynı görüntü veya çıktı kullanılıyor. | Her karar satırının girişini ve güncelleme/yazma sayacını ayrı kaydet. |
