'use strict';
(() => {
  const demo = window.KlinikDemoData;
  const rules = window.KlinikRules;
  const { PATIENTS, DOCTORS, DATES, TIMES, STATUS_LABELS, ROLE_LABELS, dateLabel } = demo;
  const $ = id => document.getElementById(id);

  const state = { role: 'patient', patientId: 'ece', doctorId: 'deniz', date: DATES[0], selectedTime: null };
  const loaded = rules.loadInitialState();
  let data = loaded.data;
  let storageAvailable = loaded.storageAvailable;
  const loadMessage = loaded.loadMessage;

  function renderStorage() {
    $('storage-label').textContent = storageAvailable
      ? 'Kaydetme: Bu tarayıcıda yerel kayıt.'
      : 'Kaydetme: Yalnız bu oturumun belleği.';
    $('storage-description').textContent = storageAvailable
      ? 'Sunucuya veri gönderilmez. Aynı dosya ve tarayıcıda kayıt korunabilir; tarayıcı verisi silinirse kaybolur. Sekmeler/cihazlar arasında eşzamanlama yoktur.'
      : 'Tarayıcı kalıcı kayda izin vermedi. Sayfa yenilenince değişiklikler kaybolur. İncelemeye devam edebilir ve bulgularınızı belgelere yazabilirsiniz.';
  }

  function persist() {
    const res = rules.persistState(data, storageAvailable);
    storageAvailable = res.storageAvailable;
    renderStorage();
  }

  function notify(message, tone = 'info') {
    $('notice').dataset.tone = tone;
    $('notice').querySelector('.status-symbol').textContent = tone === 'success' ? '✓' : tone === 'error' ? '!' : 'i';
    $('notice-text').textContent = message;
  }

  function renderControls() {
    $('cancel-help').hidden = state.role !== 'patient';
    document.querySelectorAll('[data-role]').forEach(button =>
      button.setAttribute('aria-pressed', String(button.dataset.role === state.role))
    );
    $('patient-select').value = state.patientId;
    $('patient-select').disabled = state.role === 'doctor';
    $('doctor-select').value = state.doctorId;
    $('date-select').value = state.date;
    $('patient-help').textContent = state.role === 'patient'
      ? 'Bu hastanın rolünü canlandırıyorsunuz.'
      : state.role === 'reception'
        ? 'Bu hasta adına randevu oluşturabilirsiniz.'
        : 'Hasta seçimi doktor rolünde kullanılmaz.';
    $('doctor-label').textContent = state.role === 'doctor' ? 'Görevli doktor (simülasyon)' : 'Doktor';
    $('doctor-help').textContent = state.role === 'doctor'
      ? 'Bu doktorun günlük listesini inceliyorsunuz.'
      : 'Saatler seçili doktora aittir.';
  }

  function renderSlots() {
    const canBook = rules.canBook(state.role);
    $('slots-subtitle').textContent = DOCTORS[state.doctorId] + ' · ' + dateLabel(state.date) + ' · FR-01';
    const fragment = document.createDocumentFragment();
    TIMES.forEach(time => {
      const existing = rules.occupiedAt(data, state.doctorId, state.date, time);
      const selected = state.selectedTime === time && !existing;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'slot';
      button.dataset.time = time;
      button.dataset.testid = 'slot-' + time.replace(':', '');
      button.disabled = Boolean(existing) || !canBook;
      button.setAttribute('aria-pressed', String(selected));
      const label = existing ? (existing.status === 'completed' ? 'Kapalı' : 'Dolu') : selected ? 'Seçili' : 'Uygun';
      button.setAttribute('aria-label', time + ', ' + label + (canBook ? '' : ', doktor rolünde kayıt oluşturulmaz'));
      const strong = document.createElement('strong');
      strong.textContent = time;
      const small = document.createElement('small');
      small.textContent = label;
      button.append(strong, small);
      fragment.append(button);
    });
    $('slots').replaceChildren(fragment);
    if (state.selectedTime && rules.occupiedAt(data, state.doctorId, state.date, state.selectedTime)) {
      state.selectedTime = null;
    }
    $('book-appointment').disabled = !canBook || !state.selectedTime;
    $('booking-summary').textContent = !canBook
      ? 'Doktor rolü saatleri inceler. Randevu oluşturmak için Hasta veya Resepsiyon rolünü seçin.'
      : state.selectedTime
        ? PATIENTS[state.patientId] + ' · ' + DOCTORS[state.doctorId] + ' · ' + dateLabel(state.date) + ', ' + state.selectedTime
        : 'Randevu oluşturmak için uygun bir saate tıklayın.';
    const summary = document.getElementById('booking-summary');
    const confirmButton = document.getElementById('book-appointment');
    if (!confirmButton.disabled && state.selectedTime) {
      const hint = state.role === 'reception' ? ' Hasta adını kontrol edin.' : '';
      summary.textContent += hint + ' Henüz kayıt oluşmadı. Kaydetmek için “Randevuyu onayla” düğmesine basın.';
    }
  }

  function renderAppointments() {
    const canViewDaily = rules.canViewDaily(state.role);
    const rows = rules.visibleAppointments(data, state);
    $('appointments-title').textContent = canViewDaily ? 'Günlük randevu listesi' : 'Randevularım';
    $('appointments-subtitle').textContent = canViewDaily
      ? DOCTORS[state.doctorId] + ' · ' + dateLabel(state.date) + ' · FR-04 / FR-05'
      : PATIENTS[state.patientId] + ' · ' + dateLabel(state.date) + ' · FR-03';
    $('list-note').textContent = state.role === 'patient'
      ? 'Seçili doktor ve tarihteki kendi kayıtlarınız gösterilir. Yalnız Bekliyor durumundaki kendi randevunuzu iptal edebilirsiniz.'
      : state.role === 'doctor'
        ? 'Yalnız görevli doktorun Bekliyor durumundaki randevuları Tamamlandı yapılabilir. Tamamlanmış saat tekrar açılmaz.'
        : 'Seçili doktor ve tarihin bütün örnek kayıtları gösterilir. Resepsiyon bu prototipte iptal veya tamamlama yapamaz.';
    const fragment = document.createDocumentFragment();
    if (!rows.length) {
      const empty = document.createElement('p');
      empty.className = 'empty';
      empty.textContent = 'Bu seçimde henüz randevu yok. Diğer doktoru veya tarihi inceleyebilirsiniz.';
      fragment.append(empty);
    }
    rows.forEach(a => {
      const row = document.createElement('article');
      row.className = 'appointment';
      row.dataset.appointmentId = a.id;
      const time = document.createElement('div');
      time.className = 'time-block';
      time.textContent = a.time;
      const details = document.createElement('div');
      const name = document.createElement('p');
      name.className = 'appointment-name';
      name.textContent = PATIENTS[a.patientId];
      const meta = document.createElement('p');
      meta.className = 'appointment-meta';
      meta.textContent = DOCTORS[a.doctorId] + ' · ' + a.id;
      details.append(name, meta);
      const actions = document.createElement('div');
      actions.className = 'appointment-actions';
      const pill = document.createElement('span');
      pill.className = 'status-pill ' + a.status;
      pill.textContent = STATUS_LABELS[a.status];
      actions.append(pill);
      if (rules.canCancel(a, state)) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'small-button cancel';
        button.dataset.action = 'cancel';
        button.dataset.id = a.id;
        button.textContent = 'İptal et';
        button.setAttribute('aria-label', a.time + ' saatindeki ' + a.id + ' randevusunu iptal et');
        actions.append(button);
      }
      if (rules.canComplete(a, state)) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'small-button';
        button.dataset.action = 'complete';
        button.dataset.id = a.id;
        button.textContent = 'Tamamlandı';
        button.setAttribute('aria-label', a.time + ' saatindeki ' + a.id + ' randevusunu tamamlandı yap');
        actions.append(button);
      }
      row.append(time, details, actions);
      fragment.append(row);
    });
    $('appointments').replaceChildren(fragment);
  }

  function renderSummary() {
    const allowed = rules.canViewDaily(state.role);
    $('summary-lock').hidden = allowed;
    $('summary-metrics').hidden = !allowed;
    $('summary-note').hidden = !allowed;
    const summary = allowed
      ? rules.summarizeAppointments(data, state.doctorId, state.date)
      : { pending: 0, completed: 0, cancelled: 0, total: 0 };
    ['pending', 'completed', 'cancelled', 'total'].forEach(key => {
      $('metric-' + key).textContent = String(summary[key]);
    });
  }

  function render() {
    renderControls();
    renderSlots();
    renderAppointments();
    renderSummary();
    renderStorage();
  }

  document.querySelectorAll('[data-role]').forEach(button => {
    button.addEventListener('click', () => {
      state.role = button.dataset.role;
      state.selectedTime = null;
      render();
      notify(ROLE_LABELS[state.role] + ' rolü seçildi. Görünüm ve işlem sınırları güncellendi.', 'info');
    });
  });

  $('patient-select').addEventListener('change', event => {
    state.patientId = event.target.value;
    state.selectedTime = null;
    render();
    notify('Örnek hasta: ' + PATIENTS[state.patientId] + '.', 'info');
  });

  $('doctor-select').addEventListener('change', event => {
    state.doctorId = event.target.value;
    state.selectedTime = null;
    render();
    notify('Doktor: ' + DOCTORS[state.doctorId] + '.', 'info');
  });

  $('date-select').addEventListener('change', event => {
    state.date = event.target.value;
    state.selectedTime = null;
    render();
    notify('Tarih: ' + dateLabel(state.date) + '.', 'info');
  });

  $('slots').addEventListener('click', event => {
    const button = event.target.closest('button[data-time]');
    if (!button || button.disabled) return;
    const time = button.dataset.time;
    state.selectedTime = state.selectedTime === time ? null : time;
    render();
  });

  $('book-appointment').addEventListener('click', () => {
    const result = rules.bookAppointment(data, state);
    if (!result.ok) {
      if (result.clearSelection) state.selectedTime = null;
      render();
      notify(result.message, result.tone);
      return;
    }
    data = result.data;
    state.selectedTime = null;
    persist();
    render();
    notify(result.message, result.tone);
  });

  $('appointments').addEventListener('click', event => {
    const button = event.target.closest('button[data-action]');
    if (!button) return;
    const action = button.dataset.action;
    const id = button.dataset.id;
    if (action === 'cancel') {
      const target = data.appointments.find(a => a.id === id);
      if (rules.canCancel(target, state)) {
        if (!window.confirm(rules.buildCancelConfirmText(target))) return;
      }
      const result = rules.cancelAppointment(data, state, id);
      if (!result.ok) {
        notify(result.message, result.tone);
        return;
      }
      data = result.data;
      persist();
      render();
      notify(result.message, result.tone);
    } else if (action === 'complete') {
      const result = rules.completeAppointment(data, state, id);
      if (!result.ok) {
        notify(result.message, result.tone);
        return;
      }
      data = result.data;
      persist();
      render();
      notify(result.message, result.tone);
    }
  });

  $('reset-data').addEventListener('click', () => {
    const reset = rules.resetAllData(storageAvailable);
    data = reset.data;
    storageAvailable = reset.storageAvailable;
    state.role = 'patient';
    state.patientId = 'ece';
    state.doctorId = 'deniz';
    state.date = DATES[0];
    state.selectedTime = null;
    render();
    notify('Başlangıçtaki sentetik veriler yüklendi. Hasta rolü, Ece Yılmaz ve 12 Kasım 2030 seçili.', 'success');
  });

  persist();
  render();
  if (loadMessage) notify(loadMessage, 'info');
})();
