# Gerçek test kaydı
Tarih/saat: [22.12.2026 / 17:48] | Test eden: [Karam Martini] | Tarayıcı/sürüm: [Google Chrome] | İşletim sistemi: [Windows 11]
Dosya yolu ve sürüm/commit: [index.html | main / 4337024 (kanıt: e2aa629)]
Önceki kayıtları koruyun. Kendi kaydınızın kimliğini yazın; öğretmenin R013 numarasını üretmeye çalışmayın.

| Test | Önkoşul ve işlem | Beklenen | Gözlenen | Durum | Kanıt |
|---|---|---|---|---|---|
| T01 | Hasta rolü, ana açıklamayı oku. | Kendi Bekliyor kaydı, Tamamlandı sınırı, kaydın kalması ve koşullu saat açılması görünür. | Hasta rolünde "Randevu iptali hakkında" kutusu ve tüm koşullar net şekilde göründü. | Geçti | hafta-03/kanitlar/H3-iptal-sonra.png |
| T02 | Kendi Bekliyor kaydını not et; İptal et, pencerede İptal/Cancel ile vazgeç. | Kimlik/tarih/saat açıklanır; kayıt Bekliyor, saat Dolu ve toplam korunur. | [Henüz ayrıca test edilmedi] | Çalıştırılmadı | [] |
| T03 | T02'deki kayıtta İptal et; Tamam/OK ile onayla. | Kayıt İptal edildi olarak kalır; başka iptal edilmemiş kayıt yoksa saat Uygun; toplam değişmez. | R001 iptal edildi. Kayıt listede "İptal edildi" olarak kaldı, 09:00 saati tekrar "Uygun" oldu. | Geçti | hafta-03/kanitlar/H3-iptal-sonra.png |
| T04 | Kendi Tamamlandı kaydını ve saatini incele; başlangıçta Ece R003 / 11:00 örneği vardır. | Hasta için iptal düğmesi yok; saat Kapalı. | Ece R003 (11:00) "Tamamlandı" olarak göründü, iptal düğmesi yok ve 11:00 saati "Kapalı". | Geçti | hafta-03/kanitlar/H3-iptal-sonra.png |
| T05 | Önce Ece adına Bekliyor kayıt belirle; Kaan görünümüne geç. | Ece'nin kaydı Kaan listesinde yok; o saat Dolu; Kaan'ın kayıtları görünür. | [Henüz ayrıca test edilmedi] | Çalıştırılmadı | [] |
| T06 | Uygun saatte oluştur, pencerede iptalden vazgeç, sonra iptali onayla; her aşamada toplamları oku. | Yeni kayıtla toplam +1; vazgeçmede durum/sayı korunur; iptal sonrası toplam sabit, Bekliyor -1, İptal +1. | [Henüz ayrıca test edilmedi] | Çalıştırılmadı | [] |

## T06 sayım tablosu
Aynı doktor ve tarih; sayımları Resepsiyon rolünde okuyun. Her işlem için Hasta rolüne dönüp aynı seçimleri kurun.

| Aşama | Bekliyor | Tamamlandı | İptal edildi | Toplam | Kayıt kimliği / saat |
|---|---|---|---|---|---|
| Önce | [] | [] | [] | [] | [] |
| Oluşturma sonrası | [] | [] | [] | [] | [] |
| Vazgeçme sonrası | [] | [] | [] | [] | [] |
| Onaylı iptal sonrası | [] | [] | [] | [] | [] |