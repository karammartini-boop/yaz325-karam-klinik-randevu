# 01 — Yaşam Döngüsü Seçimi (H4)

## 1. Üç Yaklaşımın Karşılaştırması

| Ölçüt | Şelale | Artırımlı | Çevik |
| --- | --- | --- | --- |
| Gereksinim | Belge ve etki hesabı değişirse yeniden ele alınır. | İstek sonraki çalışan parçaya konabilir. | İş listesi ve kapasiteye göre sıra değişebilir. |
| Geri bildirim | Aşama sonunda planlı kabul yapılabilir. | Her çalışan parça gösterilebilir. | Kısa döngüde kullanım ve karar birlikte ele alınır. |
| İlk kullanım | Tam ürün son aşamaya kalabilir. | İptal açıklaması önce kullanıma sunulabilir. | Kısa döngü sonunda gösterim hedeflenir. |
| Erken risk | Belge ve tasarım önce incelenir. | İlk parça üzerinde küçük deneme yapılır. | Gözlemle en belirsiz işe öncelik verilebilir. |
| Bireysel yük | Belge takibi belirgin; geç değişiklik pahalı olabilir. | Her eklemede eski davranışlar tekrar sınanır. | Günlük plan ve dış inceleme zamanı ayrılır. |

## 2. Seçimi Destekleyen İki Kanıt

### Kanıt 1 — Puan Değişimi ve Kapsam Koruması (H3)
3. haftada ilk plan `H3-01` (2) + `H3-02` (3) + `H3-03` (3) = **8 puan** idi. `H3-01` kapsamına `Tamamlandı` sınırı eklenince bu kart 2 puandan 3 puana çıktı ve toplam **9 puan** oldu. 8 puanlık kapasiteyi aşmamak için `H3-03` (saat seçimi yardımı) 7. haftaya ertelendi ve iptal açıklığı hedefi **6 puan** (3 + 3) ile korundu (2 puanlık pay hata ve inceleme için ayrıldı). İlgili kayıtlar: `../../hafta-03/docs/` (05 ve 06 numaralı plan/değişiklik belgeleri).

### Kanıt 2 — Rol ve Yetki Senaryosu (T06)
T06 senaryosunda randevuyu açan rol (`Resepsiyon`, Kaan Demir adına `14:00`) ile iptali gerçekleştiren rol (`Hasta`, Kaan Demir) birbirinden ayrılmıştır. Bu küçük yetki denemesini bütün modüller tamamlanmadan çalıştırmak, yanlış rol düğmesini veya hatalı yetki davranışını en erken aşamada yakalamayı sağlar.

## 3. Karar ve Gerekçe
Bu proje için **Artırımlı (kısa döngülü) yaklaşım** seçilmiştir.
- **İki yarar:**
  1. Her hafta küçük ve çalışan bir parça (ör. H3 iptal açıklaması) erken gösterilip doğrulanabilir.
  2. Gereksinim veya kapsam değiştiğinde tüm ürünü baştan yazmak yerine düşük öncelikli kart (`H3-03`) sonraki haftaya ertelenebilir.
- **Bir maliyet:** Her yeni eklemeden sonra eski davranışların (regresyon) yeniden sınanması ve belge/kanıtların güncel tutulması gerekir.
- **Ne zaman Şelale seçilirdi?** Tüm kapsam, rol kuralları ve kabul ölçütleri en baştan kesinleşmiş olsaydı ve değişim olasılığı çok düşük olsaydı Şelale yaklaşımı tercih edilebilirdi.
