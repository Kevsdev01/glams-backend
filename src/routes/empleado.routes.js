const { Router } = require('express');
const controller = require('../controllers/empleado.controller');
const { autenticar } = require('../middlewares/auth.middleware');

const router = Router();

// Cualquier usuario con sesión puede ver quién atiende (solo nombre y apellido)
router.get('/', autenticar, controller.listarEmpleados);

module.exports = router;