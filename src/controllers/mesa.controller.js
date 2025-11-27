const Mesa = require('../models/mesa.model');

// GET /mesas
const getMesas = async (_req, res) => {
  try {
    const mesas = await Mesa.find().lean();
    res.json(mesas);
  } catch (error) {
    console.error('[mesas:list] error', error);
    res.status(500).json({ message: 'Error getting mesas' });
  }
};

// POST /mesas
const createMesa = async (req, res) => {
  try {
    const { nombre, capacidad, estado, ubicacion } = req.body;
    const mesa = await Mesa.create({ nombre, capacidad, estado, ubicacion });
    res.status(201).json(mesa);
  } catch (error) {
    console.error('[mesas:create] error', error);
    res.status(500).json({ message: 'Error creating mesa' });
  }
};

// PUT /mesas/:id
const updateMesa = async (req, res) => {
  try {
    const { id } = req.params;
    const updated = await Mesa.findByIdAndUpdate(id, req.body, { new: true, runValidators: true });
    if (!updated) return res.status(404).json({ message: 'Mesa not found' });
    res.json(updated);
  } catch (error) {
    console.error('[mesas:update] error', error);
    res.status(500).json({ message: 'Error updating mesa' });
  }
};

// DELETE /mesas/:id
const deleteMesa = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Mesa.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ message: 'Mesa not found' });
    res.json({ message: 'Mesa deleted' });
  } catch (error) {
    console.error('[mesas:delete] error', error);
    res.status(500).json({ message: 'Error deleting mesa' });
  }
};

module.exports = { getMesas, createMesa, updateMesa, deleteMesa };
