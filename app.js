var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');

var indexRouter = require('./routes/index');
var usersRouter = require('./routes/users');
var fryerRouter = require('./routes/fryer');
var produksiRouter = require('./routes/produksi');
var penjualanRouter = require('./routes/penjualan');
var laporanRouter = require('./routes/laporan');

var app = express();

// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'pug');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/', indexRouter);
app.use('/users', usersRouter);
app.use('/fryer', fryerRouter);
app.use('/produksi', produksiRouter);
app.use('/penjualan', penjualanRouter);
app.use('/laporan', laporanRouter);

// catch 404 and forward to error handler
app.use(function(req, res, next) {
  next(createError(404));
});

// error handler
app.use(function(err, req, res, next) {
  // set locals, only providing error in development
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  if (req.originalUrl.indexOf('/fryer') === 0 ||
      req.originalUrl.indexOf('/produksi') === 0 ||
      req.originalUrl.indexOf('/penjualan') === 0 ||
      req.originalUrl.indexOf('/laporan') === 0) {
    console.log('[APP] API Error:', err.message);

    return res.status(err.status || 500).json({
      success: false,
      message: err.message || 'Terjadi kesalahan pada server.'
    });
  }

  // render the error page
  res.status(err.status || 500);
  res.render('error');
});

module.exports = app;
