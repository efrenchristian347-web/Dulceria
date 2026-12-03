const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  usuario: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  productos: [
    {
      producto: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
      nombre: String,
      cantidad: Number,
      precio: Number
    }
  ],
  total: Number,
  fecha: { type: Date, default: Date.now },
  estado: { type: String, default: 'pagado' }
});

module.exports = mongoose.model('Order', orderSchema);