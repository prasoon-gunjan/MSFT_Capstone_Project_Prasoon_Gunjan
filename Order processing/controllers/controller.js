const Warehouse = require('../models/Warehouse');
const Hotspot = require('../models/Hotspot');
const { euclideanDistance, nearestPoint, delay } = require('../utils/utils');
const orderSchema = new (require('mongoose').Schema)({
  status: String,
  lifecycle: [{ status: String, message: String, at: { type: Date, default: Date.now } }]
}, { strict: false });
const Order = require('mongoose').models.Order || require('mongoose').model('Order', orderSchema);

async function processOrder(req, res) {
  try {
    const { orderId, items = [], userLocation } = req.body;
    const x = Number(userLocation?.x), y = Number(userLocation?.y);
    if (!orderId || !Number.isFinite(x) || !Number.isFinite(y) || !Array.isArray(items) || !items.length) {
      return res.status(400).json({ message: 'orderId, items and valid user coordinates are required.' });
    }
    const [warehouses, hotspots] = await Promise.all([
      Warehouse.find({ active: true }).lean(), Hotspot.find({ active: true }).lean()
    ]);
    const warehouseMatch = nearestPoint({ x, y }, warehouses);
    if (!warehouseMatch) return res.status(503).json({ message: 'No active warehouses are configured.' });
    const hotspotMatch = nearestPoint(warehouseMatch.point, hotspots);
    if (!hotspotMatch) return res.status(503).json({ message: 'No active delivery hotspots are configured.' });

    const totalQuantity = items.reduce((sum, item) => sum + Math.max(1, Number(item.quantity) || 1), 0);
    const pickingSeconds = Math.max(8, totalQuantity * 5);
    const packingSeconds = Math.max(6, totalQuantity * 2);
    const distanceUnits = warehouseMatch.distance + hotspotMatch.distance;
    // Simulation scale: one coordinate unit represents 45 seconds of travel.
    const deliverySeconds = Math.max(60, distanceUnits * 45);
    const estimatedMinutes = Math.ceil((pickingSeconds + packingSeconds + deliverySeconds) / 60);

    // Timers update the shared order record asynchronously, simulating live fulfilment.
    setTimeout(async () => {
      try {
        await Order.updateOne({ _id: orderId }, {
          $set: { status: 'Processing' },
          $push: { lifecycle: { status: 'Processing', message: 'Picking completed; items are being packed.', at: new Date() } }
        });
        console.log(`Order ${orderId}: picking complete`);
      } catch (error) { console.error('Picking status update:', error.message); }
    }, pickingSeconds * 1000);
    setTimeout(async () => {
      try {
        await Order.updateOne({ _id: orderId }, {
          $set: { status: 'Out for delivery' },
          $push: { lifecycle: { status: 'Out for delivery', message: 'Packed order handed to the delivery rider.', at: new Date() } }
        });
        console.log(`Order ${orderId}: out for delivery`);
      } catch (error) { console.error('Delivery status update:', error.message); }
    }, (pickingSeconds + packingSeconds) * 1000);
    setTimeout(async () => {
      try {
        await Order.updateOne({ _id: orderId }, {
          $set: { status: 'Delivered' },
          $push: { lifecycle: { status: 'Delivered', message: 'Simulated delivery completed successfully.', at: new Date() } }
        });
        console.log(`Order ${orderId}: delivered`);
      } catch (error) { console.error('Delivered status update:', error.message); }
    }, (pickingSeconds + packingSeconds + deliverySeconds) * 1000);

    return res.status(202).json({
      orderId,
      warehouse: { id: warehouseMatch.point._id, name: warehouseMatch.point.name, x: warehouseMatch.point.x, y: warehouseMatch.point.y },
      hotspot: { id: hotspotMatch.point._id, name: hotspotMatch.point.name, x: hotspotMatch.point.x, y: hotspotMatch.point.y },
      distances: {
        warehouseToUser: Number(warehouseMatch.distance.toFixed(2)),
        hotspotToWarehouse: Number(hotspotMatch.distance.toFixed(2)),
        total: Number(distanceUnits.toFixed(2))
      },
      timing: {
        pickingSeconds, packingSeconds, deliverySeconds,
        estimatedSeconds: Math.ceil(pickingSeconds + packingSeconds + deliverySeconds)
      },
      estimatedMinutes,
      simulation: 'Picking and packing delays are simulated with setTimeout; delivery duration is estimated from coordinate distance.'
    });
  } catch (error) {
    console.error('Fulfilment simulation:', error);
    res.status(500).json({ message: 'Unable to simulate fulfilment.' });
  }
}

module.exports = { processOrder };
