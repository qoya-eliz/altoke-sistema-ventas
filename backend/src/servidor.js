const aplicacion = require('./aplicacion');
require('./configuracion/autenticacion').obtenerClaveJwt();
const puerto = Number(process.env.PUERTO || 5001);
aplicacion.listen(puerto, () => console.log(`ALTOKE POS 1.1 disponible en http://localhost:${puerto}`));
