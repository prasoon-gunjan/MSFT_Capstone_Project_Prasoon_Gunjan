const mongoose = require('mongoose');
const warehouseSchema = new mongoose.Schema({
  name: { type: String, required: true },
  x: { type: Number, required: true },
  y: { type: Number, required: true },
  active: { type: Boolean, default: true }
});
module.exports = mongoose.models.Warehouse || mongoose.model('Warehouse', warehouseSchema);
