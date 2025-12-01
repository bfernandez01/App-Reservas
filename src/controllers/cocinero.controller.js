const Pedido = require('../models/pedido.model');
const Mesa = require('../models/mesa.model');

// Todos los pedidos (cocinero ve todos)
const getPedidosCocina = async (_req, res) => {
  try {
    const pedidos = await Pedido.find()
      .populate('mesa', 'nombre capacidad')
      .populate('mesero', 'name email')
      .sort({ createdAt: -1 })
      .lean();
    res.json(pedidos);
  } catch (error) {
    console.error('[cocina:getPedidos] error', error);
    res.status(500).json({ message: 'Error obteniendo pedidos' });
  }
};

// Cambiar estado (cocinero/admin)
const updatePedidoCocina = async (req, res) => {
  try {
    const { id } = req.params;
    const { estadoComanda } = req.body;
    const allowed = ['EN_PREPARACION', 'LISTA', 'ENTREGADA'];
    if (!allowed.includes(estadoComanda)) {
      return res.status(400).json({ message: 'Estado inválido' });
    }

    const pedido = await Pedido.findByIdAndUpdate(
      id,
      { estadoComanda },
      { new: true }
    )
      .populate('mesa', 'nombre')
      .populate('mesero', 'name email');

    if (!pedido) return res.status(404).json({ message: 'Pedido no encontrado' });

    // Si pasa a ENTREGADA, opcionalmente podríamos liberar mesa cuando facturas estén pagadas, pero se maneja en facturas
    res.json(pedido);
  } catch (error) {
    console.error('[cocina:updatePedido] error', error);
    res.status(500).json({ message: 'Error actualizando pedido' });
  }
};

// Detalle de un pedido
const getPedidoDetalle = async (req, res) => {
  try {
    const { id } = req.params;
    const pedido = await Pedido.findById(id)
      .populate('mesa', 'nombre capacidad estado')
      .populate('mesero', 'name email')
      .lean();
    if (!pedido) return res.status(404).json({ message: 'Pedido no encontrado' });
    res.json(pedido);
  } catch (error) {
    console.error('[cocina:getPedidoDetalle] error', error);
    res.status(500).json({ message: 'Error obteniendo detalle' });
  }
};

module.exports = { getPedidosCocina, updatePedidoCocina, getPedidoDetalle };
