const mongoose = require('mongoose');
const orderSchema = new mongoose.Schema({
  orderNumber: { type: String, unique: true, index: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: [{ product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true }, name: String, image: String, price: Number, quantity: { type: Number, min: 1, required: true } }],
  shippingAddress: { name: { type: String, required: true }, email: { type: String, required: true }, phone: { type: String, required: true }, address: { type: String, required: true }, city: { type: String, required: true }, postalCode: { type: String, required: true } },
  subtotal: { type: Number, required: true, min: 0 }, shippingFee: { type: Number, required: true, min: 0 }, total: { type: Number, required: true, min: 0 },
  paymentMethod: { type: String, enum: ['cod', 'demo'], default: 'cod' },
  paymentStatus: { type: String, enum: ['pending', 'paid', 'failed', 'refunded'], default: 'pending' },
  status: { type: String, enum: ['Processing', 'Confirmed', 'Packed', 'Shipped', 'Delivered', 'Cancelled'], default: 'Processing' }
}, { timestamps: true });
module.exports = mongoose.model('Order', orderSchema);
