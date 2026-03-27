var express = require('express');
var router = express.Router();

var store = require('../data/store');

router.post('/', function(req, res) {
  try {
    var menu = req.body.menu;
    var jumlah = Number(req.body.jumlah);
    var status = req.body.status;

    if (!menu || !status || !Number.isFinite(jumlah) || jumlah <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Input produksi tidak valid.'
      });
    }

    var dataProduksi = {
      id: store.produksiList.length + 1,
      menu: menu,
      jumlah: jumlah,
      status: status,
      created_at: new Date().toISOString()
    };

    store.produksiList.push(dataProduksi);

    console.log('[PRODUKSI] Data baru:', dataProduksi);

    return res.status(201).json({
      success: true,
      message: 'Data produksi berhasil ditambahkan.',
      data: dataProduksi
    });
  } catch (error) {
    console.log('[PRODUKSI] Error create:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat menyimpan data produksi.'
    });
  }
});

router.get('/', function(req, res) {
  try {
    return res.status(200).json({
      success: true,
      data: store.produksiList
    });
  } catch (error) {
    console.log('[PRODUKSI] Error list:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat mengambil data produksi.'
    });
  }
});

module.exports = router;
