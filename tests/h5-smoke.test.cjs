'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { demo, repository, rules, createMemoryStorage, makeState } = require('./helpers.cjs');

test('S01: seedData gecerli sema ve 7 sentetik kayit uretir', () => {
  const seed = demo.seedData();
  assert.equal(seed.schema, 1);
  assert.equal(seed.nextId, 8);
  assert.equal(seed.appointments.length, 7);
  assert.equal(repository.validateData(seed), true);
});

test('S02: bozuk veya erisilemeyen depo baslangic verisine guvenli doner', () => {
  const badStore = createMemoryStorage({ [demo.STORAGE_KEY]: '{bozuk-json' });
  const loadedBad = repository.loadData(badStore);
  assert.equal(loadedBad.storageAvailable, true);
  assert.equal(loadedBad.data.appointments.length, 7);
  assert.match(loadedBad.loadMessage, /okunamadı/);

  const blockedStore = createMemoryStorage({}, { throwOnSet: true });
  const loadedBlocked = repository.loadData(blockedStore);
  assert.equal(loadedBlocked.storageAvailable, false);
  assert.equal(loadedBlocked.data.appointments.length, 7);
});

test('S03: hasta uygun saatte randevu olusturur ve depoya kaydeder', () => {
  const store = createMemoryStorage();
  const data = demo.seedData();
  const res = rules.bookAppointment(data, makeState({ role: 'patient', patientId: 'ece', selectedTime: '09:30' }));
  assert.equal(res.ok, true);
  assert.equal(res.appointment.id, 'R008');
  assert.equal(res.appointment.status, 'pending');
  assert.equal(res.data.nextId, 9);

  const saveRes = repository.saveData(res.data, store, true);
  assert.equal(saveRes.saved, true);
  const reloaded = repository.loadData(store);
  assert.equal(reloaded.data.appointments.length, 8);
});

test('S04: BR-01 dolu saati engeller ve doktor rolu randevu olusturamaz', () => {
  const data = demo.seedData();
  const dup = rules.bookAppointment(data, makeState({ role: 'patient', selectedTime: '09:00' }));
  assert.equal(dup.ok, false);
  assert.match(dup.message, /BR-01/);
  assert.equal(dup.clearSelection, true);

  const doc = rules.bookAppointment(data, makeState({ role: 'doctor', selectedTime: '09:30' }));
  assert.equal(doc.ok, false);
});

test('S05: hasta kendi Bekliyor kaydini iptal eder ve saat yeniden acilir', () => {
  const data = demo.seedData();
  const ownCancel = rules.cancelAppointment(data, makeState({ role: 'patient', patientId: 'ece' }), 'R001');
  assert.equal(ownCancel.ok, true);
  assert.equal(ownCancel.appointment.status, 'cancelled');
  assert.equal(rules.occupiedAt(ownCancel.data, 'deniz', demo.DATES[0], '09:00'), null);

  const rebook = rules.bookAppointment(ownCancel.data, makeState({ role: 'reception', patientId: 'kaan', selectedTime: '09:00' }));
  assert.equal(rebook.ok, true);

  const otherCancel = rules.cancelAppointment(data, makeState({ role: 'patient', patientId: 'ece' }), 'R002');
  assert.equal(otherCancel.ok, false);

  const doneCancel = rules.cancelAppointment(data, makeState({ role: 'patient', patientId: 'ece' }), 'R003');
  assert.equal(doneCancel.ok, false);
});

test('S06: doktor Bekliyor kaydini tamamlar ve saat kapali kalir', () => {
  const data = demo.seedData();
  const done = rules.completeAppointment(data, makeState({ role: 'doctor', doctorId: 'deniz' }), 'R001');
  assert.equal(done.ok, true);
  assert.equal(done.appointment.status, 'completed');
  assert.ok(rules.occupiedAt(done.data, 'deniz', demo.DATES[0], '09:00'));

  const cancelDone = rules.cancelAppointment(done.data, makeState({ role: 'patient', patientId: 'ece' }), 'R001');
  assert.equal(cancelDone.ok, false);

  const patientComplete = rules.completeAppointment(data, makeState({ role: 'patient', patientId: 'ece' }), 'R001');
  assert.equal(patientComplete.ok, false);
});

test('S07: gorunurluk ve gunluk toplamlar rollere gore dogru hesaplanir', () => {
  const data = demo.seedData();
  const summary = rules.summarizeAppointments(data, 'deniz', demo.DATES[0]);
  assert.deepEqual(summary, { pending: 2, completed: 1, cancelled: 1, total: 4 });

  const patientRows = rules.visibleAppointments(data, makeState({ role: 'patient', patientId: 'ece', doctorId: 'deniz' }));
  assert.deepEqual(patientRows.map(a => a.id), ['R001', 'R003']);

  const receptionRows = rules.visibleAppointments(data, makeState({ role: 'reception', doctorId: 'deniz' }));
  assert.deepEqual(receptionRows.map(a => a.id), ['R001', 'R002', 'R003', 'R004']);
});

test('S08: index.html 4 modulu yukler ve UI dogrudan depoya baglanmaz', () => {
  const rootDir = path.resolve(__dirname, '..');
  const html = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
  const uiJs = fs.readFileSync(path.join(rootDir, 'src', 'ui.js'), 'utf8');

  assert.match(html, /id="cancel-help"/);
  assert.doesNotMatch(html, /<script>[\s\S]*?<\/script>/);
  const expectedOrder = [
    'src/demo-data.js',
    'src/repository.js',
    'src/rules.js',
    'src/ui.js'
  ];
  let lastIdx = -1;
  for (const rel of expectedOrder) {
    const idx = html.indexOf(`<script src="${rel}"></script>`);
    assert.ok(idx > lastIdx, `${rel} siralamasi hatali`);
    lastIdx = idx;
  }
  assert.equal(uiJs.includes('localStorage'), false);
  assert.equal(uiJs.includes('KlinikRepository'), false);
});
