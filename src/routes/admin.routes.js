const { Router } = require('express');
const { getAdminDashboard } = require('../controllers/admin.controller');
const { requireAdmin } = require('../middlewares/requireAdmin');

const router = Router();

router.get('/', requireAdmin, getAdminDashboard);

module.exports = router;
