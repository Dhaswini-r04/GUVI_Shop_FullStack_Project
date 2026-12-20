const router = require('express').Router();
const mongoose = require('mongoose');
const Order = require('../models/Order');
const Product = require('../models/Product');
const { protect, adminOnly } = require('../middleware/auth');
router.use(protect);
router.post('/', async (req, res, next) => {
  const session = await mongoose.startSession();
  try {
    const { items, shippingAddress, paymentMethod = 'cod' } = req.body;
    if (!Array.isArray(items) || !items.length || items.length > 50) return res.status(400).json({ message: 'Add between 1 and 50 items to your order.' });
    const required = ['name','email','phone','address','city','postalCode'];
    if (!shippingAddress || required.some(k => !String(shippingAddress[k] || '').trim())) return res.status(400).json({ message: 'Complete all delivery address fields.' });
    if (!['cod','demo'].includes(paymentMethod)) return res.status(400).json({ message: 'Unsupported payment method.' });
    let created;
    await session.withTransaction(async () => {
      const normalized = new Map();
      for (const item of items) { const id = String(item.productId || item.product || ''); const qty = Number(item.quantity); if (!mongoose.isValidObjectId(id) || !Number.isInteger(qty) || qty < 1 || qty > 99) throw Object.assign(new Error('Each item must have a valid product and quantity (1–99).'), { status: 400 }); normalized.set(id, (normalized.get(id) || 0) + qty); }
      const rows = [];
      for (const [id, quantity] of normalized) {
        const p = await Product.findOneAndUpdate({ _id: id, active: true, stock: { $gte: quantity } }, { $inc: { stock: -quantity } }, { new: true, session });
        if (!p) throw Object.assign(new Error('A product is unavailable or does not have enough stock.'), { status: 409 });
        rows.push({ product: p._id, name: p.name, image: p.image, price: p.price, quantity });
      }
      const subtotal = rows.reduce((s, x) => s + x.price * x.quantity, 0), shippingFee = subtotal === 0 || subtotal >= 2000 ? 0 : 99;
      [created] = await Order.create([{ orderNumber: 'GV' + Date.now().toString().slice(-8) + Math.floor(Math.random()*90+10), user: req.user._id, items: rows, shippingAddress, subtotal, shippingFee, total: subtotal + shippingFee, paymentMethod }], { session });
    });
    res.status(201).json({ order: created });
  } catch(e) { next(e); } finally { await session.endSession(); }
});
router.get('/mine', async (req, res, next) => { try { res.json({ orders: await Order.find({ user: req.user._id }).sort({ createdAt: -1 }) }); } catch(e) { next(e); } });
router.get('/', adminOnly, async (req, res, next) => { try { const orders = await Order.find().populate('user','name email').sort({ createdAt: -1 }).limit(500); res.json({ orders }); } catch(e) { next(e); } });
router.patch('/:id/status', adminOnly, async (req, res, next) => { try { const allowed = ['Processing','Confirmed','Packed','Shipped','Delivered','Cancelled']; if (!allowed.includes(req.body.status)) return res.status(400).json({ message: 'Invalid order status.' }); const order = await Order.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true, runValidators: true }); if (!order) return res.status(404).json({ message: 'Order not found.' }); res.json({ order }); } catch(e) { next(e); } });
module.exports = router;
