require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const config = require('config');
const cors = require('cors');
const authRoutes = require('./routes/auth');
const orderRoutes = require('./routes/order');
const userRoutes = require('./routes/users');
const recommendationRoutes = require('./routes/recommendations');
const Item = require('./models/Item');

const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN ? process.env.CLIENT_ORIGIN.split(',') : true }));
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (req, res) => res.json({ status: 'ok', service: 'application-server' }));
app.use('/api/auth', authRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/users', userRoutes);
app.use('/api/recommendations', recommendationRoutes);

async function seedProducts() {
  if (await Item.countDocuments() > 0) return;
  await Item.insertMany([
    { name: 'Fresh Bananas', description: 'Naturally sweet bananas, 6 pieces', category: 'Fruits & Vegetables', price: 45, stock: 60, image: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=600', tags: ['fruit', 'fresh', 'breakfast'] },
    { name: 'Farm Fresh Milk', description: 'Pasteurised toned milk, 1 litre', category: 'Dairy & Eggs', price: 60, stock: 45, image: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=600', tags: ['dairy', 'milk', 'breakfast'] },
    { name: 'Brown Bread', description: 'Whole wheat bread, 400 g', category: 'Bakery', price: 50, stock: 35, image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600', tags: ['bakery', 'breakfast'] },
    { name: 'Farm Eggs', description: 'Farm fresh eggs, pack of 6', category: 'Dairy & Eggs', price: 72, stock: 40, image: 'https://images.unsplash.com/photo-1506976785307-8732e854ad03?w=600', tags: ['protein', 'eggs', 'breakfast'] },
    { name: 'Potato', description: 'Fresh potatoes, 1 kg', category: 'Fruits & Vegetables', price: 38, stock: 80, image: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=600', tags: ['vegetable', 'fresh'] },
    { name: 'Tomatoes', description: 'Fresh red tomatoes, 500 g', category: 'Fruits & Vegetables', price: 30, stock: 65, image: 'https://images.unsplash.com/photo-1546094096-0df4bcaaa337?w=600', tags: ['vegetable', 'fresh'] },
    { name: 'Orange Juice', description: 'Refreshing juice, 1 litre', category: 'Beverages', price: 110, stock: 25, image: 'https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=600', tags: ['juice', 'beverage'] },
    { name: 'Potato Chips', description: 'Classic salted chips,  pack', category: 'Snacks', price: 35, stock: 50, image: 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=600', tags: ['snack', 'salty'] },
    { name: 'Dishwash Liquid', description: 'Lemon dishwash liquid, 500 ml', category: 'Home Care', price: 99, stock: 20, image: 'https://images.unsplash.com/photo-1585421514738-01798e348b17?w=600', tags: ['cleaning', 'home'] }
  ]);
  console.log('Demo inventory seeded.');
}

const PORT = process.env.PORT || config.get('port') || 5000;
mongoose.connect(process.env.MONGO_URI || config.get('mongoURI'))
  .then(async () => {
    console.log('MongoDB Connected...');
    await seedProducts();
    app.listen(PORT, () => console.log(`Application server running on http://localhost:${PORT}`));
  })
  .catch(error => { console.error('MongoDB connection failed:', error.message); process.exit(1); });

module.exports = app;
