# H5 Modüler Uygulama Yapısı

H4 bileşen diyagramındaki (`Arayüz → İş kuralları → Randevu deposu`) kural uygulanmıştır:

| Dosya | Sorumluluk |
| --- | --- |
| `src/demo-data.js` | Sabitler (`PATIENTS`, `DOCTORS`, `DATES`, `TIMES`, etiketler) ve `seedData()` |
| `src/repository.js` | `validateData`, `cloneData`, `loadData`, `saveData`, `resetData` |
| `src/rules.js` | Yetki ve iş kuralları (`BR-01`, iptal, tamamlama, özet) ve depo aracılığı |
| `src/ui.js` | DOM çizimi, olay dinleyicileri ve onay kutusu (`localStorage` doğrudan çağrılmaz) |
| `index.html` | HTML/CSS korunarak 4 klasik `<script src="...">` yüklemesi |
