// The page = the original drawing code (../reference) + the Blood rules. Imports of the old rules go to web/sim.js.
import { fileURLToPath } from 'node:url'; const here = p => fileURLToPath(new URL(p, import.meta.url));
export default { root: here('.'), base: './', publicDir: here('../reference/public'), build: { outDir: here('../play'), emptyOutDir: true, chunkSizeWarningLimit: 2000 }, server: { port: 5271, fs: { allow: [here('..')] } },
  worker: { format: "es" },
  plugins: [{ name: 'blood-rules', enforce: 'pre', resolveId(id, from) { if (/sim\/match\.js$/.test(id) && from && !/web[\\/]sim\.js$/.test(from)) return here('./sim.js'); } }] };
