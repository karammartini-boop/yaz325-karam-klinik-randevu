'use strict';
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.KlinikDemoData = api;
})(typeof globalThis !== 'undefined' ? globalThis : window, function () {
  const STORAGE_KEY = 'ygs-klinik-randevu-demo-v1';
  const PATIENTS = { ece: 'Ece Yılmaz', kaan: 'Kaan Demir' };
  const DOCTORS = { deniz: 'Doktor Deniz Arı', selin: 'Doktor Selin Kaya' };
  const DATES = ['2030-11-12', '2030-11-13'];
  const TIMES = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '13:00', '13:30', '14:00', '14:30'];
  const STATUS_LABELS = { pending: 'Bekliyor', completed: 'Tamamlandı', cancelled: 'İptal edildi' };
  const ROLE_LABELS = { patient: 'Hasta', reception: 'Resepsiyon', doctor: 'Doktor' };

  function seedData() {
    return {
      schema: 1,
      nextId: 8,
      appointments: [
        { id: 'R001', patientId: 'ece', doctorId: 'deniz', date: DATES[0], time: '09:00', status: 'pending' },
        { id: 'R002', patientId: 'kaan', doctorId: 'deniz', date: DATES[0], time: '10:00', status: 'pending' },
        { id: 'R003', patientId: 'ece', doctorId: 'deniz', date: DATES[0], time: '11:00', status: 'completed' },
        { id: 'R004', patientId: 'kaan', doctorId: 'deniz', date: DATES[0], time: '13:00', status: 'cancelled' },
        { id: 'R005', patientId: 'ece', doctorId: 'selin', date: DATES[0], time: '09:30', status: 'pending' },
        { id: 'R006', patientId: 'kaan', doctorId: 'selin', date: DATES[0], time: '11:00', status: 'completed' },
        { id: 'R007', patientId: 'kaan', doctorId: 'deniz', date: DATES[1], time: '10:30', status: 'pending' }
      ]
    };
  }

  function dateLabel(date) {
    return date === DATES[0] ? '12 Kasım 2030' : '13 Kasım 2030';
  }

  return {
    STORAGE_KEY,
    PATIENTS,
    DOCTORS,
    DATES,
    TIMES,
    STATUS_LABELS,
    ROLE_LABELS,
    seedData,
    dateLabel
  };
});
