# H4-DK-01 — Karar Tablosu ve Kanıt Kartı

## Amaç
Yedi iptal kararının her birinde bağımsız başlangıç verisi, beklenen servis sonucu, veri değişimi ve ayrı kanıt yolunun planlanması. Ürün yetkileri değişmez.

## Yedi Karar Satırı (`DK-K01–DK-K07` / `D01–D07`)
*Aksi belirtilmedikçe doktor: Deniz Arı, tarih: `2030-11-12`, başlangıç: 7 örnek kayıt ve `nextId = 8`.*

| H4 Kimlik | H6 Eşleşmesi | Rol / Kullanıcı | Kayıt / Sahip / Durum | Beklenen Sonuç | Karar | Veri Değişimi | Çalıştırma Sonucu |
| --- | --- | --- | --- | --- | --- | --- | --- |
| DK-K01 | D01 | Hasta / Ece | `R999` (kayıt yok) | `NOT_FOUND` | Ret | Yok (0 yazma) | Çalıştırılmadı (H6) |
| DK-K02 | D02 | Resepsiyon | `R001` / Ece / `Bekliyor` | `ROLE` | Ret | Yok (`09:00` Dolu kalır) | Çalıştırılmadı (H6) |
| DK-K03 | D03 | Doktor / Deniz | `R001` / Ece / `Bekliyor` | `ROLE` | Ret | Yok (`R001` Bekliyor kalır) | Çalıştırılmadı (H6) |
| DK-K04 | D04 | Hasta / Kaan Demir | `R001` / Ece / `Bekliyor` | `OWNER` | Ret | Yok (Kaan listesinde görünmez) | Çalıştırılmadı (H6) |
| DK-K05 | D05 | Hasta / Ece | `R003` / Ece / `Tamamlandı` | `STATUS` | Ret | Yok (`11:00` Kapalı kalır) | Çalıştırılmadı (H6) |
| DK-K06 | D06 | Hasta / Kaan Demir | `R004` / Kaan / `İptal edildi` | `STATUS` | Ret | Yok (`13:00` Uygun kalır) | Çalıştırılmadı (H6) |
| DK-K07 | D07 | Hasta / Ece (açık onay) | `R001` / Ece / `Bekliyor` | `ok: true` | İzin | `R001` -> `İptal edildi`, `09:00` Uygun (1 update / 1 kalıcı yazma) | Çalıştırılmadı (H6) |

## Not
- İlk 6 satır ret, son satır (`DK-K07`) izin verir.
- Önceki haftaların ekran görüntüleri bu yedi kontrolü tek başına kanıtlamaz; H6'da bağımsız test verisiyle yürütülecektir.
- İki ek bağlam testi (`CONTEXT`: yanlış doktor `selin` ve yanlış tarih `2030-11-13`) H6 test planında ayrıca yer alacaktır.
