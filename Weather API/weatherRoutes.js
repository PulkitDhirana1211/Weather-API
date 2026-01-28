const express = require('express');
const weatherController = require('./weatherController')

const router = express.Router();

router.route('/:location/:date')
    .get(weatherController.getWeather);

router.route('/cache/clear')
    .get(weatherController.clearAllCache)

module.exports = router;