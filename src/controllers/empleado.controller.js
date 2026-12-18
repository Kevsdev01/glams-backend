const Usuario = require('../models/usuario.model');

const listarEmpleados = async (req, res) => {
  try {
    const empleados = await Usuario.listarEmpleadosReservables();
    res.json({ ok: true, data: empleados });
  } catch (error) {
    console.error(error);
    res.status(500).json({ ok: false, mensaje: 'Error al listar los empleados' });
  }
};

module.exports = { listarEmpleados };