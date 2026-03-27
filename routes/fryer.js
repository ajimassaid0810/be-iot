var express = require('express');
var router = express.Router();

var store = require('../data/store');

var MIN_API_LEVEL = 1;
var MAX_API_LEVEL = 5;
var ROOM_TEMPERATURE = 30;

function clearFryerInterval() {
  if (store.fryerState.intervalId) {
    clearInterval(store.fryerState.intervalId);
    store.fryerState.intervalId = null;
  }
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function getRandomOffset(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function getHeatingStepByApiLevel(levelApi) {
  var levelMap = {
    1: 1,
    2: 2,
    3: 3,
    4: 4,
    5: 5
  };

  return levelMap[levelApi] || 3;
}

function buildFryerData() {
  return {
    status: store.fryerState.status,
    suhu_target: store.fryerState.suhu_target,
    suhu_real: store.fryerState.suhu_real,
    waktu: store.fryerState.waktu,
    level_api: store.fryerState.level_api,
    mode_pemanasan: store.fryerState.mode_pemanasan,
    fluktuasi: {
      min: store.fryerState.fluktuasi_min,
      max: store.fryerState.fluktuasi_max
    }
  };
}

function updateFryerTemperature() {
  var state = store.fryerState;
  var levelStep = getHeatingStepByApiLevel(state.level_api);
  var randomOffset = getRandomOffset(state.fluktuasi_min, state.fluktuasi_max);
  var nextTemperature = state.suhu_real;

  if (state.suhu_real < state.suhu_target) {
    state.mode_pemanasan = 'HEATING';
    nextTemperature = state.suhu_real + levelStep + randomOffset;
  } else {
    state.mode_pemanasan = 'STABILIZING';
    nextTemperature = state.suhu_target + randomOffset;

    if (state.level_api <= 2) {
      nextTemperature -= 2;
    } else if (state.level_api >= 4) {
      nextTemperature += 2;
    }
  }

  state.suhu_real = clamp(nextTemperature, ROOM_TEMPERATURE, state.suhu_target + 10);

  console.log('[FRYER] Update suhu:', {
    status: state.status,
    suhu_real: state.suhu_real,
    suhu_target: state.suhu_target,
    level_api: state.level_api,
    mode_pemanasan: state.mode_pemanasan
  });
}

router.post('/start', function(req, res) {
  try {
    var suhu = Number(req.body.suhu);
    var waktu = Number(req.body.waktu);
    var levelApi = req.body.level_api == null ? 3 : Number(req.body.level_api);

    if (!Number.isFinite(suhu) || !Number.isFinite(waktu) || suhu <= 0 || waktu <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Input suhu dan waktu harus berupa angka lebih dari 0.'
      });
    }

    if (!Number.isInteger(levelApi) || levelApi < MIN_API_LEVEL || levelApi > MAX_API_LEVEL) {
      return res.status(400).json({
        success: false,
        message: 'Level api harus berupa angka 1 sampai 5.'
      });
    }

    clearFryerInterval();

    store.fryerState.status = 'ON';
    store.fryerState.suhu_target = suhu;
    store.fryerState.suhu_real = ROOM_TEMPERATURE;
    store.fryerState.waktu = waktu;
    store.fryerState.level_api = levelApi;
    store.fryerState.mode_pemanasan = 'HEATING';

    console.log('[FRYER] Start:', {
      suhu_target: store.fryerState.suhu_target,
      waktu: store.fryerState.waktu,
      level_api: store.fryerState.level_api
    });

    store.fryerState.intervalId = setInterval(function() {
      updateFryerTemperature();
    }, 1000);

    return res.status(200).json({
      success: true,
      message: 'Fryer berhasil dinyalakan.',
      data: buildFryerData()
    });
  } catch (error) {
    console.log('[FRYER] Error start:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat memulai fryer.'
    });
  }
});

router.get('/status', function(req, res) {
  try {
    return res.status(200).json({
      success: true,
      data: buildFryerData()
    });
  } catch (error) {
    console.log('[FRYER] Error status:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat mengambil status fryer.'
    });
  }
});

router.post('/fire', function(req, res) {
  try {
    var levelApi = Number(req.body.level_api);

    if (!Number.isInteger(levelApi) || levelApi < MIN_API_LEVEL || levelApi > MAX_API_LEVEL) {
      return res.status(400).json({
        success: false,
        message: 'Level api harus berupa angka 1 sampai 5.'
      });
    }

    store.fryerState.level_api = levelApi;

    if (store.fryerState.status === 'ON') {
      store.fryerState.mode_pemanasan = store.fryerState.suhu_real < store.fryerState.suhu_target
        ? 'HEATING'
        : 'STABILIZING';
    }

    console.log('[FRYER] Ubah level api:', {
      level_api: store.fryerState.level_api,
      status: store.fryerState.status
    });

    return res.status(200).json({
      success: true,
      message: 'Level api berhasil diperbarui.',
      data: buildFryerData()
    });
  } catch (error) {
    console.log('[FRYER] Error fire:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat mengubah level api.'
    });
  }
});

router.post('/stop', function(req, res) {
  try {
    clearFryerInterval();

    store.fryerState.status = 'OFF';
    store.fryerState.mode_pemanasan = 'IDLE';
    store.fryerState.suhu_real = ROOM_TEMPERATURE;

    console.log('[FRYER] Stop:', {
      status: store.fryerState.status,
      suhu_real: store.fryerState.suhu_real,
      level_api: store.fryerState.level_api
    });

    return res.status(200).json({
      success: true,
      message: 'Fryer berhasil dimatikan.',
      data: buildFryerData()
    });
  } catch (error) {
    console.log('[FRYER] Error stop:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat mematikan fryer.'
    });
  }
});

module.exports = router;
