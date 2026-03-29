const User = require('../models/User');
const CouponHistory = require('../models/CouponHistory');

// GET /api/coupons/dashboard
exports.getDashboard = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    res.json({
      email: user.email,
      totalCoupons: user.totalCoupons,
      couponsRemaining: user.couponsRemaining,
      couponsUsed: user.couponsUsed,
      createdAt: user.createdAt,
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ message: 'Server error. Please try again later.' });
  }
};

// POST /api/coupons/use-coupon
exports.useCoupon = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    if (user.couponsRemaining <= 0) {
      return res.status(400).json({ message: 'No coupons left. You have used all your coupons.' });
    }

    // Check daily usage limit (max 2 per day)
    const DAILY_LIMIT = parseInt(process.env.DAILY_COUPON_LIMIT, 10) || 2;
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    const usedToday = await CouponHistory.countDocuments({
      userId: req.user.id,
      usedAt: { $gte: todayStart, $lte: todayEnd },
    });

    if (usedToday >= DAILY_LIMIT) {
      return res.status(400).json({
        message: `Daily limit reached. You can only use ${DAILY_LIMIT} coupons per day.`,
        usedToday,
        dailyLimit: DAILY_LIMIT,
      });
    }

    // Atomically update user coupon counts
    const updatedUser = await User.findOneAndUpdate(
      { _id: req.user.id, couponsRemaining: { $gt: 0 } },
      {
        $inc: { couponsRemaining: -1, couponsUsed: 1 },
      },
      { new: true }
    ).select('-password');

    if (!updatedUser) {
      return res.status(400).json({ message: 'No coupons left. You have used all your coupons.' });
    }

    // Create history record
    await CouponHistory.create({
      userId: req.user.id,
      usedAt: new Date(),
    });

    res.json({
      message: 'Coupon used successfully!',
      totalCoupons: updatedUser.totalCoupons,
      couponsRemaining: updatedUser.couponsRemaining,
      couponsUsed: updatedUser.couponsUsed,
    });
  } catch (error) {
    console.error('Use coupon error:', error);
    res.status(500).json({ message: 'Server error. Please try again later.' });
  }
};

// GET /api/coupons/history
exports.getHistory = async (req, res) => {
  try {
    const history = await CouponHistory.find({ userId: req.user.id })
      .sort({ usedAt: -1 })
      .lean();

    res.json({ history });
  } catch (error) {
    console.error('History error:', error);
    res.status(500).json({ message: 'Server error. Please try again later.' });
  }
};
