var fryerState = {
  status: 'OFF',
  suhu_target: 0,
  suhu_real: 30,
  waktu: 0,
  intervalId: null,
  level_api: 3,
  mode_pemanasan: 'IDLE',
  fluktuasi_min: -10,
  fluktuasi_max: 10
};

var produksiList = [];
var penjualanList = [];

module.exports = {
  fryerState: fryerState,
  produksiList: produksiList,
  penjualanList: penjualanList
};
