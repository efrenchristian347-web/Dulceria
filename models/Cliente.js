const mongoose = require('mongoose');

const clienteSchema = new mongoose.Schema({
  nombre:           { type: String, required: true },
  telefono:         { type: String },
  lugarVenta:       { type: String },
  fechaNacimiento:  { type: Date },
  clienteFrecuente: { type: Boolean, default: false }
}, { collection: 'Clientes' }); // ← nombre exacto

module.exports = mongoose.model('Cliente', clienteSchema);
