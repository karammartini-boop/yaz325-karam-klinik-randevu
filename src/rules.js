'use strict';
(function (root, factory) {
  const demo = (typeof module !== 'undefined' && module.exports)
    ? require('./demo-data.js')
    : root.KlinikDemoData;
  const repo = (typeof module !== 'undefined' && module.exports)
    ? require('./repository.js')
    : root.KlinikRepository;
  const api = factory(demo, repo);
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.KlinikRules = api;
})(typeof globalThis !== 'undefined' ? globalThis : window, function (demo, repo) {
  const { PATIENTS, TIMES, dateLabel } = demo;
  const { cloneData, loadData, saveData, resetData } = repo;

  function canBook(role) {
    return role === 'patient' || role === 'reception';
  }

  function canViewDaily(role) {
    return role === 'reception' || role === 'doctor';
  }

  function occupiedAt(data, doctorId, date, time) {
    return data.appointments.find(
      a => a.doctorId === doctorId && a.date === date && a.time === time && a.status !== 'cancelled'
    ) || null;
  }

  function scopedAppointments(data, doctorId, date) {
    return data.appointments
      .filter(a => a.doctorId === doctorId && a.date === date)
      .map(a => ({ ...a }));
  }

  function visibleAppointments(data, state) {
    return scopedAppointments(data, state.doctorId, state.date)
      .filter(a => canViewDaily(state.role) || a.patientId === state.patientId)
      .sort((a, b) => a.time.localeCompare(b.time) || a.id.localeCompare(b.id));
  }

  function canCancel(appointment, state) {
    return Boolean(
      appointment &&
      state.role === 'patient' &&
      appointment.patientId === state.patientId &&
      appointment.status === 'pending'
    );
  }

  function canComplete(appointment, state) {
    return Boolean(
      appointment &&
      state.role === 'doctor' &&
      appointment.doctorId === state.doctorId &&
      appointment.date === state.date &&
      appointment.status === 'pending'
    );
  }

  function summarizeAppointments(data, doctorId, date) {
    const rows = scopedAppointments(data, doctorId, date);
    return {
      pending: rows.filter(a => a.status === 'pending').length,
      completed: rows.filter(a => a.status === 'completed').length,
      cancelled: rows.filter(a => a.status === 'cancelled').length,
      total: rows.length
    };
  }

  function buildCancelConfirmText(appointment) {
    return (
      appointment.id + ' · ' +
      dateLabel(appointment.date) + ' · ' +
      'saat ' + appointment.time + '\n\n' +
      'Onaylarsanız: Kayıt silinmez, İptal edildi olur. Aynı doktor, tarih ve ' +
      'saatte başka iptal edilmemiş kayıt yoksa saat yeniden uygun olur.\n\n' +
      'Vazgeçerseniz: Kayıt Bekliyor, saat Dolu kalır. Veri değişmez.\n\n' +
      'Randevunuzu iptal etmek istiyor musunuz?'
    );
  }

  function bookAppointment(data, state) {
    if (!canBook(state.role)) {
      return {
        ok: false,
        data,
        message: 'Bu rol randevu oluşturamaz. Hasta veya Resepsiyon rolünü seçin.',
        tone: 'error'
      };
    }
    if (!state.selectedTime || !TIMES.includes(state.selectedTime)) {
      return { ok: false, data, message: 'Önce uygun bir saat seçin.', tone: 'error' };
    }
    if (occupiedAt(data, state.doctorId, state.date, state.selectedTime)) {
      return {
        ok: false,
        data,
        clearSelection: true,
        message: 'BR-01: Bu doktor ve saatte iptal edilmemiş bir randevu zaten var. Farklı saat seçin.',
        tone: 'error'
      };
    }
    if (data.appointments.length >= 1000) {
      return {
        ok: false,
        data,
        message: 'Bu küçük demo en fazla 1.000 kayıt saklar. Bulgularınızı kaydedip örnek veriyi sıfırlayabilirsiniz.',
        tone: 'error'
      };
    }
    const next = cloneData(data);
    const appointment = {
      id: 'R' + String(next.nextId++).padStart(3, '0'),
      patientId: state.patientId,
      doctorId: state.doctorId,
      date: state.date,
      time: state.selectedTime,
      status: 'pending'
    };
    next.appointments.push(appointment);
    return {
      ok: true,
      data: next,
      appointment,
      message: appointment.id + ' oluşturuldu: ' + PATIENTS[appointment.patientId] + ', ' + dateLabel(appointment.date) + ' saat ' + appointment.time + '. B2 alanında kaydı inceleyin.',
      tone: 'success'
    };
  }

  function cancelAppointment(data, state, id) {
    const next = cloneData(data);
    const appointment = next.appointments.find(a => a.id === id);
    if (!appointment || !canCancel(appointment, state)) {
      return {
        ok: false,
        data,
        message: 'Yalnız Hasta rolünde, kendi Bekliyor durumundaki randevunuzu iptal edebilirsiniz.',
        tone: 'error'
      };
    }
    appointment.status = 'cancelled';
    return {
      ok: true,
      data: next,
      appointment: { ...appointment },
      message: appointment.id + ' iptal edildi. İlgili saat yeniden uygun. İptal kaydı geçmişte görünmeye devam eder.',
      tone: 'success'
    };
  }

  function completeAppointment(data, state, id) {
    const next = cloneData(data);
    const appointment = next.appointments.find(a => a.id === id);
    if (!appointment || !canComplete(appointment, state)) {
      return {
        ok: false,
        data,
        message: 'Yalnız görevli Doktor rolünde, Bekliyor durumundaki randevu Tamamlandı yapılabilir.',
        tone: 'error'
      };
    }
    appointment.status = 'completed';
    return {
      ok: true,
      data: next,
      appointment: { ...appointment },
      message: appointment.id + ' tamamlandı. Saat kapalı kalır ve kayıt geçmişte Tamamlandı olarak görünür.',
      tone: 'success'
    };
  }

  function loadInitialState() {
    return loadData();
  }

  function persistState(data, storageAvailable) {
    return saveData(data, undefined, storageAvailable);
  }

  function resetAllData(storageAvailable) {
    return resetData(undefined, storageAvailable);
  }

  return {
    canBook,
    canViewDaily,
    occupiedAt,
    scopedAppointments,
    visibleAppointments,
    canCancel,
    canComplete,
    summarizeAppointments,
    buildCancelConfirmText,
    bookAppointment,
    cancelAppointment,
    completeAppointment,
    loadInitialState,
    persistState,
    resetAllData
  };
});
