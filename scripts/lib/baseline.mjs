// 校验基线：重构前最后一个「手写单体」提交。
// 该提交里 loader.js / better-nemo/utils.js / better-nemo/CUELoader-preview.user.js
// 还是手写版本；后续所有产物都以它为等价性基准，因此这里固定成常量而不是 HEAD
// （否则提交一次基线就漂移成「自己比自己」）。
export const PRE_REFACTOR_REF = "db3d0b7051468155ef4a22b3457885880d49d333";

export const BASELINE_CUELOADER = "better-nemo/CUELoader-preview.user.js";
export const BASELINE_LOADER = "loader.js";
export const BASELINE_UTILS = "better-nemo/utils.js";
