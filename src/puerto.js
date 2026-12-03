const minimist = require("minimist");

function leerPuerto(argv, env) {
  const args = minimist(argv || []);
  const origen = args.port !== undefined ? args.port : env && env.PORT;
  const puerto = Number(origen === undefined ? 3000 : origen);

  if (!Number.isInteger(puerto) || puerto < 1 || puerto > 65535) {
    throw new Error("Puerto invalido");
  }

  return puerto;
}

module.exports = {
  leerPuerto: leerPuerto
};
