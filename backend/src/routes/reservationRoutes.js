const router = require('express').Router();
const { reservar, misReservas, cancelar } = require('../controllers/reservationController');
const { verificarToken, permitirRol } = require('../middlewares/auth');

router.use(verificarToken, permitirRol('cliente'));
router.post('/', reservar);
router.get('/me', misReservas);
router.delete('/:id', cancelar);

module.exports = router;
