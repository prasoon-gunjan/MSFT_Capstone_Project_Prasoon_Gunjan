const express = require('express');
const router = express.Router();
const auth = require('../middleware/middleware');
const Item = require('../models/Item');
const Order = require('../models/Order');
const config = require('config');
const apiKey = process.env.GEMINI_API_KEY;

router.get('/', auth, async (req, res) => {
  try {
    const [products, history] = await Promise.all([
      Item.find({ isActive: true, stock: { $gt: 0 } }).lean(),
      Order.find({ user: req.user.id }).sort({ createdAt: -1 }).limit(10).lean()
    ]);
    if (!products.length) return res.json({ recommendations: [] });

    const purchasedNames = history.flatMap(order => order.items.map(item => item.name));
    const apiKey = process.env.GEMINI_API_KEY || config.get('your-gemini-Api-Key');
    let recommendedIds = [];

    if (apiKey) {
      try {
        const { GoogleGenerativeAI } = require('@google/generative-ai');
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
        const prompt = `You are a helpful quick-commerce shopping assistant. Recommend up to 6 products ONLY from this inventory. Consider purchase history, variety, and stock. Return only valid JSON array of product MongoDB IDs, no markdown. Inventory: ${JSON.stringify(products.map(p => ({ id: String(p._id), name: p.name, category: p.category, tags: p.tags, stock: p.stock })))}. Purchase history: ${JSON.stringify(purchasedNames)}.`;
        const result = await model.generateContent(prompt);
        const raw = (await result.response).text().replace(/```json|```/g, '').trim();
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) recommendedIds = parsed.map(String);
      } catch (aiError) {
        console.warn('Gemini recommendation fallback:', aiError.message);
      }
    }

    let recommendations = recommendedIds.length
      ? products.filter(p => recommendedIds.includes(String(p._id))).slice(0, 6)
      : [];
    if (!recommendations.length) {
      const bought = new Set(purchasedNames.map(name => name.toLowerCase()));
      recommendations = products
        .map(p => ({ ...p, score: (p.tags || []).filter(tag => purchasedNames.some(n => n.toLowerCase().includes(tag.toLowerCase()))).length + (bought.has(p.name.toLowerCase()) ? -2 : 1) }))
        .sort((a, b) => b.score - a.score).slice(0, 6);
    }
    res.json({ recommendations });
  } catch (error) {
    console.error('Recommendations:', error);
    res.status(500).json({ message: 'Unable to generate recommendations.' });
  }
});

module.exports = router;
