require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const pickerConfig = require('./config/picker.json');
const routes = require('./routes/routes');
const Warehouse = require('./models/Warehouse');
const Hotspot = require('./models/Hotspot');

const app = express();
const PORT = process.env.PORT || pickerConfig.port || 5001;
const MONGODB_URI_PICKER = process.env.MONGO_URI || pickerConfig.mongoDBuri;
app.use(cors());
app.use(express.json());
app.get('/api/health', (req, res) => res.json({ status: 'ok', service: 'order-processing' }));
app.use('/api/fulfilment', routes);

async function seedLocations() {
  if (await Warehouse.countDocuments() === 0) {
    await Warehouse.insertMany([
      { name: 'Indiranagar Dark Store', x: 2, y: 3 },
      { name: 'HSR Layout Dark Store', x: 8, y: 4 },
      { name: 'Koramangala Dark Store', x: 5, y: 8 }
    ]);
  }
  if (await Hotspot.countDocuments() === 0) {
    await Hotspot.insertMany([
      { name: 'Indiranagar Rider Hub', x: 1, y: 2 },
      { name: 'HSR Rider Hub', x: 9, y: 3 },
      { name: 'Koramangala Rider Hub', x: 5, y: 9 },
      { name: 'BTM Rider Hub', x: 7, y: 8 }
    ]);
  }
}

mongoose.connect(MONGODB_URI_PICKER)
  .then(async () => {
    console.log('Picker MongoDB connected.');
    await seedLocations();
    app.listen(PORT, () => console.log(`Picker service listening on http://localhost:${PORT}`));
  })
  .catch(error => { console.error('Picker MongoDB connection failed:', error.message); process.exit(1); });

module.exports = app;
