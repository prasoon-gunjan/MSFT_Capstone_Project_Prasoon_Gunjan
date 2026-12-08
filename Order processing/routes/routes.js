const express = require('express');
const router = express.Router();
const { processOrder } = require('../controllers/controller');

router.post('/process', processOrder);
router.get('/locations', async (req, res) => {
  const Warehouse = require('../models/Warehouse');
  const Hotspot = require('../models/Hotspot');
  const [warehouses, hotspots] = await Promise.all([Warehouse.find({ active: true }), Hotspot.find({ active: true })]);
  res.json({ warehouses, hotspots });
});

module.exports = router;
