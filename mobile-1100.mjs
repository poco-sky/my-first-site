import { readdir, readFile, writeFile, mkdir, copyFile, access } from "node:fs/promises";
import path from "node:path";

await access("src/pages");
const changes = new Map();
const backup = ".mobile-1100-backup-" + Date.now();
async function collect(dir) {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
        const file = path.join(dir, entry.name);
        if (entry.isDirectory()) {
            await collect(file);
            continue;
        }
        if (!entry.isFile() || !/\.(astro|css|[cm]?[jt]sx?|html|vue|svelte)$/i.test(file)) continue;
        const original = await readFile(file, "utf8");
        let updated = original;
        if (/\.css$/i.test(file)) {
            // Retire obsolete tablet-only overrides for the desktop music bar.
            updated = updated.replace(
                /@media\s*\(min-width:\s*701px\)\s*and\s*\(max-width:\s*1100px\)\s*\{(?:[^{}]|\{[^{}]*\})*\}\r?\n?/g,
                ""
            );
            if (/\(min-width:\s*701px\)\s*and\s*\(max-width:\s*1100px\)/.test(updated)) {
                throw new Error("Check nested tablet rules in " + file);
            }
        }
        updated = updated
            .replace(/\(max-width:\s*700px\)/g, "(max-width: 1100px)")
            .replace(/\(min-width:\s*(?:701|1101)px\)/g, "(width > 1100px)");
        if (updated !== original) changes.set(file, updated);
    }
}
await collect("src");

const guide = "AGENTS.md";
const previousGuide = await readFile(guide, "utf8").catch(error => {
    if (error.code === "ENOENT") return "";
    throw error;
});
const rule = "Use (max-width: 1100px) for mobile and (width > 1100px) for desktop across CSS, responsive images and JavaScript.";
if (!previousGuide.includes(rule)) {
    const newline = previousGuide.includes("\r\n") ? "\r\n" : "\n";
    changes.set(guide, previousGuide + ["", "## Responsive layout", "", rule, ""].join(newline));
}
for (const file of changes.keys()) {
    if (file === guide && !previousGuide) continue;
    const destination = path.join(backup, file);
    await mkdir(path.dirname(destination), { recursive: true });
    await copyFile(file, destination);
}
for (const [file, updated] of changes) {
    await writeFile(file, updated);
    console.log(file);
}
console.log("Updated files:", changes.size);
if (changes.size) console.log("Backup:", backup);