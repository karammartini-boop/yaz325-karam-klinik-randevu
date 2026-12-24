# 02 — Mimari Karar (H4)

> **Durum:** Önerilen mimari. Bu hafta `index.html` değiştirilmez; ayrıştırma 5. haftada yapılacaktır.
> **Çizim:** `../diagrams/01-bilesen.drawio` ve `../diagrams/01-bilesen.png`

## 1. İki Seçeneğin Karşılaştırması

| Ölçüt | A / Tek betik (Mevcut) | B / Ayrı modüller (Önerilen) |
| --- | --- | --- |
| Sorumluluk | Ekran sorar, aynı işlev veriyi yazar. | Ekran sorar, kural karar verir, depo yazar. |
| Değişiklik | Saklama değişirse ekran etkilenir. | Depo sözleşmesi sabitse kural korunur. |
| Test | Ekran ve veri birlikte kurulur. | Sahte depoyla kural tek başına sınanır. |
| Maliyet | Az dosya ve hızlı ilk deneme. | Yükleme sırası ve kopya yönetimi gerekir. |
| Projeye uyum | Küçük gösterim için yeterli olabilir. | Yedi karar satırı ve hata denemeleri kolaylaşır. |

## 2. Karar: B / Ayrı Modüller (`Arayüz -> İş kuralları -> Randevu deposu`)
Seçilen mimari üç katmandan oluşur:
1. **Arayüz (`ui.js`):** Kullanıcı onayı, bildirimler, odak yönetimi ve B1/B2/B3 görünümleri.
2. **İş kuralları (`rules.js`):** Rol, sahiplik, doktor, tarih, durum ve `BR-01` denetimleri.
3. **Randevu deposu (`repository.js`):** Veri okuma, biçim doğrulama, bağımsız kopya verme ve yazma.

**Katı kural:** Arayüz doğrudan Randevu deposuna erişmez; tüm istekler İş kuralları üzerinden geçer.

## 3. Örnek Kaydın Üç Bileşendeki Akışı
- **Oluşturma:** Resepsiyon, Kaan Demir adına Deniz Arı / 12 Kasım 2030 / `14:00` kaydını açar.
- **Yetkisiz iptal:** Resepsiyon rolü iptal isteği gönderirse İş kuralları güncel kaydı okur ve `ROLE` gerekçesiyle reddeder; depoda yazma olmaz.
- **Yetkili iptal:** Hasta Kaan Demir kendi `Bekliyor` kaydını onaylarsa Arayüz isteği İş kurallarına iletir; İş kuralları güncel kaydı depodan okur, durumu günceller ve `BR-01` ile saatin uygunluğunu yeniden hesaplar.

## 4. Repository Kalıbının Gerekçesi ve Maliyeti
- **Gerekçe:** Okuma ve yazma tek yerde toplanır. Tarayıcıda `localStorage`, otomatik testlerde ise geçici bellek (sahte depo) kullanılabilir. İş kuralları HTML düğmelerine bağımlı olmaz.
- **Maliyeti:** Daha fazla dosya, betik yükleme sırasının korunması (`demo-data -> repository -> rules -> ui`), kopya izolasyonu ve yazma/kota hatalarının ayrı yönetilmesi gerekir.
