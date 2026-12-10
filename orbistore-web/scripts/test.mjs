import { build } from "vite";
import { spawnSync } from "node:child_process";

// Compile TypeScript tests using the project's existing Vite toolchain.
await build({
  configFile: false,
  publicDir: false,
  mode: "test",
  define: { "import.meta.env.VITE_API_URL": JSON.stringify("https://api.example.test/api") },
  build: {
    ssr: "test/regression.test.ts",
    outDir: "node_modules/.cache/orbistore-tests",
    emptyOutDir: true,
    rollupOptions: { output: { entryFileNames: "regression.test.mjs" } },
  },
});
const result = spawnSync(process.execPath, ["node_modules/.cache/orbistore-tests/regression.test.mjs"], { stdio: "inherit" });
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
