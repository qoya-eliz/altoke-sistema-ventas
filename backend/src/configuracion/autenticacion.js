function obtenerClaveJwt() {
  const valor = process.env.JWT_SECRETO;
  if (!valor || !valor.trim()) {
    throw new Error('Configure JWT_SECRETO en backend/.env antes de iniciar el servidor.');
  }
  return valor;
}
module.exports = { obtenerClaveJwt };
