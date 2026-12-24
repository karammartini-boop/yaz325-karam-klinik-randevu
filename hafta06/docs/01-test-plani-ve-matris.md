# H6 Test Plani ve Izlenebilirlik Matrisi

| Test | Kapsam | Ilgili Kural |
| --- | --- | --- |
| S01-S08 | H5 smoke testleri (seed, depo, olusturma, BR-01, iptal, tamamlama, ozet, moduler yapi) | FR-01..FR-06, BR-01 |
| T01 | Rol yetki matrisi (patient, reception, doctor, guest) | FR-03..FR-06 |
| T02 | BR-01 farkli doktor/tarih izni ve dolu/kapali saat engeli | BR-01 |
| T03 | validateData sema, mukerrer ID ve BR-01 reddi | Veri butunlugu |
| T04 | Resepsiyon olusturur, iptal/tamamlama yapamaz | Yetki siniri |
| T05 | Doktor yalniz kendi secili tarihindeki Bekliyor kaydini tamamlar | FR-05 |
| T06 | Iptal sinir durumlari ve gecersiz ID | FR-03, H3 |
| T07 | Regresyon: H3 iptal onay metni ve #cancel-help paneli | H3 Regresyon |
| T08 | Tarih ve doktor bazli ozet ve gorunurluk siralamasi | FR-03, FR-06 |
| T09 | 1000 kayit siniri, yazma hatasi ve sifirlama | Dayaniklilik |
| T10 | Is kurallari giris verisini mutasyona ugratmaz | Degismezlik |
