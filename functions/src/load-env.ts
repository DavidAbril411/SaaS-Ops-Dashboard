import { config } from "dotenv";
import { existsSync } from "node:fs";
import { resolve } from "node:path";

const envCandidates = [
    resolve(__dirname, "..", "..", ".env.local"),
    resolve(__dirname, "..", "..", ".env"),
    resolve(__dirname, "..", ".env.local"),
    resolve(__dirname, "..", ".env"),
];

for (const file of envCandidates) {
    if (existsSync(file)) {
        config({ path: file, override: false });
    }
}

config();
