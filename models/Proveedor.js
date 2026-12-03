const mongoose = require('mongoose');

const proveedorSchema = new mongoose.Schema({
  nombreEmpresa: { type: String, required: true },
  contacto:      { type: String },
  telefono:      { type: String },
  direccion:     [{ type: String }]
}, { collection: 'Proveedores' }); 

module.exports = mongoose.model('Proveedor', proveedorSchema);