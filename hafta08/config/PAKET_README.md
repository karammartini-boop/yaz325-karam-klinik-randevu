# Klinik Randevu — Surum Adayi (0.3.0-rc.1)

Bu paket YAZ325 Klinik Randevu uygulamasinin calisan moduler surumunu icerir.

## Ilk Deneme
1. Arsivi bos bir klasore ayiklayin.
2. `index.html` dosyasini tarayicida acin.
3. Rol: **Resepsiyon**, Hasta: **Kaan Demir**, Doktor: **Deniz Ari**, Tarih: **12 Kasim 2030**.
4. **14:00** saatini secip onaylayin; `R008` kaydi olusur ve gunluk toplam `2/1/1/4` -> `3/1/1/5` olur.

## Bilinen Sinirlar
- Tek sekme ve yerel tarayici saklama (`localStorage`) icin tasarlanmistir.
- Gercek kimlik dogrulama, odeme veya sunucu baglantisi yoktur.
- Yalniz sentetik ornek veriler kullanilir.
