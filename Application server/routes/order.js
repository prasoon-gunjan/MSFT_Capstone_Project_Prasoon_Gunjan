const express = require('express');
const router = express.Router();
const auth = require('../middleware/middleware');
const Item = require('../models/Item');
const Order = require('../models/Order');

router.get('/products', async (req, res) => {
  const products = await Item.find({ isActive: true, stock: { $gt: 0 } }).sort({ category: 1, name: 1 });
  res.json({ products });
});

router.get('/history', auth, async (req, res) => {
  const orders = await Order.find({ user: req.user.id }).sort({ createdAt: -1 }).limit(20);
  res.json({ orders });
});

router.post('/checkout', auth, async (req, res) => {
  try {
    const { items, location } = req.body;
    if (!Array.isArray(items) || !items.length) return res.status(400).json({ message: 'Your cart is empty.' });
    const normalized = [];
    for (const line of items) {
      const quantity = Math.floor(Number(line.quantity));
      if (!line.productId || !Number.isInteger(quantity) || quantity < 1) return res.status(400).json({ message: 'Invalid cart item.' });
      const product = await Item.findOne({ _id: line.productId, isActive: true });
      if (!product || product.stock < quantity) return res.status(400).json({ message: `${product?.name || 'A product'} is out of stock for the selected quantity.` });
      normalized.push({ product, quantity });
    }
    const totalAmount = normalized.reduce((sum, row) => sum + row.product.price * row.quantity, 0);
    const order = await Order.create({
      user: req.user.id,
      items: normalized.map(({ product, quantity }) => ({ product: product._id, name: product.name, quantity, price: product.price, image: product.image })),
      totalAmount,
      status: 'Placed',
      lifecycle: [{ status: 'Placed', message: 'Order received successfully.' }]
    });
    // Reserve inventory only after the order record has been created.
    for (const { product, quantity } of normalized) await Item.updateOne({ _id: product._id, stock: { $gte: quantity } }, { $inc: { stock: -quantity } });
    const userLocation = location && Number.isFinite(Number(location.x)) && Number.isFinite(Number(location.y))
      ? { x: Number(location.x), y: Number(location.y) }
      : { x: 5, y: 5 };
    try {
      const response = await fetch(`${process.env.PICKER_SERVICE_URL || 'http://localhost:5001'}/api/fulfilment/process`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId: String(order._id), items: order.items, userLocation })
      });
      if (response.ok) {
        const fulfilment = await response.json();
        order.fulfilment = fulfilment;
        order.deliveryMinutes = fulfilment.estimatedMinutes;
        order.status = 'Processing';
        order.lifecycle.push({ status: 'Processing', message: 'Warehouse selected; picking and packing started.' });
        await order.save();
      } else {
        console.warn('Picker service returned', response.status);
      }
    } catch (error) {
      console.warn('Picker service unavailable; order remains placed:', error.message);
    }
    res.status(201).json({ order });
  } catch (error) {
    console.error('Checkout:', error);
    res.status(500).json({ message: 'Unable to place order.' });
  }
});

router.get('/:id', auth, async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, user: req.user.id });
  if (!order) return res.status(404).json({ message: 'Order not found.' });
  res.json({ order });
});

module.exports = router;
