'use strict';
(function (root, factory) {
  const demo = (typeof module !== 'undefined' && module.exports)
    ? require('./demo-data.js')
    : root.KlinikDemoData;
  const api = factory(demo);
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.KlinikRepository = api;
})(typeof globalThis !== 'undefined' ? globalThis : window, function (demo) {
  const { STORAGE_KEY, PATIENTS, DOCTORS, DATES, TIMES, STATUS_LABELS, seedData } = demo;

  function cloneData(data) {
    return {
      schema: data.schema,
      nextId: data.nextId,
      appointments: data.appointments.map(a => ({ ...a }))
    };
  }

  function validateData(candidate) {
    if (
      !candidate ||
      candidate.schema !== 1 ||
      !Number.isSafeInteger(candidate.nextId) ||
      candidate.nextId < 8 ||
      !Array.isArray(candidate.appointments) ||
      candidate.appointments.length > 1000
    ) return false;
    const ids = new Set();
    const occupied = new Set();
    for (const a of candidate.appointments) {
      if (
        !a ||
        !/^R\d{3,12}$/.test(a.id) ||
        ids.has(a.id) ||
        !Object.hasOwn(PATIENTS, a.patientId) ||
        !Object.hasOwn(DOCTORS, a.doctorId) ||
        !DATES.includes(a.date) ||
        !TIMES.includes(a.time) ||
        !Object.hasOwn(STATUS_LABELS, a.status)
      ) return false;
      if (Number(a.id.slice(1)) >= candidate.nextId) return false;
      ids.add(a.id);
      const slotKey = [a.doctorId, a.date, a.time].join('|');
      if (a.status !== 'cancelled') {
        if (occupied.has(slotKey)) return false;
        occupied.add(slotKey);
      }
    }
    return true;
  }

  function resolveStorage(storageArg) {
    if (storageArg !== undefined) return storageArg;
    try {
      return typeof localStorage !== 'undefined' ? localStorage : null;
    } catch (_) {
      return null;
    }
  }

  function loadData(storageArg) {
    const store = resolveStorage(storageArg);
    let saved;
    let storageAvailable = false;
    let loadMessage = '';
    if (!store) {
      return {
        data: seedData(),
        storageAvailable: false,
        loadMessage: 'Tarayıcı kalıcı kayda izin vermiyor. Demo bu oturumda çalışır; sayfa yenilenince örnek verilere döner.'
      };
    }
    try {
      const probe = STORAGE_KEY + '-probe';
      store.setItem(probe, '1');
      store.removeItem(probe);
      saved = store.getItem(STORAGE_KEY);
      storageAvailable = true;
    } catch (_) {
      return {
        data: seedData(),
        storageAvailable: false,
        loadMessage: 'Tarayıcı kalıcı kayda izin vermiyor. Demo bu oturumda çalışır; sayfa yenilenince örnek verilere döner.'
      };
    }
    if (saved) {
      try {
        const candidate = JSON.parse(saved);
        if (validateData(candidate)) {
          return { data: cloneData(candidate), storageAvailable, loadMessage: '' };
        }
      } catch (_) { /* Gecersiz JSON baslangic verisi ile degistirilir. */ }
      loadMessage = 'Önceki demo kaydı okunamadı. Başlangıçtaki sentetik veriler yüklendi.';
    }
    return { data: seedData(), storageAvailable, loadMessage };
  }

  function saveData(data, storageArg, storageAvailable = true) {
    if (!validateData(data)) return { saved: false, storageAvailable };
    const store = resolveStorage(storageArg);
    if (!storageAvailable || !store) return { saved: false, storageAvailable: false };
    try {
      store.setItem(STORAGE_KEY, JSON.stringify(data));
      return { saved: true, storageAvailable: true };
    } catch (_) {
      return { saved: false, storageAvailable: false };
    }
  }

  function resetData(storageArg, storageAvailable = true) {
    const fresh = seedData();
    const res = saveData(fresh, storageArg, storageAvailable);
    return { data: fresh, storageAvailable: res.storageAvailable };
  }

  return { STORAGE_KEY, cloneData, validateData, loadData, saveData, resetData };
});
