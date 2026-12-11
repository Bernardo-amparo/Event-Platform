// Las fechas de los eventos se guardan como día (medianoche UTC).
function inicioDeHoy() {
  const hoy = new Date();
  return new Date(Date.UTC(hoy.getFullYear(), hoy.getMonth(), hoy.getDate()));
}

module.exports = { inicioDeHoy };
