'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { demo, rules, makeState } = require('./helpers.cjs');

test('D01: hasta uygun saatte randevu olusturabilir', () => {
  const data = demo.seedData();
  const res = rules.bookAppointment(data, makeState({ role: 'patient', patientId: 'ece', doctorId: 'deniz', date: demo.DATES[0], selectedTime: '14:00' }));
  assert.equal(res.ok, true);
});
test('D02: resepsiyon uygun saatte randevu olusturabilir', () => {
  const data = demo.seedData();
  const res = rules.bookAppointment(data, makeState({ role: 'reception', patientId: 'kaan', doctorId: 'deniz', date: demo.DATES[0], selectedTime: '14:00' }));
  assert.equal(res.ok, true);
});
test('D03: doktor rolu randevu olusturamaz', () => {
  const data = demo.seedData();
  const res = rules.bookAppointment(data, makeState({ role: 'doctor', patientId: 'ece', doctorId: 'deniz', date: demo.DATES[0], selectedTime: '14:00' }));
  assert.equal(res.ok, false);
});
test('D04: secilmemis saatle randevu olusturulamaz', () => {
  const data = demo.seedData();
  const res = rules.bookAppointment(data, makeState({ role: 'patient', patientId: 'ece', doctorId: 'deniz', date: demo.DATES[0], selectedTime: null }));
  assert.equal(res.ok, false);
});
test('D05: hasta kendi Bekliyor kaydini iptal edebilir', () => {
  const data = demo.seedData();
  const target = data.appointments.find(a => a.status === 'pending' && a.patientId === 'ece');
  assert.ok(target);
  const res = rules.cancelAppointment(data, makeState({ role: 'patient', patientId: target.patientId, doctorId: target.doctorId, date: target.date }), target.id);
  assert.equal(res.ok, true);
});
test('D06: resepsiyon iptal veya tamamlama yapamaz', () => {
  const data = demo.seedData();
  const target = data.appointments.find(a => a.status === 'pending');
  assert.ok(target);
  assert.equal(rules.cancelAppointment(data, makeState({ role: 'reception', patientId: target.patientId, doctorId: target.doctorId, date: target.date }), target.id).ok, false);
  assert.equal(rules.completeAppointment(data, makeState({ role: 'reception', doctorId: target.doctorId, date: target.date }), target.id).ok, false);
});
test('D07: doktor kendi secili tarihindeki Bekliyor kaydini tamamlayabilir', () => {
  const data = demo.seedData();
  const target = data.appointments.find(a => a.status === 'pending');
  assert.ok(target);
  const res = rules.completeAppointment(data, makeState({ role: 'doctor', doctorId: target.doctorId, date: target.date }), target.id);
  assert.equal(res.ok, true);
});
test('CONTEXT-01: doktor farkli doktorun randevusunu tamamlayamaz', () => {
  const data = demo.seedData();
  const target = data.appointments.find(a => a.status === 'pending' && a.doctorId === 'deniz');
  assert.ok(target);
  const res = rules.completeAppointment(data, makeState({ role: 'doctor', doctorId: 'selin', date: target.date }), target.id);
  assert.equal(res.ok, false);
});
test('CONTEXT-02: doktor farkli tarihteki randevuyu tamamlayamaz', () => {
  const data = demo.seedData();
  const target = data.appointments.find(a => a.status === 'pending' && a.date === demo.DATES[0]);
  assert.ok(target);
  const res = rules.completeAppointment(data, makeState({ role: 'doctor', doctorId: target.doctorId, date: demo.DATES[1] }), target.id);
  assert.equal(res.ok, false);
});
test('H7-B01: resepsiyon secili saat ozetinde hasta adini gormeli', () => {
  const ui = fs.readFileSync('src/ui.js', 'utf8');
  assert.equal(ui.includes('Hasta adını kontrol edin.'), true);
});
test('H7-B02: iptal onay metni kaydin silinmedigini belirtmeli', () => {
  const data = demo.seedData();
  const target = data.appointments.find(a => a.status === 'pending');
  const text = rules.buildCancelConfirmText(target);
  assert.equal(text.includes('silinmez'), true);
});
test('H7-B03: canCancel yalniz Bekliyor durumunu kabul etmeli', () => {
  const data = demo.seedData();
  const done = data.appointments.find(a => a.status === 'completed');
  assert.equal(rules.canCancel(done, makeState({ role: 'patient', patientId: done.patientId })), false);
});
test('H7-B04: summarizeAppointments toplam = pending + completed + cancelled', () => {
  const data = demo.seedData();
  const s = rules.summarizeAppointments(data, 'deniz', demo.DATES[0]);
  assert.equal(s.total, s.pending + s.completed + s.cancelled);
});
test('H7-B05: seedData yeni kopya uretir', () => {
  const a = demo.seedData();
  const b = demo.seedData();
  assert.notEqual(a, b);
  assert.deepEqual(a, b);
});
