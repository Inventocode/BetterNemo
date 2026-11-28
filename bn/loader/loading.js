// 加载动画遮罩与进度文案。

import { PLAYER } from "./env.js";

/** 注入 Better Nemo 加载动画遮罩（仅 player 模式） */
export function initLoading() {
    if (!PLAYER) return;
    (async function () {
        while (!document["body"]) await new Promise(resolve => setTimeout(resolve, 100));
        document.body.insertAdjacentHTML("afterbegin", `<div class="loader-mask"><div class="loader">${'<div class="text"><span>Better Nemo</span></div>'.repeat(9)}<div class="line"></div></div></div>`);
    })();
}

export function hideLoader() {
    if (!document.querySelector(".loader-mask")) return;
    document.querySelector(".loader-mask").style.display = "none";
}

export function setLoaderInfo(info, id = 1) {
    if (id == 1) document.title = info;
    if (!document.querySelector(".loader")) return;
    if (!document.querySelector(`.loader > .info.info-${id}`)) document.querySelector(".loader").insertAdjacentHTML("beforeend", `<div class="info info-${id}" style="top:calc(50% + ${20 + id * 20}px)"><span>${info}</span></div>`);
    document.querySelector(`.loader > .info.info-${id}`).innerHTML = `<span>${info}</span>`;
}
