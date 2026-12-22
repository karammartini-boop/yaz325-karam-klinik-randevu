# Kabul koşulları ve Bitti Tanımı

## İşe özel kabul koşulları

| Koşul | İş | Verilen durum | İşlem | Beklenen sonuç |
|---|---|---|---|---|
| H3-AC01 | H3-01 | Hasta rolü seçili ve "Randevu iptali hakkında" kutusu ekranda açık. | Kendi Bekliyor kaydı kuralını oku. | Kullanıcının yalnız kendi Bekliyor randevusunu iptal edebileceği açıkça görünür. |
| H3-AC02 | H3-01 | Hasta rolünde R001 (Bekliyor) kaydı mevcut. | R001 iptal edilip onaylanır. | İptal edilen kayıt listede "İptal edildi" olarak kalır; aynı saatte başka aktif kayıt yoksa saat yeniden "Uygun" olur. |
| H3-AC03 | H3-02 | Hasta rolünde kendi Bekliyor kaydında "İptal et" düğmesine basılır. | Onay penceresini (confirm) incele. | Pencerede randevu kimliği, tarih/saat ve iptal sonucu (kaydın kalması / saatin koşullu açılması) açıkça belirtilir. |
| H3-AC04 | H3-02 | Yeni/mevcut Bekliyor kaydı ve onay penceresi açık. | Vazgeç (Cancel) veya Tamam (OK) seçilir. | Vazgeçmede durum ve toplam korunur; onayda toplam sabit kalır, Bekliyor -1 ve İptal edildi +1 olur. |
| H3-AC05 | H3-01 | Hasta rolünde Ece R003 / 11:00 "Tam