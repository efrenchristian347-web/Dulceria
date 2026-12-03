const mongoose = require('mongoose');

const ventaSchema = new mongoose.Schema({
  fecha:      { type: Date, default: Date.now },
  clienteId:  { type: Number },
  metodoPago: { type: String, default: 'Efectivo' },
  productos: [{
    productoId:     { type: mongoose.Schema.Types.Mixed },
    nombre:         String,
    cantidad:       Number,
    precioUnitario: Number,
    monto:          Number
  }],
  totalVenta: { type: Number, required: true },
  ganancia:   { type: Number }
}, { collection: 'Ventas' });

module.exports = mongoose.model('Venta', ventaSchema);