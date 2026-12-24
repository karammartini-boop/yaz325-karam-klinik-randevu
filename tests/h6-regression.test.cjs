'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { demo, repository, rules, createMemoryStorage, makeState } = require('./helpers.cjs');
test('T01: rol yetki matrisi', () => {
  assert.equal(rules.canBook('patient'), true);
  assert.equal(rules.canBook('reception'), true);
  assert.equal(rules.canBook('doctor'), false);
  assert.equal(rules.canBook('guest'), false);
  assert.equal(rules.canViewDaily('patient'), false);
  assert.equal(rules.canViewDaily('reception'), true);
  assert.equal(rules.canViewDaily('doctor'), true);
});
test('T02: BR-01 farkli doktor ve tarih izni ile dolu slot engeli', () => {
  const d = demo.seedData();
  assert.equal(rules.bookAppointment(d, makeState({ doctorId: 'selin', date: demo.DATES[0], selectedTime: '09:00' })).ok, true);
  assert.equal(rules.bookAppointment(d, makeState({ doctorId: 'deniz', date: demo.DATES[1], selectedTime: '09:00' })).ok, true);
  assert.equal(rules.bookAppointment(d, makeState({ doctorId: 'deniz', date: demo.DATES[0], selectedTime: '13:00' })).ok, true);
  const done = rules.bookAppointment(d, makeState({ doctorId: 'deniz', date: demo.DATES[0], selectedTime: '11:00' }));
  assert.equal(done.ok, false); assert.match(done.message, /BR-01/);
});
test('T03: validateData sema, mukerrer ID ve BR-01 ihlalini reddeder', () => {
  assert.equal(repository.validateData(null), false);
  assert.equal(repository.validateData({ schema: 2, nextId: 8, appointments: [] }), false);
  assert.equal(repository.validateData({ schema: 1, nextId: 7, appointments: [] }), false);
  const x = demo.seedData(); x.appointments.push({ ...x.appointments[0] });
  assert.equal(repository.validateData(x), false);
  const y = demo.seedData(); y.appointments.push({ id: 'R008', patientId: 'kaan', doctorId: 'deniz', date: demo.DATES[0], time: '09:00', status: 'pending' }); y.nextId = 9;
  assert.equal(repository.validateData(y), false);
  const z = demo.seedData(); z.appointments.push({ id: 'R008', patientId: 'yok', doctorId: 'deniz', date: demo.DATES[0], time: '14:30', status: 'pending' }); z.nextId = 9;
  assert.equal(repository.validateData(z), false);
});
test('T04: resepsiyon olusturur ama iptal ve tamamlama yapamaz', () => {
  const d = demo.seedData();
  const r = rules.bookAppointment(d, makeState({ role: 'reception', patientId: 'kaan', doctorId: 'selin', selectedTime: '10:00' }));
  assert.equal(r.ok, true); assert.equal(r.appointment.patientId, 'kaan');
  assert.equal(rules.cancelAppointment(d, makeState({ role: 'reception', patientId: 'ece' }), 'R001').ok, false);
  assert.equal(rules.completeAppointment(d, makeState({ role: 'reception', doctorId: 'deniz' }), 'R001').ok, false);
});
test('T05: doktor yalniz kendi secili tarihindeki Bekliyor kaydini tamamlar', () => {
  const d = demo.seedData();
  assert.equal(rules.completeAppointment(d, makeState({ role: 'doctor', doctorId: 'selin', date: demo.DATES[0] }), 'R001').ok, false);
  assert.equal(rules.completeAppointment(d, makeState({ role: 'doctor', doctorId: 'deniz', date: demo.DATES[1] }), 'R001').ok, false);
  assert.equal(rules.completeAppointment(d, makeState({ role: 'doctor', doctorId: 'deniz', date: demo.DATES[0] }), 'R003').ok, false);
  assert.equal(rules.completeAppointment(d, makeState({ role: 'doctor', doctorId: 'deniz', date: demo.DATES[0] }), 'R004').ok, false);
  assert.equal(rules.completeAppointment(d, makeState({ role: 'doctor', doctorId: 'deniz', date: demo.DATES[0] }), 'R001').ok, true);
});
test('T06: iptal sinir durumlari ve gecersiz ID', () => {
  const d = demo.seedData();
  assert.equal(rules.cancelAppointment(d, makeState({ role: 'patient', patientId: 'ece' }), 'R999').ok, false);
  assert.equal(rules.cancelAppointment(d, makeState({ role: 'patient', patientId: 'kaan' }), 'R004').ok, false);
  assert.equal(rules.cancelAppointment(d, makeState({ role: 'doctor', doctorId: 'deniz' }), 'R001').ok, false);
  const c = rules.cancelAppointment(d, makeState({ role: 'patient', patientId: 'ece' }), 'R001');
  assert.equal(c.ok, true);
  assert.equal(rules.cancelAppointment(c.data, makeState({ role: 'patient', patientId: 'ece' }), 'R001').ok, false);
});
test('T07: regresyon H3 iptal acikligi onay metni ve panel', () => {
  const m = rules.buildCancelConfirmText(demo.seedData().appointments[0]);
  assert.ok(m.includes('R001') && m.includes('09:00') && m.includes('Onaylarsan') && m.includes('silinmez') && m.includes('Vazge') && m.includes('yeniden uygun olur'));
  const root = path.resolve(__dirname, '..');
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const ui = fs.readFileSync(path.join(root, 'src', 'ui.js'), 'utf8');
  assert.ok(html.includes('cancel-help') && ui.includes('window.confirm(rules.buildCancelConfirmText'));
});
test('T08: tarih ve doktor bazli ozet ve siralama', () => {
  const d = demo.seedData();
  assert.deepEqual(rules.summarizeAppointments(d, 'selin', demo.DATES[0]), { pending: 1, completed: 1, cancelled: 0, total: 2 });
  assert.deepEqual(rules.summarizeAppointments(d, 'selin', demo.DATES[1]), { pending: 0, completed: 0, cancelled: 0, total: 0 });
  assert.deepEqual(rules.visibleAppointments(d, makeState({ role: 'patient', patientId: 'kaan', doctorId: 'deniz', date: demo.DATES[1] })).map(v => v.id), ['R007']);
  assert.deepEqual(rules.visibleAppointments(d, makeState({ role: 'patient', patientId: 'ece', doctorId: 'selin', date: demo.DATES[1] })), []);
});
test('T09: 1000 kayit siniri, yazma hatasi ve sifirlama', () => {
  const full = demo.seedData();
  full.appointments = Array.from({ length: 1000 }, (_, i) => ({ id: 'R' + String(i + 1).padStart(3, '0'), patientId: 'ece', doctorId: 'deniz', date: demo.DATES[0], time: '09:00', status: 'cancelled' }));
  full.nextId = 1001;
  assert.equal(repository.validateData(full), true);
  assert.equal(rules.bookAppointment(full, makeState({ selectedTime: '14:30' })).ok, false);
  const bad = createMemoryStorage({}, { throwOnSet: true });
  assert.deepEqual(repository.saveData(demo.seedData(), bad, true), { saved: false, storageAvailable: false });
  const ok = createMemoryStorage();
  const r = repository.resetData(ok, true);
  assert.equal(r.data.appointments.length, 7); assert.equal(r.data.nextId, 8); assert.equal(repository.loadData(ok).data.appointments.length, 7);
});
test('T10: is kurallari giris verisini degistirmez', () => {
  const d = demo.seedData(); const snap = JSON.stringify(d);
  assert.equal(rules.bookAppointment(d, makeState({ selectedTime: '09:30' })).ok, true); assert.equal(JSON.stringify(d), snap);
  assert.equal(rules.cancelAppointment(d, makeState({ role: 'patient', patientId: 'ece' }), 'R001').ok, true); assert.equal(JSON.stringify(d), snap);
  assert.equal(rules.completeAppointment(d, makeState({ role: 'doctor', doctorId: 'deniz' }), 'R001').ok, true); assert.equal(JSON.stringify(d), snap);
});
