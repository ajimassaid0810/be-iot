var express = require('express');
var router = express.Router();

var store = require('../data/store');

router.post('/', function(req, res) {
  try {
    var menu = req.body.menu;
    var jumlah = Number(req.body.jumlah);
    var harga = Number(req.body.harga);
    var total = Number(req.body.total);

    if (!menu || !Number.isFinite(jumlah) || jumlah <= 0 || !Number.isFinite(harga) || harga < 0 || !Number.isFinite(total) || total < 0) {
      return res.status(400).json({
        success: false,
        message: 'Input penjualan tidak valid.'
      });
    }

    var dataPenjualan = {
      id: store.penjualanList.length + 1,
      menu: menu,
      jumlah: jumlah,
      harga: harga,
      total: total,
      created_at: new Date().toISOString()
    };

    store.penjualanList.push(dataPenjualan);

    console.log('[PENJUALAN] Data baru:', dataPenjualan);

    return res.status(201).json({
      success: true,
      message: 'Data penjualan berhasil ditambahkan.',
      data: dataPenjualan
    });
  } catch (error) {
    console.log('[PENJUALAN] Error create:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat menyimpan data penjualan.'
    });
  }
});

router.get('/', function(req, res) {
  try {
    return res.status(200).json({
      success: true,
      data: store.penjualanList
    });
  } catch (error) {
    console.log('[PENJUALAN] Error list:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat mengambil data penjualan.'
    });
  }
});

module.exports = router;
