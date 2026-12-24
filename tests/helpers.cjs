'use strict';
const demo = require('../src/demo-data.js');
const repository = require('../src/repository.js');
const rules = require('../src/rules.js');

function createMemoryStorage(initial = {}, options = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem(key) {
      if (options.throwOnGet) throw new Error('storage blocked');
      return map.has(key) ? map.get(key) : null;
    },
    setItem(key, value) {
      if (options.throwOnSet) throw new Error('storage blocked');
      map.set(key, String(value));
    },
    removeItem(key) {
      if (options.throwOnRemove) throw new Error('storage blocked');
      map.delete(key);
    },
    dump() {
      return Object.fromEntries(map.entries());
    }
  };
}

function makeState(overrides = {}) {
  return {
    role: 'patient',
    patientId: 'ece',
    doctorId: 'deniz',
    date: demo.DATES[0],
    selectedTime: null,
    ...overrides
  };
}

module.exports = { demo, repository, rules, createMemoryStorage, makeState };
