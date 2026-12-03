const { leerPuerto } = require("./puerto");
const { crearServidor } = require("./server");

const puerto = leerPuerto(process.argv.slice(2), process.env);
const server = crearServidor();

server.listen(puerto, "0.0.0.0", function () {
  console.log("Escuchando en el puerto " + puerto);
});
