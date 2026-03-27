var express = require('express');
var router = express.Router();

var store = require('../data/store');

router.get('/', function(req, res) {
  try {
    var totalProduksi = store.produksiList.reduce(function(total, item) {
      return total + item.jumlah;
    }, 0);

    var totalPenjualan = store.penjualanList.reduce(function(total, item) {
      return total + item.jumlah;
    }, 0);

    var laporan = {
      total_produksi: totalProduksi,
      total_penjualan: totalPenjualan,
      sisa: totalProduksi - totalPenjualan
    };

    console.log('[LAPORAN] Ringkasan:', laporan);

    return res.status(200).json({
      success: true,
      data: laporan
    });
  } catch (error) {
    console.log('[LAPORAN] Error get:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat membuat laporan.'
    });
  }
});

module.exports = router;
