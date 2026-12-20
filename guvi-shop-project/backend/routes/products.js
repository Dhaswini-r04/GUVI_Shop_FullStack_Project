const router = require('express').Router();
const Product = require('../models/Product');
const { protect, adminOnly } = require('../middleware/auth');
router.get('/', async (req, res, next) => { try {
  const filter = { active: true };
  if (req.query.category && req.query.category !== 'All') filter.category = req.query.category;
  if (req.query.q) filter.$text = { $search: String(req.query.q).slice(0, 100) };
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1), limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));
  const sort = req.query.sort === 'price_asc' ? { price: 1 } : req.query.sort === 'price_desc' ? { price: -1 } : req.query.sort === 'rating' ? { rating: -1 } : { createdAt: -1 };
  const [items, total] = await Promise.all([Product.find(filter).sort(sort).skip((page-1)*limit).limit(limit), Product.countDocuments(filter)]);
  res.json({ items, page, pages: Math.ceil(total/limit), total });
} catch (e) { next(e); } });
router.get('/:id', async (req, res, next) => { try { const p = await Product.findOne({ _id: req.params.id, active: true }); if (!p) return res.status(404).json({ message: 'Product not found.' }); res.json(p); } catch (e) { next(e); } });
router.post('/', protect, adminOnly, async (req, res, next) => { try { const p = await Product.create(req.body); res.status(201).json(p); } catch(e) { next(e); } });
router.patch('/:id', protect, adminOnly, async (req, res, next) => { try { const p = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }); if (!p) return res.status(404).json({ message: 'Product not found.' }); res.json(p); } catch(e) { next(e); } });
router.delete('/:id', protect, adminOnly, async (req, res, next) => { try { const p = await Product.findByIdAndUpdate(req.params.id, { active: false }, { new: true }); if (!p) return res.status(404).json({ message: 'Product not found.' }); res.json({ message: 'Product archived.', product: p }); } catch(e) { next(e); } });
module.exports = router;
