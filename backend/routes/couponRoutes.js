const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { getDashboard, useCoupon, getHistory } = require('../controllers/couponController');

router.get('/dashboard', auth, getDashboard);
router.post('/use-coupon', auth, useCoupon);
router.get('/history', auth, getHistory);

module.exports = router;
