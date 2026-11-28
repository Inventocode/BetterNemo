// 工具箱刷新：统一入口，环境差异委托给 adapter。

import { adapter } from "../adapters/index.js";

export async function reloadToolbox() {
    await adapter.reloadToolbox();
}
