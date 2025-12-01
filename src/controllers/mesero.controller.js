const Pedido = require('../models/pedido.model');
const Mesa = require('../models/mesa.model');

// Lista pedidos del mesero
const getPedidosMesero = async (req, res) => {
  try {
    const meseroId = req.appUser?.id || req.appUser?._id;
    const pedidos = await Pedido.find({ mesero: meseroId })
      .populate('mesa', 'nombre capacidad estado')
      .sort({ createdAt: -1 })
      .lean();
    res.json(pedidos);
  } catch (error) {
    console.error('[mesero:getPedidos] error', error);
    res.status(500).json({ message: 'Error getting pedidos' });
  }
};

// Crea pedido para un mesero
const createPedidoMesero = async (req, res) => {
  try {
    const meseroId = req.appUser?.id || req.appUser?._id;
    const { mesa, items, notas } = req.body;

    const pedido = await Pedido.create({
      mesa,
      mesero: meseroId,
      items: Array.isArray(items) ? items : [],
      notas,
      estadoComanda: 'EN_PREPARACION',
    });

    // Mesa a OCUPADA al crear pedido
    if (mesa) {
      await Mesa.findByIdAndUpdate(mesa, { estado: 'OCUPADA' });
    }

    res.status(201).json(pedido);
  } catch (error) {
    console.error('[mesero:createPedido] error', error);
    res.status(500).json({ message: 'Error creating pedido' });
  }
};

// Actualiza estado de pedido (solo el mesero dueño o admin)
const updateEstadoPedidoMesero = async (req, res) => {
  try {
    const meseroId = req.appUser?.id || req.appUser?._id;
    const role = req.appUser?.role;
    const meseroIdStr = meseroId ? meseroId.toString() : null;
    const { id } = req.params;
    const { estadoComanda } = req.body;

    if (role !== 'ADMIN') {
      return res.status(403).json({ message: 'Solo admin puede cambiar estado de pedidos' });
    }

    const allowed = ['EN_PREPARACION', 'LISTA', 'ENTREGADA'];
    if (!allowed.includes(estadoComanda)) {
      return res.status(400).json({ message: 'Estado inválido' });
    }

    const pedido = await Pedido.findOneAndUpdate({ _id: id }, { estadoComanda }, { new: true }).populate(
      'mesa',
      'nombre'
    );

    if (!pedido) {
      return res.status(404).json({ message: 'Pedido no encontrado' });
    }

    res.json(pedido);
  } catch (error) {
    console.error('[mesero:updatePedido] error', error);
    res.status(500).json({ message: 'Error updating pedido' });
  }
};

module.exports = { getPedidosMesero, createPedidoMesero, updateEstadoPedidoMesero };
