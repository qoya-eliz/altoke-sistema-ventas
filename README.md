# 🛒 ALTOKE POS — Sistema Web de Gestión de Ventas

## 1. Descripción del sistema

ALTOKE POS es un sistema web para el **Minimarket ALTOKE S.A.C.** Permite gestionar productos, clientes, categorías y usuarios; registrar ventas, actualizar existencias y generar comprobantes y reportes.

### Funcionalidades

- Autenticación mediante JWT y contraseñas protegidas con bcrypt.
- Validación de contraseñas y bloqueo de dos minutos tras tres intentos fallidos.
- Registro, consulta, edición, inactivación y reactivación de registros.
- Auditoría de eliminaciones.
- Protección de Cliente varios y del último Administrador activo.
- Catálogo de productos y alertas de stock mínimo.
- Punto de venta con cálculo de importes, IGV y vuelto.
- Registro de ventas con descuento de stock y protección contra duplicados.
- Historial de ventas y reportes.

### Comprobantes y pagos

- Boleta con serie **B001**.
- Factura con serie **F001**; requiere un cliente con RUC.
- Comprobante de venta descargable en PDF e imprimible.
- Boleta y factura son comprobantes internos de demostración, sin validez tributaria (no se emiten ante SUNAT).
- Sin integración con SUNAT ni consulta de identidad mediante RENIEC.
- Pagos en efectivo, Yape, Plin y tarjetas de débito o crédito. No procesa cobros bancarios ni verifica transferencias.

### Reportes

| Reporte | Contenido | PDF |
|---|---|---|
| Comprobantes de venta | Búsqueda por número y detalle de cada comprobante | Uno por comprobante |
| Ventas por fechas | Ventas del rango, cantidad y total | Sí |
| Indicadores de gestión | TA, TPP, VPV (meses cerrados) e IDP | Sí |
| Máximo, mínimo y promedio de ventas | Venta mayor, menor, promedio y cantidad | Sí |
| Registros eliminados | Solo eliminaciones lógicas | Sí |
| Ingresos por producto | Unidades e ingreso por producto vendido | Sí |

Las fechas se registran y muestran en hora de Lima.

### Eliminación de registros

- **Lógica:** categorías, clientes, productos y usuarios se inactivan y permanecen en la base. Queda registrada en la auditoría.
- **Física:** categorías cuyos productos no tienen ventas (se eliminan con sus productos) y clientes sin ventas. También se audita, pero no aparece en el reporte de registros eliminados.
- Las ventas no se eliminan ni se anulan desde el sistema.

### Consideraciones

- La interfaz está orientada a laptops y computadoras.
- El bloqueo de inicio de sesión se mantiene en memoria y se reinicia al reiniciar el backend.
- Exportar un reporte no equivale a respaldar la base de datos.
- Los datos incluyen ventas de demostración del 1 de setiembre al 29 de noviembre de 2026.
- Los archivos `.env`, `node_modules/` y `dist/` no deben versionarse.

## 2. Tecnologías

- **Frontend:** React, Vite, React Router, Axios, Bootstrap y Bootstrap Icons.
- **Backend:** Node.js, Express, mysql2, bcryptjs, jsonwebtoken y dotenv.
- **Documentos:** PDFKit.
- **Base de datos:** MySQL 8 con motor InnoDB.
- **Control de versiones:** Git y GitHub.

Las versiones de las dependencias están en los archivos `package.json` y `package-lock.json`.

## 3. Arquitectura

El backend separa responsabilidades por capas. Los intermediarios verifican la sesión y los permisos en las rutas.

```text
Rutas → Controladores → Servicios → Repositorios → MySQL
```

El frontend se organiza por módulos funcionales y utiliza componentes, ganchos y contextos.

## 4. Estructura de carpetas

```text
altoke-pos/
├── backend/
│   ├── base_datos/          # altoke_bd.sql: estructura y datos
│   ├── src/
│   │   ├── comprobantes/    # Clases de boleta y factura
│   │   ├── configuracion/   # Conexiones y configuración
│   │   ├── controladores/   # Solicitudes y respuestas HTTP
│   │   ├── exportaciones/   # Generación de PDF
│   │   ├── intermediarios/  # Autenticación, permisos y errores
│   │   ├── recursos/        # Logotipo
│   │   ├── repositorios/    # Consultas SQL
│   │   ├── rutas/           # Endpoints de la API
│   │   ├── servicios/       # Reglas del negocio
│   │   ├── utilidades/      # Funciones auxiliares
│   │   ├── aplicacion.js    # Configuración de Express
│   │   └── servidor.js      # Inicio del servidor
│   └── package.json
├── frontend/
│   ├── public/              # Recursos públicos
│   ├── src/
│   │   ├── api/             # Comunicación HTTP
│   │   ├── aplicacion/      # Rutas de la aplicación
│   │   ├── componentes/     # Componentes reutilizables
│   │   ├── contexto/        # Sesión y navegación
│   │   ├── disposiciones/   # Cabecera y menú lateral
│   │   ├── estilos/         # Estilos visuales
│   │   ├── ganchos/         # Lógica reutilizable
│   │   ├── modulos/         # Funcionalidades del sistema
│   │   ├── utilidades/      # Validaciones y funciones auxiliares
│   │   └── principal.jsx    # Inicio de React
│   └── package.json
├── package.json
└── README.md
```

