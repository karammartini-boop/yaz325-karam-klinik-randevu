# Bireysel çıkış bileti
Bu dosyayı her üye 13-cikis-bileti-U01.md, U02... adıyla kendi kopyası olarak doldurur. G01/G02/G03 beş, G04 dört yanıt teslim eder.
Öğrenci / grup: Karam Martini (24118903) / Bireysel

1. Ürün iş listesi ile Sprint için seçilen kapsam arasındaki fark nedir?
Ürün iş listesi (Product Backlog), projedeki tüm olası ihtiyaç ve fikirlerin önceliklendirilmiş listesidir. Sprint kapsamı (Sprint Backlog) ise bu listeden sadece o sprintin kapasitesine uygun olarak seçilip yapılacak işlerdir.

2. Kapasite 8 iken H3-01'in 2'den 3'e çıkması ilk seçimi nasıl etkiler? H3-03 ertelenirse ne olur?
Kapasite 8 sabit olduğu için toplam puan 1 artar; kapasiteyi aşmamak için daha düşük öncelikli bir işten vazgeçmek veya kapsamı daraltmak gerekir. H3-03 ertelenirse bir sonraki sprint için Ürün İş Listesine geri döner ve bu sprintte öncelikli işlere odaklanılır.

3. Kod yazıldı ve testler geçti; bağımsız inceleme bekliyor. İş Done olabilir mi? Neden?
Hayır, Done olamaz. Çünkü Definition of Done (DoD) gereği bağımsız kod incelemesi (PR Review) tamamlanmadan iş bitmiş sayılmaz.

4. Bir kayıt oluşturma, iptalden vazgeçme ve onaylı iptalde toplam kayıt sayısı nasıl değişir? Kendi T06 tablonla açıkla.
Yeni kayıt oluşturulduğunda toplam kayıt sayısı +1 artar. İptalden vazgeçildiğinde durum ve toplam sayı değişmez (korunur). Onaylı iptalde ise kayıt listede "İptal edildi" olarak kaldığı için toplam sayı değişmez; sadece Bekliyor -1 ve İptal edildi +1 olur. (T06 sayım tablosu henüz tam doldurulmadı.)

5. Viewed işareti, inceleme kararı ve merge arasındaki fark nedir?
Viewed işareti sadece bir dosyanın incelenip okunduğunu gösterir, onay anlamına gelmez. İnceleme kararı (Approve / Request changes / Comment) inceleyen kişinin PR hakkındaki resmi geri bildirimidir. Merge ise değişikliklerin hedef dala (main) kalıcı olarak birleştirilmesidir.

6. Review ile retrospektif için birer farklı soru örneği yaz.
Sprint Review sorusu: "Eklenen randevu iptal açıklaması ve onay mesajı kullanıcı ihtiyacını karşılıyor mu?" Retrospektif sorusu: "Bu sprintte Git/OneDrive senkronizasyonunda ne iyi gitmedi ve bir sonraki sprintte süreci nasıl iyileştirebiliriz?"

Kendi katkım ve gerçek bağlantısı: Randevu iptali açıklama kutusu ve onay mesajı eklendi, Chrome'da test edildi ve ekran kanıtı yüklendi. PR: https://github.com/karammartini-boop/yaz325-karam-klinik-randevu/pull/1 (Merge commit: 4337024, Kanıt: e2aa629, Test/Teslim: 3316e28).
İncelediğim başka kişinin işi: [Bekliyor - bireysel çalışma]
Zorlandığım ve düzelttiğim kavram: OneDrive senkronizasyonu nedeniyle Git dal değiştirme (git switch) sırasında yaşanan klasör silme hatasını ve ekran görüntüsünün yanlış klasöre (kanitlar/h12 yerine hafta-03/kanitlar) kaydedilmesi sorununu düzelttim.
İsteğe bağlı ders-testi.html ilk sonucu / kullandığım ipucu / sonuç dosyası: [Yapılmadı]