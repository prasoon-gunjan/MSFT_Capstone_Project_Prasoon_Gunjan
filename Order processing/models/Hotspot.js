const mongoose = require('mongoose');
const hotspotSchema = new mongoose.Schema({
  name: { type: String, required: true },
  x: { type: Number, required: true },
  y: { type: Number, required: true },
  active: { type: Boolean, default: true }
});
module.exports = mongoose.models.Hotspot || mongoose.model('Hotspot', hotspotSchema);
