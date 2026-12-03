const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("path");
const net = require("net");
const { spawn } = require("child_process");

const raiz = path.join(__dirname, "..", "..");

function puertoLibre() {
  return new Promise(function (resolve, reject) {
    const servidor = net.createServer();
    servidor.once("error", reject);
    servidor.listen(0, "127.0.0.1", function () {
      const puerto = servidor.address().port;
      servidor.close(function () {
        resolve(puerto);
      });
    });
  });
}

function arrancar(puerto) {
  const child = spawn(process.execPath, ["src/index.js", "--port", String(puerto)], {
    cwd: raiz,
    stdio: ["ignore", "pipe", "pipe"]
  });
  let logs = "";
  child.stdout.on("data", function (chunk) {
    logs += chunk;
  });
  child.stderr.on("data", function (chunk) {
    logs += chunk;
  });
  child.logs = function () {
    return logs;
  };
  return child;
}

async function esperarHealth(puerto, child) {
  const url = "http://127.0.0.1:" + puerto + "/health";
  const inicio = Date.now();
  let ultimo = "";

  while (Date.now() - inicio < 5000) {
    if (child.exitCode !== null) {
      throw new Error("El proceso termino antes de escuchar.\n" + child.logs());
    }
    try {
      const respuesta = await fetch(url);
      if (respuesta.ok) {
        return;
      }
      ultimo = "status " + respuesta.status;
    } catch (err) {
      ultimo = err.message;
    }
    await new Promise(function (resolve) {
      setTimeout(resolve, 40);
    });
  }

  throw new Error("No respondio /health: " + ultimo + "\n" + child.logs());
}

function detener(child) {
  if (!child || child.exitCode !== null) {
    return Promise.resolve();
  }
  return new Promise(function (resolve) {
    child.once("exit", function () {
      resolve();
    });
    child.kill("SIGTERM");
    setTimeout(function () {
      if (child.exitCode === null) {
        child.kill("SIGKILL");
      }
    }, 1000);
  });
}

test("el proceso responde el recorrido de la API", async function () {
  const puerto = await puertoLibre();
  const child = arrancar(puerto);
  const base = "http://127.0.0.1:" + puerto;

  try {
    await esperarHealth(puerto, child);

    const health = await fetch(base + "/health");
    assert.equal(health.status, 200);
    assert.deepEqual(await health.json(), { status: "ok" });

    const lista = await fetch(base + "/pedidos");
    assert.equal(lista.status, 200);
    assert.equal((await lista.json()).length, 2);

    const resumen = await fetch(base + "/pedidos/resumen");
    assert.equal(resumen.status, 200);
    assert.equal((await resumen.json()).importe, 6200);

    const creado = await fetch(base + "/pedidos", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ producto: "Tostado", cantidad: 1, precio: 2500 })
    });
    assert.equal(creado.status, 201);
    assert.deepEqual(await creado.json(), {
      id: "p-3",
      producto: "Tostado",
      cantidad: 1,
      precio: 2500,
      estado: "abierto"
    });

    const despues = await fetch(base + "/pedidos");
    assert.equal((await despues.json()).length, 3);

    const invalido = await fetch(base + "/pedidos", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: "{"
    });
    assert.equal(invalido.status, 400);

    const faltante = await fetch(base + "/no-existe");
    assert.equal(faltante.status, 404);
  } finally {
    await detener(child);
  }
});
