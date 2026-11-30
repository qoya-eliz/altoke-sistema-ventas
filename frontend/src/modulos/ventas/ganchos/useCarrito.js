import { useState } from 'react';
export default function useCarrito() {
  const [carrito, fijarCarrito] = useState([]);
  const disminuirCantidad = (id_producto) => {
    fijarCarrito((carritoPrevio) =>
      carritoPrevio
        .map((articulo) => {
          if (articulo.id_producto === id_producto) {
            const nuevaCantidad = articulo.cantidad - 1;
            if (nuevaCantidad <= 0) {
              return null;
            }
            return {
              ...articulo,
              cantidad: nuevaCantidad,
              subtotal: parseFloat((nuevaCantidad * articulo.precio_venta).toFixed(2)),
            };
          }
          return articulo;
        })
        .filter(Boolean),
    );
  };
  const quitarDelCarrito = (id_producto) => {
    fijarCarrito((carritoPrevio) => carritoPrevio.filter((articulo) => articulo.id_producto !== id_producto));
  };
  const montoTotal = parseFloat(
    carrito.reduce((acumulado, articulo) => acumulado + articulo.subtotal, 0).toFixed(2),
  );
  const montoSubtotal = parseFloat((montoTotal / 1.18).toFixed(2));
  const montoIgv = parseFloat((montoTotal - montoSubtotal).toFixed(2));
  const cantidadProductosCarrito = carrito.reduce((acumulado, articulo) => acumulado + articulo.cantidad, 0);
  return {
    carrito,
    fijarCarrito,
    disminuirCantidad,
    quitarDelCarrito,
    montoTotal,
    montoSubtotal,
    montoIgv,
    cantidadProductosCarrito,
  };
}