La carpeta `utilidades/comunes/` existe en `backend/src/` y en `frontend/src/` con las mismas reglas, formatos y textos. Todo cambio debe aplicarse en ambas copias.

## 5. Requisitos

- [Node.js](https://nodejs.org) 22.12 o superior (recomendado 24).
- MySQL Server 8.0.
- MySQL Workbench.
- Conexión a internet para instalar las dependencias.

## 6. Instalación para desarrollo

### Dependencias

Ejecute `npm install` en `backend` y en `frontend`.

### Base de datos

El script `backend/base_datos/altoke_bd.sql` contiene estructura y datos, y crea la base `minimarket_altoke_db`.

1. En MySQL Workbench elija **File > Open SQL Script** y abra `altoke_bd.sql`.
2. Ejecute todo con el rayo (**Ctrl+Mayús+Enter**).
3. Revise que el panel **Output** no tenga errores en rojo y actualice **SCHEMAS**.

**Alternativa:** elija **File > Run SQL Script**, seleccione el mismo archivo y escriba `utf8` (no `utf8mb4`) en **Default Character Set**. Con `utf8mb4`, Workbench falla con el error `'charmap' codec can't decode byte`.

El script no borra nada: si las tablas ya existen, se detiene con `Table 'roles' already exists` y los datos no cambian.

### Archivo .env

Cada persona debe copiar `.env.example` con el nombre `.env` y escribir en él su propia contraseña de MySQL. En la carpeta `backend`:

```bash
cd backend
copy .env.example .env
```

Abra `.env` y complete:

| Variable | Valor |
|---|---|
| `BD_USUARIO` | Usuario de MySQL |
| `BD_CLAVE` | Su contraseña de MySQL, entre comillas |
| `JWT_SECRETO` | Reemplace el valor de ejemplo por un texto secreto de 32 caracteres o más |

Los demás valores pueden quedar como están. Las variables `ADMIN_INICIAL_*` no se usan.

En desarrollo, `frontend/.env.example` permite cambiar la dirección de la API; solo es necesario si el backend no usa el puerto 5001.

### Ejecución

1. En la carpeta `backend`, ejecute `npm run dev`.
2. En otra terminal, en la carpeta `frontend`, ejecute `npm run dev`.
3. Abra <http://127.0.0.1:5174/login>.

Desde la carpeta principal, los pasos 1 y 2 equivalen a `npm run servidor:dev` y `npm run interfaz:dev`.

Las instrucciones de instalación en la PC servidor están en el README del paquete de despliegue.

## 7. Usuarios de demostración

| Usuario | Rol | Contraseña | Nombre |
|---|---|---|---|
| `saguilar` | Administrador | `Altoke!S27m9` | Sandro Aharon Aguilar Roldan |
| `aaguilar` | Cajero | `Altoke!C48r2` | Angeles Abril Aguilar Vila |
| `echuquiruna` | Cajero | `Altoke!C63p8` | Elsa Elizabeth Chuquiruna Aguilar |
| `jramirez` | Cajero | `Altoke!C75n4` | Joshua Natanael Ramírez Hoyos |
| `ftorres` | Cajero | `Altoke!C92v6` | Freddy Joel Torres Arevalo |

**Credenciales de demostración para la base local.** No las use en un entorno real.

## 8. Roles y permisos

**Administrador**

- Gestiona clientes, productos, categorías y usuarios.
- Consulta comprobantes, indicadores y reportes.
- Exporta reportes a PDF.
- No opera el punto de venta en esta versión.

**Cajero**

- Consulta clientes y productos activos.
- Registra clientes desde el punto de venta.
- Prepara y confirma ventas.
- Consulta el historial permitido y obtiene comprobantes.
- No administra usuarios, categorías ni reportes.

Los permisos se verifican en el backend, además de las restricciones de la interfaz.

## 9. Información académica

- **Universidad:** Universidad Tecnológica del Perú (UTP)
- **Carrera:** Ingeniería de Sistemas e Informática
- **Asignatura:** Curso Integrador I: Sistemas – Software
- **Docente:** Robalino Gómez, Hernán
- **Año:** 2026
- **Versión:** 1.1
- **Integrantes:**
  - Aguilar Roldan, Sandro Aharon
  - Aguilar Vila, Angeles Abril
  - Chuquiruna Aguilar, Elsa Elizabeth
  - Ramírez Hoyos, Joshua Natanael
  - Torres Arevalo, Freddy Joel
