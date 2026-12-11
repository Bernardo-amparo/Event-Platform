const router = require('express').Router();
const { listar, crear, actualizar } = require('../controllers/eventController');
const { verificarToken, permitirRol } = require('../middlewares/auth');

router.use(verificarToken);
router.get('/', listar);
router.post('/', permitirRol('admin'), crear);
router.put('/:id', permitirRol('admin'), actualizar);

module.exports = router;
