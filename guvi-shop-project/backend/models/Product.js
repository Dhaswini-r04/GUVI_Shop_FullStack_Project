const mongoose = require('mongoose');
const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 160 },
  category: { type: String, required: true, trim: true },
  description: { type: String, default: '', maxlength: 3000 },
  price: { type: Number, required: true, min: 0 },
  oldPrice: { type: Number, min: 0, default: 0 },
  image: { type: String, default: '' },
  stock: { type: Number, min: 0, default: 10 },
  rating: { type: Number, min: 0, max: 5, default: 4.5 },
  reviews: { type: Number, min: 0, default: 0 },
  tag: { type: String, default: 'NEW' },
  active: { type: Boolean, default: true }
}, { timestamps: true });
productSchema.index({ name: 'text', description: 'text', category: 'text' });
module.exports = mongoose.model('Product', productSchema);
