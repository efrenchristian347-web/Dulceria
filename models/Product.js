const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  _id:            { type: mongoose.Schema.Types.Mixed, default: () => String(new mongoose.Types.ObjectId()) },
  nombre:         { type: String, required: true },
  categoria:      { type: String },
  marca:          { type: String },
  precioCompra:   { type: Number, required: true },
  precioVenta:    { type: Number, required: true },
  proveedorId:    [{ type: Number }],
  fechaCaducidad: { type: Date },
  imagen:         { type: String },
  stock:          { type: Number, default: 0 }
}, { collection: 'Productos', _id: false });

module.exports = mongoose.model('Product', productSchema);