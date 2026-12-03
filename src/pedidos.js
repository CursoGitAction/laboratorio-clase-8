const _ = require("lodash");

function iniciales() {
  return [
    { id: "p-1", producto: "Cafe", cantidad: 2, precio: 1500, estado: "abierto" },
    { id: "p-2", producto: "Medialuna", cantidad: 4, precio: 800, estado: "cerrado" }
  ];
}

function crearPedido(input, id) {
  if (!input || typeof input.producto !== "string" || input.producto.trim() === "") {
    throw new Error("Producto requerido");
  }

  const cantidad = Number(input.cantidad);
  const precio = Number(input.precio);
  if (!Number.isInteger(cantidad) || cantidad < 1) {
    throw new Error("Cantidad invalida");
  }
  if (!Number.isFinite(precio) || precio < 0) {
    throw new Error("Precio invalido");
  }

  const estado = input.estado || "abierto";
  if (estado !== "abierto" && estado !== "cerrado") {
    throw new Error("Estado invalido");
  }

  return {
    id: id,
    producto: input.producto.trim(),
    cantidad: cantidad,
    precio: precio,
    estado: estado
  };
}

function resumen(pedidos) {
  const lista = pedidos || [];
  const grupos = _.groupBy(lista, "estado");
  const porEstado = {};

  Object.keys(grupos).forEach(function (estado) {
    const items = grupos[estado];
    porEstado[estado] = {
      cantidad: items.length,
      importe: _.sumBy(items, function (pedido) {
        return pedido.cantidad * pedido.precio;
      })
    };
  });

  return {
    pedidos: lista.length,
    importe: _.sumBy(lista, function (pedido) {
      return pedido.cantidad * pedido.precio;
    }),
    porEstado: porEstado
  };
}

module.exports = {
  iniciales: iniciales,
  crearPedido: crearPedido,
  resumen: resumen
};
