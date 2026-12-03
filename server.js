require('dotenv').config();
const express  = require('express');
const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');
const jwt      = require('jsonwebtoken');
const cors     = require('cors');
const path     = require('path');

const User      = require('./models/User');
const Product   = require('./models/Product');
const Venta     = require('./models/Venta');
const Cliente   = require('./models/Cliente');
const Proveedor = require('./models/Proveedor');

const app = express();
app.use(express.json());
app.use(cors());
app.use(express.static(path.join(__dirname, 'public')));

// ── Conectar MongoDB Atlas ──────────────────────────
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ MongoDB Atlas conectado. Base:', mongoose.connection.name))
  .catch(err => console.error('❌ Error MongoDB:', err));

// ── Middlewares ─────────────────────────────────────
function verifyToken(req, res, next) {
  const token = req.headers['authorization']?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Sin token' });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Token inválido' });
  }
}

function soloAdmin(req, res, next) {
  if (req.user.rol !== 'admin')
    return res.status(403).json({ error: 'Acceso solo para administradores' });
  next();
}

// ── AUTH ────────────────────────────────────────────

app.post('/api/register', async (req, res) => {
  try {
    const { nombre, email, username, password } = req.body;
    const hash = await bcrypt.hash(password, 10);
    const user = await User.create({ nombre, email, username, password: hash });
    res.json({ message: 'Usuario registrado', user });
  } catch (e) {
    res.status(400).json({ error: 'El usuario o email ya existe' });
  }
});

app.post('/api/login', async (req, res) => {
  const { username, password } = req.body;
  const user = await User.findOne({ username });
  if (!user || !(await bcrypt.compare(password, user.password)))
    return res.status(401).json({ error: 'Usuario o contraseña incorrectos' });

  const token = jwt.sign(
    { id: user._id, rol: user.rol, nombre: user.nombre },
    process.env.JWT_SECRET,
    { expiresIn: '8h' }
  );
  res.json({ token, rol: user.rol, nombre: user.nombre });
});

// ── PRODUCTOS ───────────────────────────────────────

app.get('/api/products', async (req, res) => {
  try {
    const products = await Product.find();
    console.log(`Productos encontrados: ${products.length}`);
    res.json(products);
  } catch (e) {
    console.error('Error al leer productos:', e.message);
    res.status(500).json({ error: e.message });
  }
});

app.post('/api/products', verifyToken, soloAdmin, async (req, res) => {
  const product = await Product.create(req.body);
  res.json(product);
});

app.put('/api/products/:id', verifyToken, soloAdmin, async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(product);
});

app.delete('/api/products/:id', verifyToken, soloAdmin, async (req, res) => {
  await Product.findByIdAndDelete(req.params.id);
  res.json({ message: 'Producto eliminado' });
});

// ── PROVEEDORES ─────────────────────────────────────

app.get('/api/proveedores', verifyToken, soloAdmin, async (req, res) => {
  const proveedores = await Proveedor.find();
  res.json(proveedores);
});

app.post('/api/proveedores', verifyToken, soloAdmin, async (req, res) => {
  const proveedor = await Proveedor.create(req.body);
  res.json(proveedor);
});

// ── CLIENTES ────────────────────────────────────────

app.get('/api/clientes', verifyToken, soloAdmin, async (req, res) => {
  const clientes = await Cliente.find();
  res.json(clientes);
});

app.post('/api/clientes', verifyToken, soloAdmin, async (req, res) => {
  const cliente = await Cliente.create(req.body);
  res.json(cliente);
});

// ── VENTAS / TICKETS ────────────────────────────────

// Cliente genera venta al pagar
app.post('/api/ventas', verifyToken, async (req, res) => {
  try {
    const { clienteId, metodoPago, productos, totalVenta, ganancia } = req.body;

    console.log('Datos recibidos:', req.body);

    const venta = await Venta.create({
      clienteId,
      metodoPago,
      productos,
      totalVenta,
      ganancia
    });

    res.json({ message: 'Venta registrada', venta });

  } catch (e) {
    console.error('Error al guardar venta:', e.message);
    res.status(500).json({ error: 'Error al registrar venta', detalle: e.message });
  }
});

// Admin ve todas las ventas
app.get('/api/ventas', verifyToken, soloAdmin, async (req, res) => {
  const ventas = await Venta.find()
    .populate('clienteId', 'nombre telefono')
    .sort({ fecha: -1 });
  res.json(ventas);
});

// ── Iniciar servidor ────────────────────────────────
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Servidor en puerto ${PORT}`);
});
