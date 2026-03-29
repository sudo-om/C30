const mongoose = require('mongoose');

const couponHistorySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  usedAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('CouponHistory', couponHistorySchema);
