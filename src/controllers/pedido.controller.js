const Pedido = require('../models/pedido.model');
const Mesa = require('../models/mesa.model');

// GET /pedidos
const getPedidos = async (_req, res) => {
  try {
    const pedidos = await Pedido.find().populate('mesa mesero').lean();
    res.json(pedidos);
  } catch (error) {
    console.error('[pedidos:list] error', error);
    res.status(500).json({ message: 'Error getting pedidos' });
  }
};

// POST /pedidos
const createPedido = async (req, res) => {
  try {
    const { mesa, mesero, fechaHoraPedido, estadoComanda, notas } = req.body;
    const pedido = await Pedido.create({
      mesa,
      mesero,
      fechaHoraPedido,
      estadoComanda,
      notas,
    });

    // Libre/Reservada -> Ocupada cuando se crea un pedido
    if (mesa) {
      await Mesa.findByIdAndUpdate(mesa, { estado: 'OCUPADA' });
    }

    res.status(201).json(pedido);
  } catch (error) {
    console.error('[pedidos:create] error', error);
    res.status(500).json({ message: 'Error creating pedido' });
  }
};

// PUT /pedidos/:id
const updatePedido = async (req, res) => {
  try {
    const { id } = req.params;
    const updated = await Pedido.findByIdAndUpdate(id, req.body, { new: true, runValidators: true });
    if (!updated) return res.status(404).json({ message: 'Pedido not found' });
    res.json(updated);
  } catch (error) {
    console.error('[pedidos:update] error', error);
    res.status(500).json({ message: 'Error updating pedido' });
  }
};

// DELETE /pedidos/:id
const deletePedido = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Pedido.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ message: 'Pedido not found' });
    res.json({ message: 'Pedido deleted' });
  } catch (error) {
    console.error('[pedidos:delete] error', error);
    res.status(500).json({ message: 'Error deleting pedido' });
  }
};

module.exports = { getPedidos, createPedido, updatePedido, deletePedido };
