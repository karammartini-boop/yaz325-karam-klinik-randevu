# Sprint planı

Sprint etiketi: H3-S1
Ürün hedefi: Hasta rolündeki kullanıcının randevu iptal koşullarını açıkça görmesi ve yanlışlıkla iptal yapmaması için onay penceresi ile bilgilendirilmesi.
Sprint hedefi: Randevu iptal kurallarını görünür hale getirmek (H3-01) ve iptal onay penceresinde sonucu açıklamak (H3-02).
Hedefin gözlem sorusu: Hasta rolündeki kullanıcı iptal koşullarını ve iptal sonrası kayıt/saat durumunu tereddüt etmeden anlayabiliyor mu?
Kapasite: 8 göreli puan; bu ders için verilmiş varsayım, ölçülmüş hız değildir.

## İlk plan

Seçilen işler ve puanlar: H3-01 (2 puan), H3-02 (3 puan), H3-03 (3 puan)
Toplam: 8 puan
Hedefle ilişkisi: H3-01 ve H3-02 doğrudan iptal deneyimini ve şeffaflığını sağlar; H3-03 saat seçimini kolaylaştırmak için eklenmiştir.
Bağımlılık: H3-02, H3-01 ile ortak metin kararına bağlıdır; H3-03 bağımsızdır.

| İş | Küçük görev | Sorumlu | Planlanan kanıt |
|---|---|---|---|
| H3-01 | "Randevu iptali hakkında" kutusunu ekle ve test et | Karam Martini | PR #1, `H3-iptal-sonra.png`, `08-test-kaydi.md` |
| H3-02 | İptal onay penceresi (confirm) metnini ekle | Karam Martini | PR #1 (`4337024`), `08-test-kaydi.md` |
| H3-03 | Saat seçimine kısa yardım metni ekle | Ertelendi | Bir sonraki sprinte bırakıldı |

## Yeni bilgi sonrası güncel plan

Değişikliğin nedeni: Kapsam ve kod detayları netleştikçe H3-01'in efor tahmini 2 puandan 3 puana çıktı; ayrıca OneDrive/Git senkronizasyonu ek zaman aldı.
Güncel seçim ve toplam: H3-01 (3 puan) ve H3-02 (3 puan); toplam 6 puan.
Ertelenen iş ve nedeni: H3-03 (3 puan) toplamı 9 puana çıkarıp 8 puanlık kapasiteyi aşacağı için ertelendi ve Ürün İş Listesine geri konuldu.
Hedef neden korunuyor: Ertelenen H3-03 saat seçimi yardımıdır; iptal koşullarını açıklama ve onay verme ana sprint hedefi H3-01 ve H3-02 ile tamamen korunmuştur.
Kalite nasıl korunuyor: Kapsam daraltılarak testlerden, ekran görüntüsü kanıtından ve DoD kurallarından ödün verilmemiştir (eksik inceleme ve testler açıkça "bekliyor" olarak işaretlendi).