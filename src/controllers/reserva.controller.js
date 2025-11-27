const Reserva = require('../models/reserva.model');

// GET /reservas
const getReservas = async (_req, res) => {
  try {
    const reservas = await Reserva.find().populate('cliente mesa').lean();
    res.json(reservas);
  } catch (error) {
    console.error('[reservas:list] error', error);
    res.status(500).json({ message: 'Error getting reservas' });
  }
};

// POST /reservas
const createReserva = async (req, res) => {
  try {
    const { cliente, mesa, fechaHoraReserva, duracionMinutos, estado, correoConfirmacionEnviado } = req.body;
    const reserva = await Reserva.create({
      cliente,
      mesa,
      fechaHoraReserva,
      duracionMinutos,
      estado,
      correoConfirmacionEnviado,
    });
    res.status(201).json(reserva);
  } catch (error) {
    console.error('[reservas:create] error', error);
    res.status(500).json({ message: 'Error creating reserva' });
  }
};

// PUT /reservas/:id
const updateReserva = async (req, res) => {
  try {
    const { id } = req.params;
    const updated = await Reserva.findByIdAndUpdate(id, req.body, { new: true, runValidators: true });
    if (!updated) return res.status(404).json({ message: 'Reserva not found' });
    res.json(updated);
  } catch (error) {
    console.error('[reservas:update] error', error);
    res.status(500).json({ message: 'Error updating reserva' });
  }
};

// DELETE /reservas/:id
const deleteReserva = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Reserva.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ message: 'Reserva not found' });
    res.json({ message: 'Reserva deleted' });
  } catch (error) {
    console.error('[reservas:delete] error', error);
    res.status(500).json({ message: 'Error deleting reserva' });
  }
};

module.exports = { getReservas, createReserva, updateReserva, deleteReserva };
