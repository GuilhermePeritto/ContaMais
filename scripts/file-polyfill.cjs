/**
 * Polyfill de globais Web exigidos por undici@7 (usado pelo plugin de Module
 * Federation no build) quando rodando em Node 18, que ainda não expõe `File`
 * globalmente. As classes existem em `node:buffer` desde o Node 18.20.
 *
 * Carregado via NODE_OPTIONS="--require ..." antes do Vite iniciar.
 * Em Node 20+ é um no-op (os globais já existem).
 */
const buffer = require("node:buffer");

for (const name of ["File", "Blob"]) {
  if (typeof globalThis[name] === "undefined" && buffer[name]) {
    globalThis[name] = buffer[name];
  }
}
