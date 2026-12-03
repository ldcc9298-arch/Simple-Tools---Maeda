/**
 * Carrega os scripts clássicos da app (sem módulos) no contexto global do Node,
 * pela mesma ordem do index.html, para os poder testar fora do browser.
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');

function loadScripts(files, exportNames) {
  for (const file of files) {
    vm.runInThisContext(fs.readFileSync(path.join(ROOT, file), 'utf8'), { filename: file });
  }
  // As declarações "class"/"const" de topo não ficam em globalThis; expomo-las explicitamente.
  vm.runInThisContext(exportNames.map((name) => `globalThis.${name} = ${name};`).join('\n'));
}

module.exports = { loadScripts, ROOT };
