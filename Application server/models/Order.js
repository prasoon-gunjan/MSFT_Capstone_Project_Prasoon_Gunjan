const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: [{
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Item' },
    name: String,
    quantity: { type: Number, min: 1 },
    price: Number,
    image: String
  }],
  totalAmount: { type: Number, required: true },
  status: { type: String, default: 'Placed' },
  deliveryMinutes: { type: Number, default: null },
  fulfilment: { type: mongoose.Schema.Types.Mixed, default: {} },
  lifecycle: [{
    status: String,
    message: String,
    at: { type: Date, default: Date.now }
  }]
}, { timestamps: true });

module.exports = mongoose.models.Order || mongoose.model('Order', orderSchema);
