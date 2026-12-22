// Standalone build'ni ishga tushirish (Windows/Linux bir xil). Next `public` va `.next/static` ni
// standalone papkaga o'zi ko'chirmaydi — bu skript ko'chiradi va server.js ni ishga tushiradi.
import { spawn } from "node:child_process";
import { cpSync, existsSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const standalone = join(root, ".next", "standalone");

if (!existsSync(join(standalone, "server.js"))) {
	console.error("Standalone build topilmadi. Avval: BUILD_STANDALONE=true pnpm build");
	process.exit(1);
}

cpSync(join(root, "public"), join(standalone, "public"), { recursive: true });
cpSync(join(root, ".next", "static"), join(standalone, ".next", "static"), { recursive: true });

const server = spawn(process.execPath, [join(standalone, "server.js")], {
	stdio: "inherit",
	env: { PORT: "8080", HOSTNAME: "0.0.0.0", ...process.env }
});

for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => server.kill(signal));
server.on("exit", (code) => process.exit(code ?? 0));
