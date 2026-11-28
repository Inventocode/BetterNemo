// 宿主样式/行为修复统一入口，具体差异在 adapter.applyFix 中实现。

import { adapter } from "../adapters/index.js";

export function fixBug() {
    adapter.applyFix();
}
