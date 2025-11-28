const { Router } = require('express');
const { getMesas, createMesa, updateMesa, deleteMesa } = require('../controllers/mesa.controller');
const Mesa = require('../models/mesa.model');

const router = Router();

// Mesas libres para reservas (debe declararse antes de rutas con :id)
router.get('/available', async (_req, res) => {
  try {
    const libres = await Mesa.find({ estado: 'LIBRE' }).lean();
    res.json(libres);
  } catch (error) {
    console.error('[mesas:available] error', error);
    res.status(500).json({ message: 'Error getting available mesas' });
  }
});

router.get('/', getMesas);
router.post('/', createMesa);
router.put('/:id', updateMesa);
router.delete('/:id', deleteMesa);

module.exports = router;
