const http = require("http");
const pedidos = require("./pedidos");

function enviarJson(res, status, body) {
  res.writeHead(status, { "content-type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(body));
}

function leerCuerpo(req, callback) {
  const chunks = [];
  let size = 0;
  let terminado = false;

  function fin(err, texto) {
    if (terminado) {
      return;
    }
    terminado = true;
    callback(err, texto);
  }

  req.on("data", function (chunk) {
    size += chunk.length;
    if (size > 1e6) {
      fin(new Error("Cuerpo demasiado grande"));
      req.destroy();
      return;
    }
    chunks.push(chunk);
  });

  req.on("end", function () {
    fin(null, Buffer.concat(chunks).toString("utf8"));
  });

  req.on("error", function (err) {
    fin(err);
  });
}


function crearServidor() {
  const lista = pedidos.iniciales().map(function (pedido) {
    return Object.assign({}, pedido);
  });

  return http.createServer(function (req, res) {
    const url = new URL(req.url || "/", "http://127.0.0.1");
    const path = url.pathname;

    if (req.method === "GET" && path === "/health") {
      enviarJson(res, 200, { status: "ok" });
      return;
    }

    if (req.method === "GET" && path === "/pedidos/resumen") {
      enviarJson(res, 200, pedidos.resumen(lista));
      return;
    }

    if (req.method === "GET" && path === "/pedidos") {
      enviarJson(res, 200, lista);
      return;
    }

    if (req.method === "POST" && path === "/pedidos") {
      leerCuerpo(req, function (err, raw) {
        if (err) {
          enviarJson(res, 400, { error: err.message });
          return;
        }

        let data;
        try {
          data = JSON.parse(raw || "");
        } catch (parseErr) {
          enviarJson(res, 400, { error: "JSON invalido" });
          return;
        }

        try {
          const pedido = pedidos.crearPedido(data, "p-" + (lista.length + 1));
          lista.push(pedido);
          enviarJson(res, 201, pedido);
        } catch (validacion) {
          enviarJson(res, 400, { error: validacion.message });
        }
      });
      return;
    }

    res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
    res.end("No encontrado\n");
  });
}

module.exports = {
  crearServidor: crearServidor
};
