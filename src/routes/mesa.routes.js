const { Router } = require('express');
const { getMesas, createMesa, updateMesa, deleteMesa } = require('../controllers/mesa.controller');

const router = Router();

router.get('/', getMesas);
router.post('/', createMesa);
router.put('/:id', updateMesa);
router.delete('/:id', deleteMesa);

module.exports = router;
