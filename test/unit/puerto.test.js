const test = require("node:test");
const assert = require("node:assert/strict");
const { leerPuerto } = require("../../src/puerto");

test("el puerto sale de --port", function () {
  assert.equal(leerPuerto(["--port", "8080"], {}), 8080);
});

test("sin argumentos usa PORT y, si tampoco esta, 3000", function () {
  assert.equal(leerPuerto([], { PORT: "4000" }), 4000);
  assert.equal(leerPuerto([], {}), 3000);
});

test("un puerto fuera de rango corta el arranque", function () {
  assert.throws(function () {
    leerPuerto(["--port", "0"], {});
  }, /Puerto invalido/);

  assert.throws(function () {
    leerPuerto(["--port", "no-es-numero"], {});
  }, /Puerto invalido/);
});
