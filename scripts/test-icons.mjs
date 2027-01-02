// 图标字体子集守卫：src/ 里每个 icon="..." 都必须在 Material Icons 子集里。
// 不然那个图标不会渲染成图形，而是直接显示成英文文字。
//   node scripts/test-icons.mjs

import fs from "node:fs";
import path from "node:path";
import { ICON_FONT_ICONS } from "../src/ui/assets/material-icons.js";

const root = process.cwd();
const used = new Set();

function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walk(full);
        else if (entry.name.endsWith(".js")) {
            const text = fs.readFileSync(full, "utf8");
            for (const m of text.matchAll(/icon="([a-z0-9_]+)"/g)) used.add(m[1]);
        }
    }
}

walk(path.join(root, "src"));

const known = new Set(ICON_FONT_ICONS);
const missing = [...used].filter((x) => !known.has(x)).sort();
const unused = [...known].filter((x) => !used.has(x)).sort();

if (missing.length) {
    console.error("❌ 图标字体子集缺少图标:", missing.join(", "));
    console.error("   请用 scripts/gen-icon-font.py 重新生成 src/ui/assets/material-icons.js");
    process.exit(1);
}

console.log(
    `图标字体子集校验通过：${used.size} 个已用图标${unused.length ? `（子集里多余：${unused.join(", ")}）` : ""}`,
);
