#!/usr/bin/env python3
"""重新生成 Material Icons 子集字体（src/ui/assets/material-icons.js）。

用法：
    python scripts/gen-icon-font.py <完整版 material-icons.woff2 路径>

做法：
  1. 扫描 src/ 下所有 icon="..." 属性，得到实际用到的图标名；
  2. 从完整字体的 GSUB 连字表里查出这些图标对应的字形（Material Icons 靠连字
     "settings" → 齿轮字形工作）；
  3. 只保留这些字形 + 组成图标名的 ASCII 字母，并裁剪 GSUB 只留下需要的连字；
  4. 输出 woff2 子集并以 base64 写回 src/ui/assets/material-icons.js。

依赖：pip install fonttools brotli
（完整字体可从 https://fonts.google.com/icons 下载 Material Icons Regular 的 woff2）
"""

import re
import sys
from pathlib import Path

try:
    from fontTools import subset
    from fontTools.ttLib import TTFont
except ImportError:
    sys.exit("缺少 fontTools，请先执行：pip install fonttools brotli")


def scan_icons(root: Path) -> list[str]:
    icons = set()
    for path in (root / "src").rglob("*.js"):
        text = path.read_text(encoding="utf-8")
        for name in re.findall(r'icon="([a-z0-9_]+)"', text):
            icons.add(name)
    return sorted(icons)


def main() -> None:
    if len(sys.argv) != 2:
        sys.exit("用法：python scripts/gen-icon-font.py <material-icons.woff2>")
    src = Path(sys.argv[1])
    if not src.exists():
        sys.exit(f"找不到字体文件：{src}")

    root = Path(__file__).resolve().parent.parent
    icons = scan_icons(root)
    if not icons:
        sys.exit("在 src/ 中没有找到 icon=\"...\" 用法")

    font = TTFont(src)
    cmap = font.getBestCmap()
    gsub = font["GSUB"].table
    lookup = gsub.LookupList.Lookup[0]
    st = lookup.SubTable[0]

    # 连字序列（字形名 tuple） → 结果字形
    lig_map = {}
    for first, ligs in st.ligatures.items():
        for lig in ligs:
            lig_map[(first, *lig.Component)] = lig.LigGlyph

    wanted = set()
    letters = set()
    for icon in icons:
        seq = tuple(cmap[ord(c)] for c in icon)
        glyph = lig_map.get(seq)
        if not glyph:
            sys.exit(f"完整字体里找不到图标 {icon!r} 的连字（它被组织成 {seq}）")
        wanted.add(glyph)
        letters.update(seq)

    # 只保留需要的连字，避免 subsetter 的 layout closure 把全部图标都拉回来
    for first in list(st.ligatures.keys()):
        kept = [l for l in st.ligatures[first] if l.LigGlyph in wanted]
        if kept:
            st.ligatures[first] = kept
        else:
            del st.ligatures[first]

    opts = subset.Options()
    opts.layout_features = ["rlig"]
    opts.layout_closure = False
    opts.name_IDs = ["*"]
    opts.notdef_outline = True
    opts.recommended_glyphs = True
    opts.drop_tables += ["GPOS", "GDEF"]
    opts.flavor = "woff2"

    subsetter = subset.Subsetter(options=opts)
    subsetter.populate(glyphs={".notdef"} | letters | wanted)
    subsetter.subset(font)

    import base64
    import io

    buf = io.BytesIO()
    font.flavor = "woff2"
    font.save(buf)
    b64 = base64.b64encode(buf.getvalue()).decode("ascii")

    out = root / "src/ui/assets/material-icons.js"
    icons_js = "[" + ", ".join(f'"{x}"' for x in icons) + "]"
    with open(out, "w", encoding="utf-8", newline="\n") as fh:
        fh.write(
            '// Material Icons 图标字体（woff2 子集，仅保留代码里 icon="..." 用到的图标及连字）。\n'
            "// 自动生成：请勿手改，重新生成方式见 scripts/gen-icon-font.py / AGENTS.md「资源体积」。\n"
            "// 新增 icon 后需重新生成，否则该图标会退化成文字显示（npm run test:icons 会拦截）。\n"
            "\n"
            f"export const ICON_FONT_ICONS = {icons_js};\n"
            "\n"
            "export const ICON_FONT_DATA_URL =\n"
            f'    "data:font/woff2;base64,{b64}";\n'
        )
    print(f"gen:icons  {out.relative_to(root)}  {len(icons)} icons, {len(buf.getvalue())} bytes woff2")


if __name__ == "__main__":
    main()
