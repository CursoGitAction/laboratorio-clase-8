const test = require("node:test");
const assert = require("node:assert/strict");
const { crearPedido, resumen, iniciales } = require("../../src/pedidos");

test("crearPedido normaliza el producto y deja el estado abierto", function () {
  const pedido = crearPedido(
    { producto: "  Tostado ", cantidad: 1, precio: 2500 },
    "p-9"
  );

  assert.deepEqual(pedido, {
    id: "p-9",
    producto: "Tostado",
    cantidad: 1,
    precio: 2500,
    estado: "abierto"
  });
});

test("crearPedido rechaza datos que no se pueden cobrar", function () {
  assert.throws(function () {
    crearPedido({ producto: " ", cantidad: 1, precio: 10 }, "p-1");
  }, /Producto requerido/);

  assert.throws(function () {
    crearPedido({ producto: "Cafe", cantidad: 0, precio: 10 }, "p-1");
  }, /Cantidad invalida/);

  assert.throws(function () {
    crearPedido({ producto: "Cafe", cantidad: 1, precio: -1 }, "p-1");
  }, /Precio invalido/);

  assert.throws(function () {
    crearPedido({ producto: "Cafe", cantidad: 1, precio: 10, estado: "otro" }, "p-1");
  }, /Estado invalido/);
});

test("resumen agrupa por estado y suma los importes", function () {
  const total = resumen(iniciales());

  assert.equal(total.pedidos, 2);
  assert.equal(total.importe, 6200);
  assert.deepEqual(total.porEstado.abierto, { cantidad: 1, importe: 3000 });
  assert.deepEqual(total.porEstado.cerrado, { cantidad: 1, importe: 3200 });
});

test("resumen de una lista vacia no inventa grupos", function () {
  assert.deepEqual(resumen([]), {
    pedidos: 0,
    importe: 0,
    porEstado: {}
  });
});
