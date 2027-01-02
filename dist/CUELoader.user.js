// ==UserScript==
// @name         CUELoader
// @namespace    http://tampermonkey.net/
// @version      preview
// @description  我去，啥鱼没写介绍
// @author       Inventocode
// @match        https://kitten.codemao.cn*
// @match        https://kitten4.codemao.cn*
// @match        https://kn.codemao.cn/editor*
// @match        https://player.codemao.cn/old/*
// @match        https://player.codemao.cn/new/*
// @match        https://kn.codemao.cn/player*
// @match        https://kn.codemao.cn/view*
// @match        https://knn.pickcat.dao3.fun/editor*
// @run-at       document-start
// @grant        none
// ==/UserScript==


/**
 * js-base64
 * Copyright (c) 2014, Dan Kogai All rights reserved.
 * Licensed under BSD-3-Clause.
 */
// prettier-ignore
!function (t, n) { var r, e; "object" == typeof exports && "undefined" != typeof module ? module.exports = n() : "function" == typeof define && define.amd ? define(n) : (r = t.Base64, (e = n()).noConflict = function () { return t.Base64 = r, e; }, t.Meteor && (Base64 = e), t.Base64 = e); }("undefined" != typeof self ? self : "undefined" != typeof window ? window : "undefined" != typeof global ? global : this, (function () { "use strict"; var t, n = "3.7.8", r = n, e = "function" == typeof Buffer, o = "function" == typeof TextDecoder ? new TextDecoder : void 0, u = "function" == typeof TextEncoder ? new TextEncoder : void 0, i = Array.prototype.slice.call("ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/="), f = (t = {}, i.forEach((function (n, r) { return t[n] = r; })), t), c = /^(?:[A-Za-z\d+\/]{4})*?(?:[A-Za-z\d+\/]{2}(?:==)?|[A-Za-z\d+\/]{3}=?)?$/, a = String.fromCharCode.bind(String), d = "function" == typeof Uint8Array.from ? Uint8Array.from.bind(Uint8Array) : function (t) { return new Uint8Array(Array.prototype.slice.call(t, 0)); }, s = function (t) { return t.replace(/=/g, "").replace(/[+\/]/g, (function (t) { return "+" == t ? "-" : "_"; })); }, l = function (t) { return t.replace(/[^A-Za-z0-9\+\/]/g, ""); }, h = function (t) { for (var n, r, e, o, u = "", f = t.length % 3, c = 0; c < t.length;) { if ((r = t.charCodeAt(c++)) > 255 || (e = t.charCodeAt(c++)) > 255 || (o = t.charCodeAt(c++)) > 255) throw new TypeError("invalid character found"); u += i[(n = r << 16 | e << 8 | o) >> 18 & 63] + i[n >> 12 & 63] + i[n >> 6 & 63] + i[63 & n]; } return f ? u.slice(0, f - 3) + "===".substring(f) : u; }, p = "function" == typeof btoa ? function (t) { return btoa(t); } : e ? function (t) { return Buffer.from(t, "binary").toString("base64"); } : h, y = e ? function (t) { return Buffer.from(t).toString("base64"); } : function (t) { for (var n = [], r = 0, e = t.length; r < e; r += 4096)n.push(a.apply(null, t.subarray(r, r + 4096))); return p(n.join("")); }, A = function (t, n) { return void 0 === n && (n = !1), n ? s(y(t)) : y(t); }, b = function (t) { if (t.length < 2) return (n = t.charCodeAt(0)) < 128 ? t : n < 2048 ? a(192 | n >>> 6) + a(128 | 63 & n) : a(224 | n >>> 12 & 15) + a(128 | n >>> 6 & 63) + a(128 | 63 & n); var n = 65536 + 1024 * (t.charCodeAt(0) - 55296) + (t.charCodeAt(1) - 56320); return a(240 | n >>> 18 & 7) + a(128 | n >>> 12 & 63) + a(128 | n >>> 6 & 63) + a(128 | 63 & n); }, g = /[\uD800-\uDBFF][\uDC00-\uDFFFF]|[^\x00-\x7F]/g, B = function (t) { return t.replace(g, b); }, x = e ? function (t) { return Buffer.from(t, "utf8").toString("base64"); } : u ? function (t) { return y(u.encode(t)); } : function (t) { return p(B(t)); }, C = function (t, n) { return void 0 === n && (n = !1), n ? s(x(t)) : x(t); }, m = function (t) { return C(t, !0); }, v = /[\xC0-\xDF][\x80-\xBF]|[\xE0-\xEF][\x80-\xBF]{2}|[\xF0-\xF7][\x80-\xBF]{3}/g, U = function (t) { switch (t.length) { case 4: var n = ((7 & t.charCodeAt(0)) << 18 | (63 & t.charCodeAt(1)) << 12 | (63 & t.charCodeAt(2)) << 6 | 63 & t.charCodeAt(3)) - 65536; return a(55296 + (n >>> 10)) + a(56320 + (1023 & n)); case 3: return a((15 & t.charCodeAt(0)) << 12 | (63 & t.charCodeAt(1)) << 6 | 63 & t.charCodeAt(2)); default: return a((31 & t.charCodeAt(0)) << 6 | 63 & t.charCodeAt(1)); } }, F = function (t) { return t.replace(v, U); }, w = function (t) { if (t = t.replace(/\s+/g, ""), !c.test(t)) throw new TypeError("malformed base64."); var n, r, e; t += "==".slice(2 - (3 & t.length)); for (var o = [], u = 0; u < t.length;)n = f[t.charAt(u++)] << 18 | f[t.charAt(u++)] << 12 | (r = f[t.charAt(u++)]) << 6 | (e = f[t.charAt(u++)]), 64 === r ? o.push(a(n >> 16 & 255)) : 64 === e ? o.push(a(n >> 16 & 255, n >> 8 & 255)) : o.push(a(n >> 16 & 255, n >> 8 & 255, 255 & n)); return o.join(""); }, S = "function" == typeof atob ? function (t) { return atob(l(t)); } : e ? function (t) { return Buffer.from(t, "base64").toString("binary"); } : w, E = e ? function (t) { return d(Buffer.from(t, "base64")); } : function (t) { return d(S(t).split("").map((function (t) { return t.charCodeAt(0); }))); }, D = function (t) { return E(j(t)); }, R = e ? function (t) { return Buffer.from(t, "base64").toString("utf8"); } : o ? function (t) { return o.decode(E(t)); } : function (t) { return F(S(t)); }, j = function (t) { return l(t.replace(/[-_]/g, (function (t) { return "-" == t ? "+" : "/"; }))); }, z = function (t) { return R(j(t)); }, T = function (t) { return { value: t, enumerable: !1, writable: !0, configurable: !0 }; }, Z = function () { var t = function (t, n) { return Object.defineProperty(String.prototype, t, T(n)); }; t("fromBase64", (function () { return z(this); })), t("toBase64", (function (t) { return C(this, t); })), t("toBase64URI", (function () { return C(this, !0); })), t("toBase64URL", (function () { return C(this, !0); })), t("toUint8Array", (function () { return D(this); })); }, I = function () { var t = function (t, n) { return Object.defineProperty(Uint8Array.prototype, t, T(n)); }; t("toBase64", (function (t) { return A(this, t); })), t("toBase64URI", (function () { return A(this, !0); })), t("toBase64URL", (function () { return A(this, !0); })); }, O = { version: n, VERSION: r, atob: S, atobPolyfill: w, btoa: p, btoaPolyfill: h, fromBase64: z, toBase64: C, encode: C, encodeURI: m, encodeURL: m, utob: B, btou: F, decode: z, isValid: function (t) { if ("string" != typeof t) return !1; var n = t.replace(/\s+/g, "").replace(/={0,2}$/, ""); return !/[^\s0-9a-zA-Z\+/]/.test(n) || !/[^\s0-9a-zA-Z\-_]/.test(n); }, fromUint8Array: A, toUint8Array: D, extendString: Z, extendUint8Array: I, extendBuiltins: function () { Z(), I(); }, Base64: {} }; return Object.keys(O).forEach((function (t) { return O.Base64[t] = O[t]; })), O; }));


/*!
 * mdui subset generated by scripts/gen-mdui.mjs (mdui@2.1.5)
 * Components: dialog, circular-progress, top-app-bar, top-app-bar-title, button-icon, navigation-rail, navigation-rail-item, button, card, checkbox, switch, text-field
 * Functions: snackbar
 * Licensed under MIT — https://www.mdui.org
 */
(()=>{function a(e,t,i,r){var o=arguments.length,n=o<3?t:r===null?r=Object.getOwnPropertyDescriptor(t,i):r,s;if(typeof Reflect=="object"&&typeof Reflect.decorate=="function")n=Reflect.decorate(e,t,i,r);else for(var l=e.length-1;l>=0;l--)(s=e[l])&&(n=(o<3?s(n):o>3?s(t,i,n):s(t,i))||n);return o>3&&n&&Object.defineProperty(t,i,n),n}var Ae=globalThis,Te=Ae.ShadowRoot&&(Ae.ShadyCSS===void 0||Ae.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,pi=Symbol(),ir=new WeakMap,re=class{constructor(t,i,r){if(this._$cssResult$=!0,r!==pi)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=i}get styleSheet(){let t=this.o,i=this.t;if(Te&&t===void 0){let r=i!==void 0&&i.length===1;r&&(t=ir.get(i)),t===void 0&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),r&&ir.set(i,t))}return t}toString(){return this.cssText}},rr=e=>new re(typeof e=="string"?e:e+"",void 0,pi),k=(e,...t)=>{let i=e.length===1?e[0]:t.reduce((r,o,n)=>r+(s=>{if(s._$cssResult$===!0)return s.cssText;if(typeof s=="number")return s;throw Error("Value passed to 'css' function must be a 'css' function result: "+s+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(o)+e[n+1],e[0]);return new re(i,e,pi)},or=(e,t)=>{if(Te)e.adoptedStyleSheets=t.map(i=>i instanceof CSSStyleSheet?i:i.styleSheet);else for(let i of t){let r=document.createElement("style"),o=Ae.litNonce;o!==void 0&&r.setAttribute("nonce",o),r.textContent=i.cssText,e.appendChild(r)}},mi=Te?e=>e:e=>e instanceof CSSStyleSheet?(t=>{let i="";for(let r of t.cssRules)i+=r.cssText;return rr(i)})(e):e;var{is:Vo,defineProperty:jo,getOwnPropertyDescriptor:Fo,getOwnPropertyNames:Ho,getOwnPropertySymbols:Uo,getPrototypeOf:qo}=Object,Re=globalThis,nr=Re.trustedTypes,Wo=nr?nr.emptyScript:"",Ko=Re.reactiveElementPolyfillSupport,oe=(e,t)=>e,Ct={toAttribute(e,t){switch(t){case Boolean:e=e?Wo:null;break;case Object:case Array:e=e==null?e:JSON.stringify(e)}return e},fromAttribute(e,t){let i=e;switch(t){case Boolean:i=e!==null;break;case Number:i=e===null?null:Number(e);break;case Object:case Array:try{i=JSON.parse(e)}catch{i=null}}return i}},Le=(e,t)=>!Vo(e,t),sr={attribute:!0,type:String,converter:Ct,reflect:!1,useDefault:!1,hasChanged:Le};Symbol.metadata??=Symbol("metadata"),Re.litPropertyMetadata??=new WeakMap;var bt=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,i=sr){if(i.state&&(i.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((i=Object.create(i)).wrapped=!0),this.elementProperties.set(t,i),!i.noAccessor){let r=Symbol(),o=this.getPropertyDescriptor(t,r,i);o!==void 0&&jo(this.prototype,t,o)}}static getPropertyDescriptor(t,i,r){let{get:o,set:n}=Fo(this.prototype,t)??{get(){return this[i]},set(s){this[i]=s}};return{get:o,set(s){let l=o?.call(this);n?.call(this,s),this.requestUpdate(t,l,r)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??sr}static _$Ei(){if(this.hasOwnProperty(oe("elementProperties")))return;let t=qo(this);t.finalize(),t.l!==void 0&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(oe("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(oe("properties"))){let i=this.properties,r=[...Ho(i),...Uo(i)];for(let o of r)this.createProperty(o,i[o])}let t=this[Symbol.metadata];if(t!==null){let i=litPropertyMetadata.get(t);if(i!==void 0)for(let[r,o]of i)this.elementProperties.set(r,o)}this._$Eh=new Map;for(let[i,r]of this.elementProperties){let o=this._$Eu(i,r);o!==void 0&&this._$Eh.set(o,i)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){let i=[];if(Array.isArray(t)){let r=new Set(t.flat(1/0).reverse());for(let o of r)i.unshift(mi(o))}else t!==void 0&&i.push(mi(t));return i}static _$Eu(t,i){let r=i.attribute;return r===!1?void 0:typeof r=="string"?r:typeof t=="string"?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),this.renderRoot!==void 0&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){let t=new Map,i=this.constructor.elementProperties;for(let r of i.keys())this.hasOwnProperty(r)&&(t.set(r,this[r]),delete this[r]);t.size>0&&(this._$Ep=t)}createRenderRoot(){let t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return or(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,i,r){this._$AK(t,r)}_$ET(t,i){let r=this.constructor.elementProperties.get(t),o=this.constructor._$Eu(t,r);if(o!==void 0&&r.reflect===!0){let n=(r.converter?.toAttribute!==void 0?r.converter:Ct).toAttribute(i,r.type);this._$Em=t,n==null?this.removeAttribute(o):this.setAttribute(o,n),this._$Em=null}}_$AK(t,i){let r=this.constructor,o=r._$Eh.get(t);if(o!==void 0&&this._$Em!==o){let n=r.getPropertyOptions(o),s=typeof n.converter=="function"?{fromAttribute:n.converter}:n.converter?.fromAttribute!==void 0?n.converter:Ct;this._$Em=o;let l=s.fromAttribute(i,n.type);this[o]=l??this._$Ej?.get(o)??l,this._$Em=null}}requestUpdate(t,i,r,o=!1,n){if(t!==void 0){let s=this.constructor;if(o===!1&&(n=this[t]),r??=s.getPropertyOptions(t),!((r.hasChanged??Le)(n,i)||r.useDefault&&r.reflect&&n===this._$Ej?.get(t)&&!this.hasAttribute(s._$Eu(t,r))))return;this.C(t,i,r)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(t,i,{useDefault:r,reflect:o,wrapped:n},s){r&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,s??i??this[t]),n!==!0||s!==void 0)||(this._$AL.has(t)||(this.hasUpdated||r||(i=void 0),this._$AL.set(t,i)),o===!0&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(i){Promise.reject(i)}let t=this.scheduleUpdate();return t!=null&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[o,n]of this._$Ep)this[o]=n;this._$Ep=void 0}let r=this.constructor.elementProperties;if(r.size>0)for(let[o,n]of r){let{wrapped:s}=n,l=this[o];s!==!0||this._$AL.has(o)||l===void 0||this.C(o,void 0,n,l)}}let t=!1,i=this._$AL;try{t=this.shouldUpdate(i),t?(this.willUpdate(i),this._$EO?.forEach(r=>r.hostUpdate?.()),this.update(i)):this._$EM()}catch(r){throw t=!1,this._$EM(),r}t&&this._$AE(i)}willUpdate(t){}_$AE(t){this._$EO?.forEach(i=>i.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(i=>this._$ET(i,this[i])),this._$EM()}updated(t){}firstUpdated(t){}};bt.elementStyles=[],bt.shadowRootOptions={mode:"open"},bt[oe("elementProperties")]=new Map,bt[oe("finalized")]=new Map,Ko?.({ReactiveElement:bt}),(Re.reactiveElementVersions??=[]).push("2.1.2");var gi=globalThis,ar=e=>e,Pe=gi.trustedTypes,lr=Pe?Pe.createPolicy("lit-html",{createHTML:e=>e}):void 0,vi="$lit$",yt=`lit$${Math.random().toFixed(9).slice(2)}$`,bi="?"+yt,Go=`<${bi}>`,Lt=document,se=()=>Lt.createComment(""),ae=e=>e===null||typeof e!="object"&&typeof e!="function",yi=Array.isArray,mr=e=>yi(e)||typeof e?.[Symbol.iterator]=="function",fi=`[ 	
\f\r]`,ne=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,cr=/-->/g,dr=/>/g,Tt=RegExp(`>|${fi}(?:([^\\s"'>=/]+)(${fi}*=${fi}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),hr=/'/g,ur=/"/g,fr=/^(?:script|style|textarea|title)$/i,wi=e=>(t,...i)=>({_$litType$:e,strings:t,values:i}),u=wi(1),Sn=wi(2),An=wi(3),B=Symbol.for("lit-noChange"),E=Symbol.for("lit-nothing"),pr=new WeakMap,Rt=Lt.createTreeWalker(Lt,129);function gr(e,t){if(!yi(e)||!e.hasOwnProperty("raw"))throw Error("invalid template strings array");return lr!==void 0?lr.createHTML(t):t}var vr=(e,t)=>{let i=e.length-1,r=[],o,n=t===2?"<svg>":t===3?"<math>":"",s=ne;for(let l=0;l<i;l++){let c=e[l],p,f,m=-1,w=0;for(;w<c.length&&(s.lastIndex=w,f=s.exec(c),f!==null);)w=s.lastIndex,s===ne?f[1]==="!--"?s=cr:f[1]!==void 0?s=dr:f[2]!==void 0?(fr.test(f[2])&&(o=RegExp("</"+f[2],"g")),s=Tt):f[3]!==void 0&&(s=Tt):s===Tt?f[0]===">"?(s=o??ne,m=-1):f[1]===void 0?m=-2:(m=s.lastIndex-f[2].length,p=f[1],s=f[3]===void 0?Tt:f[3]==='"'?ur:hr):s===ur||s===hr?s=Tt:s===cr||s===dr?s=ne:(s=Tt,o=void 0);let G=s===Tt&&e[l+1].startsWith("/>")?" ":"";n+=s===ne?c+Go:m>=0?(r.push(p),c.slice(0,m)+vi+c.slice(m)+yt+G):c+yt+(m===-2?l:G)}return[gr(e,n+(e[i]||"<?>")+(t===2?"</svg>":t===3?"</math>":"")),r]},le=class e{constructor({strings:t,_$litType$:i},r){let o;this.parts=[];let n=0,s=0,l=t.length-1,c=this.parts,[p,f]=vr(t,i);if(this.el=e.createElement(p,r),Rt.currentNode=this.el.content,i===2||i===3){let m=this.el.content.firstChild;m.replaceWith(...m.childNodes)}for(;(o=Rt.nextNode())!==null&&c.length<l;){if(o.nodeType===1){if(o.hasAttributes())for(let m of o.getAttributeNames())if(m.endsWith(vi)){let w=f[s++],G=o.getAttribute(m).split(yt),jt=/([.?@])?(.*)/.exec(w);c.push({type:1,index:n,name:jt[2],strings:G,ctor:jt[1]==="."?Me:jt[1]==="?"?Ie:jt[1]==="@"?Oe:Dt}),o.removeAttribute(m)}else m.startsWith(yt)&&(c.push({type:6,index:n}),o.removeAttribute(m));if(fr.test(o.tagName)){let m=o.textContent.split(yt),w=m.length-1;if(w>0){o.textContent=Pe?Pe.emptyScript:"";for(let G=0;G<w;G++)o.append(m[G],se()),Rt.nextNode(),c.push({type:2,index:++n});o.append(m[w],se())}}}else if(o.nodeType===8)if(o.data===bi)c.push({type:2,index:n});else{let m=-1;for(;(m=o.data.indexOf(yt,m+1))!==-1;)c.push({type:7,index:n}),m+=yt.length-1}n++}}static createElement(t,i){let r=Lt.createElement("template");return r.innerHTML=t,r}};function Pt(e,t,i=e,r){if(t===B)return t;let o=r!==void 0?i._$Co?.[r]:i._$Cl,n=ae(t)?void 0:t._$litDirective$;return o?.constructor!==n&&(o?._$AO?.(!1),n===void 0?o=void 0:(o=new n(e),o._$AT(e,i,r)),r!==void 0?(i._$Co??=[])[r]=o:i._$Cl=o),o!==void 0&&(t=Pt(e,o._$AS(e,t.values),o,r)),t}var De=class{constructor(t,i){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=i}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){let{el:{content:i},parts:r}=this._$AD,o=(t?.creationScope??Lt).importNode(i,!0);Rt.currentNode=o;let n=Rt.nextNode(),s=0,l=0,c=r[0];for(;c!==void 0;){if(s===c.index){let p;c.type===2?p=new Ft(n,n.nextSibling,this,t):c.type===1?p=new c.ctor(n,c.name,c.strings,this,t):c.type===6&&(p=new Ne(n,this,t)),this._$AV.push(p),c=r[++l]}s!==c?.index&&(n=Rt.nextNode(),s++)}return Rt.currentNode=Lt,o}p(t){let i=0;for(let r of this._$AV)r!==void 0&&(r.strings!==void 0?(r._$AI(t,r,i),i+=r.strings.length-2):r._$AI(t[i])),i++}},Ft=class e{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,i,r,o){this.type=2,this._$AH=E,this._$AN=void 0,this._$AA=t,this._$AB=i,this._$AM=r,this.options=o,this._$Cv=o?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode,i=this._$AM;return i!==void 0&&t?.nodeType===11&&(t=i.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,i=this){t=Pt(this,t,i),ae(t)?t===E||t==null||t===""?(this._$AH!==E&&this._$AR(),this._$AH=E):t!==this._$AH&&t!==B&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):mr(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==E&&ae(this._$AH)?this._$AA.nextSibling.data=t:this.T(Lt.createTextNode(t)),this._$AH=t}$(t){let{values:i,_$litType$:r}=t,o=typeof r=="number"?this._$AC(t):(r.el===void 0&&(r.el=le.createElement(gr(r.h,r.h[0]),this.options)),r);if(this._$AH?._$AD===o)this._$AH.p(i);else{let n=new De(o,this),s=n.u(this.options);n.p(i),this.T(s),this._$AH=n}}_$AC(t){let i=pr.get(t.strings);return i===void 0&&pr.set(t.strings,i=new le(t)),i}k(t){yi(this._$AH)||(this._$AH=[],this._$AR());let i=this._$AH,r,o=0;for(let n of t)o===i.length?i.push(r=new e(this.O(se()),this.O(se()),this,this.options)):r=i[o],r._$AI(n),o++;o<i.length&&(this._$AR(r&&r._$AB.nextSibling,o),i.length=o)}_$AR(t=this._$AA.nextSibling,i){for(this._$AP?.(!1,!0,i);t!==this._$AB;){let r=ar(t).nextSibling;ar(t).remove(),t=r}}setConnected(t){this._$AM===void 0&&(this._$Cv=t,this._$AP?.(t))}},Dt=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,i,r,o,n){this.type=1,this._$AH=E,this._$AN=void 0,this.element=t,this.name=i,this._$AM=o,this.options=n,r.length>2||r[0]!==""||r[1]!==""?(this._$AH=Array(r.length-1).fill(new String),this.strings=r):this._$AH=E}_$AI(t,i=this,r,o){let n=this.strings,s=!1;if(n===void 0)t=Pt(this,t,i,0),s=!ae(t)||t!==this._$AH&&t!==B,s&&(this._$AH=t);else{let l=t,c,p;for(t=n[0],c=0;c<n.length-1;c++)p=Pt(this,l[r+c],i,c),p===B&&(p=this._$AH[c]),s||=!ae(p)||p!==this._$AH[c],p===E?t=E:t!==E&&(t+=(p??"")+n[c+1]),this._$AH[c]=p}s&&!o&&this.j(t)}j(t){t===E?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}},Me=class extends Dt{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===E?void 0:t}},Ie=class extends Dt{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==E)}},Oe=class extends Dt{constructor(t,i,r,o,n){super(t,i,r,o,n),this.type=5}_$AI(t,i=this){if((t=Pt(this,t,i,0)??E)===B)return;let r=this._$AH,o=t===E&&r!==E||t.capture!==r.capture||t.once!==r.once||t.passive!==r.passive,n=t!==E&&(r===E||o);o&&this.element.removeEventListener(this.name,this,r),n&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}},Ne=class{constructor(t,i,r){this.element=t,this.type=6,this._$AN=void 0,this._$AM=i,this.options=r}get _$AU(){return this._$AM._$AU}_$AI(t){Pt(this,t)}},br={M:vi,P:yt,A:bi,C:1,L:vr,R:De,D:mr,V:Pt,I:Ft,H:Dt,N:Ie,U:Oe,B:Me,F:Ne},Yo=gi.litHtmlPolyfillSupport;Yo?.(le,Ft),(gi.litHtmlVersions??=[]).push("3.3.3");var yr=(e,t,i)=>{let r=i?.renderBefore??t,o=r._$litPart$;if(o===void 0){let n=i?.renderBefore??null;r._$litPart$=o=new Ft(t.insertBefore(se(),n),n,void 0,i??{})}return o._$AI(e),o};var xi=globalThis,A=class extends bt{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){let i=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=yr(i,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return B}};A._$litElement$=!0,A.finalized=!0,xi.litElementHydrateSupport?.({LitElement:A});var Xo=xi.litElementPolyfillSupport;Xo?.({LitElement:A});(xi.litElementVersions??=[]).push("4.2.2");var b=e=>(t,i)=>{i!==void 0?i.addInitializer(()=>{customElements.define(e,t)}):customElements.define(e,t)};var Qo={attribute:!0,type:String,converter:Ct,reflect:!1,hasChanged:Le},Jo=(e=Qo,t,i)=>{let{kind:r,metadata:o}=i,n=globalThis.litPropertyMetadata.get(o);if(n===void 0&&globalThis.litPropertyMetadata.set(o,n=new Map),r==="setter"&&((e=Object.create(e)).wrapped=!0),n.set(i.name,e),r==="accessor"){let{name:s}=i;return{set(l){let c=t.get.call(this);t.set.call(this,l),this.requestUpdate(s,c,e,!0,l)},init(l){return l!==void 0&&this.C(s,void 0,e,l),l}}}if(r==="setter"){let{name:s}=i;return function(l){let c=this[s];t.call(this,l),this.requestUpdate(s,c,e,!0,l)}}throw Error("Unsupported decorator location: "+r)};function d(e){return(t,i)=>typeof i=="object"?Jo(e,t,i):((r,o,n)=>{let s=o.hasOwnProperty(n);return o.constructor.createProperty(n,r),s?Object.getOwnPropertyDescriptor(o,n):void 0})(e,t,i)}function I(e){return d({...e,state:!0,attribute:!1})}var Ht=(e,t,i)=>(i.configurable=!0,i.enumerable=!0,Reflect.decorate&&typeof t!="object"&&Object.defineProperty(e,t,i),i);function Ut(e){return(t,i)=>{let{slot:r,selector:o}=e??{},n="slot"+(r?`[name=${r}]`:":not([name])");return Ht(t,i,{get(){let s=this.renderRoot?.querySelector(n),l=s?.assignedElements(e)??[];return o===void 0?l:l.filter(c=>c.matches(o))}})}}var Q={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},J=e=>(...t)=>({_$litDirective$:e,values:t}),at=class{constructor(t){}get _$AU(){return this._$AM._$AU}_$AT(t,i,r){this._$Ct=t,this._$AM=i,this._$Ci=r}_$AS(t,i){return this.update(t,i)}update(t,i){return this.render(...i)}};var j=J(class extends at{constructor(e){if(super(e),e.type!==Q.ATTRIBUTE||e.name!=="class"||e.strings?.length>2)throw Error("`classMap()` can only be used in the `class` attribute and must be the only part in the attribute.")}render(e){return" "+Object.keys(e).filter(t=>e[t]).join(" ")+" "}update(e,[t]){if(this.st===void 0){this.st=new Set,e.strings!==void 0&&(this.nt=new Set(e.strings.join(" ").split(/\s/).filter(r=>r!=="")));for(let r in t)t[r]&&!this.nt?.has(r)&&this.st.add(r);return this.render(t)}let i=e.element.classList;for(let r of this.st)r in t||(i.remove(r),this.st.delete(r));for(let r in t){let o=!!t[r];o===this.st.has(r)||this.nt?.has(r)||(o?(i.add(r),this.st.add(r)):(i.remove(r),this.st.delete(r)))}return B}});var{I:$s}=br;var wr=e=>e===null||typeof e!="object"&&typeof e!="function";var ze=e=>e.strings===void 0;var Zo={},xr=(e,t=Zo)=>e._$AH=t;var ce=(e,t)=>{let i=e._$AN;if(i===void 0)return!1;for(let r of i)r._$AO?.(t,!1),ce(r,t);return!0},Be=e=>{let t,i;do{if((t=e._$AM)===void 0)break;i=t._$AN,i.delete(e),e=t}while(i?.size===0)},$r=e=>{for(let t;t=e._$AM;e=t){let i=t._$AN;if(i===void 0)t._$AN=i=new Set;else if(i.has(e))break;i.add(e),rn(t)}};function tn(e){this._$AN!==void 0?(Be(this),this._$AM=e,$r(this)):this._$AM=e}function en(e,t=!1,i=0){let r=this._$AH,o=this._$AN;if(o!==void 0&&o.size!==0)if(t)if(Array.isArray(r))for(let n=i;n<r.length;n++)ce(r[n],!1),Be(r[n]);else r!=null&&(ce(r,!1),Be(r));else ce(this,e)}var rn=e=>{e.type==Q.CHILD&&(e._$AP??=en,e._$AQ??=tn)},qt=class extends at{constructor(){super(...arguments),this._$AN=void 0}_$AT(t,i,r){super._$AT(t,i,r),$r(this),this.isConnected=t._$AU}_$AO(t,i=!0){t!==this.isConnected&&(this.isConnected=t,t?this.reconnected?.():this.disconnected?.()),i&&(ce(this,t),Be(this))}setValue(t){if(ze(this._$Ct))this._$Ct._$AI(t,this);else{let i=[...this._$Ct._$AH];i[this._$Ci]=t,this._$Ct._$AI(i,this,0)}}disconnected(){}reconnected(){}};var L=()=>new ki,ki=class{},$i=new WeakMap,T=J(class extends qt{render(e){return E}update(e,[t]){let i=t!==this.G;return i&&this.rt(void 0),(i||this.lt!==this.ct)&&(this.G=t,this.ht=e.options?.host,this.rt(this.ct=e.element)),E}rt(e){if(this.G!==void 0)if(this.isConnected||(e=void 0),typeof this.G=="function"){let t=this.ht??globalThis,i=$i.get(t);i===void 0&&(i=new WeakMap,$i.set(t,i)),i.get(this.G)!==void 0&&this.G.call(this.ht,void 0),i.set(this.G,e),e!==void 0&&this.G.call(this.ht,e)}else this.G.value=e}get lt(){return typeof this.G=="function"?$i.get(this.ht??globalThis)?.get(this.G):this.G?.value}disconnected(){this.lt===this.ct&&this.rt(void 0)}reconnected(){this.rt(this.ct)}});function q(e,t,i){return e?t(e):i?.(e)}var _=class extends A{emit(t,i){let r=new CustomEvent(t,Object.assign({bubbles:!0,cancelable:!1,composed:!0,detail:{}},i));return this.dispatchEvent(r)}};function kr(e){return e!==null&&typeof e=="object"&&"constructor"in e&&e.constructor===Object}function Ci(e={},t={}){let i=["__proto__","constructor","prototype"];Object.keys(t).filter(r=>i.indexOf(r)<0).forEach(r=>{typeof e[r]>"u"?e[r]=t[r]:kr(t[r])&&kr(e[r])&&Object.keys(t[r]).length>0&&Ci(e[r],t[r])})}var Cr={body:{},addEventListener(){},removeEventListener(){},activeElement:{blur(){},nodeName:""},querySelector(){return null},querySelectorAll(){return[]},getElementById(){return null},createEvent(){return{initEvent(){}}},createElement(){return{children:[],childNodes:[],style:{},setAttribute(){},getElementsByTagName(){return[]}}},createElementNS(){return{}},importNode(){return null},location:{hash:"",host:"",hostname:"",href:"",origin:"",pathname:"",protocol:"",search:""}};function N(){let e=typeof document<"u"?document:{};return Ci(e,Cr),e}var on={document:Cr,navigator:{userAgent:""},location:{hash:"",host:"",hostname:"",href:"",origin:"",pathname:"",protocol:"",search:""},history:{replaceState(){},pushState(){},go(){},back(){}},CustomEvent:function(){return this},addEventListener(){},removeEventListener(){},getComputedStyle(){return{getPropertyValue(){return""}}},Image(){},Date(){},screen:{},setTimeout(){},clearTimeout(){},matchMedia(){return{}},requestAnimationFrame(e){return typeof setTimeout>"u"?(e(),null):setTimeout(e,0)},cancelAnimationFrame(e){typeof setTimeout>"u"||clearTimeout(e)}};function Y(){let e=typeof window<"u"?window:{};return Ci(e,on),e}var Wt=e=>[...new Set(e)];var Mt=(e=N())=>/complete|interactive/.test(e.readyState),de=e=>N().createElement(e),Ve=(e,t)=>e.appendChild(t),je=e=>e.parentNode?e.parentNode.removeChild(e):e,Fe=(e,t)=>{let i=de(t);return i.innerHTML=e,[].slice.call(i.childNodes)};var et=class{constructor(t,i){this.defined=!1,(this.host=t).addController(this),this.relatedElements=i.relatedElements,this.needDomReady=i.needDomReady||!!i.relatedElements,this.onSlotChange=this.onSlotChange.bind(this)}hostConnected(){this.host.shadowRoot.addEventListener("slotchange",this.onSlotChange)}hostDisconnected(){this.host.shadowRoot.removeEventListener("slotchange",this.onSlotChange)}isDefined(){return this.defined?!0:(this.defined=(!this.needDomReady||Mt())&&!this.getUndefinedLocalNames().length,this.defined)}async whenDefined(){if(this.defined)return Promise.resolve();let t=N();this.needDomReady&&!Mt(t)&&await new Promise(r=>{t.addEventListener("DOMContentLoaded",()=>r(),{once:!0})});let i=this.getUndefinedLocalNames();if(i.length){let r=[];i.forEach(o=>{r.push(customElements.whenDefined(o))}),await Promise.all(r)}this.defined=!0}getScopeLocalNameSelector(){let t=this.relatedElements;return t?Array.isArray(t)?t.map(i=>`${i}:not(:defined)`).join(","):Object.keys(t).filter(i=>!t[i]).map(i=>`${i}:not(:defined)`).join(","):null}getGlobalLocalNameSelector(){let t=this.relatedElements;return!t||Array.isArray(t)?null:Object.keys(t).filter(i=>t[i]).map(i=>`${i}:not(:defined)`).join(",")}getUndefinedLocalNames(){let t=this.getScopeLocalNameSelector(),i=this.getGlobalLocalNameSelector(),r=t?[...this.host.querySelectorAll(t)]:[],o=i?[...N().querySelectorAll(i)]:[],n=[...r,...o].map(s=>s.localName);return Wt(n)}onSlotChange(){let t=this.getScopeLocalNameSelector();t&&this.host.querySelectorAll(t).length&&(this.defined=!1)}};var Kt=(e,t)=>e?.nodeName.toLowerCase()===t.toLowerCase(),R=e=>typeof e=="function",P=e=>typeof e=="string",It=e=>typeof e=="number",Er=e=>typeof e=="boolean",D=e=>typeof e>"u",Ei=e=>e===null,he=e=>typeof Window<"u"&&e instanceof Window,ue=e=>typeof Document<"u"&&e instanceof Document,lt=e=>typeof Element<"u"&&e instanceof Element,_r=e=>typeof Node<"u"&&e instanceof Node,wt=e=>!R(e)&&!he(e)&&It(e.length),it=e=>typeof e=="object"&&e!==null,pe=e=>ue(e)?e.documentElement:e,me=e=>e.replace(/-([a-z])/g,(t,i)=>i.toUpperCase()),Gt=e=>e&&e.replace(/^./,e[0].toLowerCase()).replace(/[A-Z]/g,t=>"-"+t.toLowerCase()),He=()=>!1,Sr=()=>!0,$=(e,t)=>{for(let i=0;i<e.length;i+=1)if(t.call(e[i],e[i],i)===!1)return e;return e},M=(e,t)=>{let i=Object.keys(e);for(let r=0;r<i.length;r+=1){let o=i[r];if(t.call(e[o],o,e[o])===!1)return e}return e};var O=class{constructor(t){return this.length=0,t?($(t,(i,r)=>{this[r]=i}),this.length=t.length,this):this}};var nn=()=>{let e=function(t){if(!t)return new O;if(t instanceof O)return t;if(R(t)){let i=N();return Mt(i)?t.call(i,e):i.addEventListener("DOMContentLoaded",()=>t.call(i,e),{once:!0}),new O([i])}if(P(t)){let i=t.trim();if(i.startsWith("<")&&i.endsWith(">")){let o="div";return M({li:"ul",tr:"tbody",td:"tr",th:"tr",tbody:"table",option:"select"},(s,l)=>{if(i.startsWith(`<${s}`))return o=l,!1}),new O(Fe(i,o))}let r=N();return new O(r.querySelectorAll(t))}return wt(t)&&!_r(t)?new O(t):new O([t])};return e.fn=O.prototype,e},h=nn();var F=class{constructor(t,...i){this.slotNames=[],(this.host=t).addController(this),this.slotNames=i,this.onSlotChange=this.onSlotChange.bind(this)}hostConnected(){this.host.shadowRoot.addEventListener("slotchange",this.onSlotChange),Mt()||h(()=>{this.host.requestUpdate()})}hostDisconnected(){this.host.shadowRoot.removeEventListener("slotchange",this.onSlotChange)}test(t){return t==="[default]"?this.hasDefaultSlot():this.hasNamedSlot(t)}hasDefaultSlot(){return[...this.host.childNodes].some(t=>t.nodeType===t.TEXT_NODE&&t.textContent.trim()!==""||t.nodeType===t.ELEMENT_NODE&&!t.hasAttribute("slot"))}hasNamedSlot(t){return this.host.querySelector(`:scope > [slot="${t}"]`)!==null}onSlotChange(t){let i=t.target;(this.slotNames.includes("[default]")&&!i.name||i.name&&this.slotNames.includes(i.name))&&this.host.requestUpdate()}};function C(e,t=!1){return(i,r)=>{let{update:o}=i;e in i&&(i.update=function(n){if(n.has(e)){let s=n.get(e),l=this[e];s!==l&&(!t||this.hasUpdated)&&this[r](s,l)}o.call(this,n)})}}function rt(e,t,i){return e?new Promise(r=>{if(i.duration===1/0)throw new Error("Promise-based animations must be finite.");It(i.duration)&&isNaN(i.duration)&&(i.duration=0),i.easing===""&&(i.easing="linear");let o=e.animate(t,i);o.addEventListener("cancel",r,{once:!0}),o.addEventListener("finish",r,{once:!0})}):Promise.resolve()}function xt(e){return e?Promise.all(e.getAnimations().map(t=>new Promise(i=>{let r=requestAnimationFrame(i);t.addEventListener("cancel",()=>r,{once:!0}),t.addEventListener("finish",()=>r,{once:!0}),t.cancel()}))):Promise.resolve()}var g=e=>e!==null&&e.toLowerCase()!=="false";function Ar(e){let t=Y(),i=e.localName;return e.getAttribute("tabindex")==="-1"||e.hasAttribute("disabled")||e.hasAttribute("aria-disabled")&&e.getAttribute("aria-disabled")!=="false"||i==="input"&&e.getAttribute("type")==="radio"&&!e.hasAttribute("checked")||e.offsetParent===null||t.getComputedStyle(e).visibility==="hidden"?!1:(i==="audio"||i==="video")&&e.hasAttribute("controls")||e.hasAttribute("tabindex")||e.hasAttribute("contenteditable")&&e.getAttribute("contenteditable")!=="false"?!0:["button","input","select","textarea","a","audio","video","summary"].includes(i)}function Tr(e){let t=[];function i(n){n instanceof HTMLElement&&(t.push(n),n.shadowRoot!==null&&n.shadowRoot.mode==="open"&&i(n.shadowRoot)),[...n.children].forEach(l=>i(l))}i(e);let r=t.find(n=>Ar(n))??null,o=t.reverse().find(n=>Ar(n))??null;return{start:r,end:o}}var fe=[],Ue=class{constructor(t){this.tabDirection="forward",this.element=t,this.handleFocusIn=this.handleFocusIn.bind(this),this.handleKeyDown=this.handleKeyDown.bind(this),this.handleKeyUp=this.handleKeyUp.bind(this)}activate(){fe.push(this.element),document.addEventListener("focusin",this.handleFocusIn),document.addEventListener("keydown",this.handleKeyDown),document.addEventListener("keyup",this.handleKeyUp)}deactivate(){fe=fe.filter(t=>t!==this.element),document.removeEventListener("focusin",this.handleFocusIn),document.removeEventListener("keydown",this.handleKeyDown),document.removeEventListener("keyup",this.handleKeyUp)}isActive(){return fe[fe.length-1]===this.element}checkFocus(){if(this.isActive()&&!this.element.matches(":focus-within")){let{start:t,end:i}=Tr(this.element),r=this.tabDirection==="forward"?t:i;typeof r?.focus=="function"&&r.focus({preventScroll:!0})}}handleFocusIn(){this.checkFocus()}handleKeyDown(t){t.key==="Tab"&&t.shiftKey&&(this.tabDirection="backward"),requestAnimationFrame(()=>this.checkFocus())}handleKeyUp(){this.tabDirection="forward"}};var qe=(e,t,i)=>{let r=e.getAttribute(t);return Ei(r)?i:r},_i=(e,t)=>{e.removeAttribute(t)},We=(e,t,i)=>{Ei(i)?_i(e,t):e.setAttribute(t,i)};var ge=(e,t)=>Y().getComputedStyle(e).getPropertyValue(Gt(t)),Si=e=>ge(e,"box-sizing")==="border-box",Ke=(e,t,i)=>{let r=t==="width"?["Left","Right"]:["Top","Bottom"];return[0,1].reduce((o,n,s)=>{let l=i+r[s];return i==="border"&&(l+="Width"),o+parseFloat(ge(e,l)||"0")},0)},Rr=(e,t)=>{if(t==="width"||t==="height"){let i=e.getBoundingClientRect()[t];return Si(e)?`${i}px`:`${i-Ke(e,t,"border")-Ke(e,t,"padding")}px`}return ge(e,t)},Lr=["animation-iteration-count","column-count","fill-opacity","flex-grow","flex-shrink","font-weight","grid-area","grid-column","grid-column-end","grid-column-start","grid-row","grid-row-end","grid-row-start","line-height","opacity","order","orphans","widows","z-index","zoom"];h.fn.each=function(e){return $(this,(t,i)=>e.call(t,i,t))};$(["attr","prop","css"],(e,t)=>{let i=(o,n,s)=>{if(D(s))return;if(t===0)return We(o,n,s);if(t===1){o[n]=s;return}n=Gt(n);let l=()=>n.startsWith("--")||Lr.includes(n)?"":"px";o.style.setProperty(n,It(s)?`${s}${l()}`:s)},r=(o,n)=>t===0?qe(o,n):t===1?o[n]:Rr(o,n);h.fn[e]=function(o,n){if(it(o))return M(o,(s,l)=>{this[e](s,l)}),this;if(arguments.length===1){let s=this[0];return lt(s)?r(s,o):void 0}return this.each((s,l)=>{i(l,o,R(n)?n.call(l,s,r(l,o)):n)})}});var Yt=(e,t)=>{let i=`--mdui-motion-easing-${t}`;return h(e).css(i).trim()},Xt=(e,t)=>{let i=`--mdui-motion-duration-${t}`,r=h(e).css(i).trim().toLowerCase();return r.endsWith("ms")?parseFloat(r):parseFloat(r)*1e3};$(["add","remove","toggle"],e=>{h.fn[`${e}Class`]=function(t){return e==="remove"&&!arguments.length?this.each((i,r)=>{We(r,"class","")}):this.each((i,r)=>{if(!lt(r))return;let o=(R(t)?t.call(r,i,qe(r,"class","")):t).split(" ").filter(n=>n);$(o,n=>{r.classList[e](n)})})}});h.fn.get=function(e){return e===void 0?[].slice.call(this):this[e>=0?e:e+this.length]};$(["insertBefore","insertAfter"],(e,t)=>{h.fn[e]=function(i){let r=t?h(this.get().reverse()):this,o=h(i),n=[];return o.each((s,l)=>{l.parentNode&&r.each((c,p)=>{let f=s?p.cloneNode(!0):p,m=t?l.nextSibling:l;n.push(f),l.parentNode.insertBefore(f,m)})}),h(t?n.reverse():n)}});var sn=e=>P(e)&&!(e.startsWith("<")&&e.endsWith(">"));$(["before","after"],(e,t)=>{h.fn[e]=function(...i){return t===1&&(i=i.reverse()),this.each((r,o)=>{let n=R(i[0])?[i[0].call(o,r,o.innerHTML)]:i;$(n,s=>{let l;sn(s)?l=h(Fe(s,"div")):r&&lt(s)?l=h(s.cloneNode(!0)):l=h(s),l[t?"insertAfter":"insertBefore"](o)})})}});function Pr(e,t){return wt(e)?$(e,(i,r)=>t.call(i,r,i)):M(e,t)}function Dr(e,t){let i=Y(),r,o=[];return Pr(e,(n,s)=>{r=t.call(i,s,n),r!=null&&o.push(r)}),[].concat(...o)}h.fn.map=function(e){return new O(Dr(this,(t,i)=>e.call(t,i,t)))};h.fn.clone=function(){return this.map(function(){return this.cloneNode(!0)})};h.fn.is=function(e){let t=!1;if(R(e))return this.each((r,o)=>{e.call(o,r,o)&&(t=!0)}),t;if(P(e))return this.each((r,o)=>{ue(o)||he(o)||o.matches.call(o,e)&&(t=!0)}),t;let i=h(e);return this.each((r,o)=>{i.each((n,s)=>{o===s&&(t=!0)})}),t};h.fn.remove=function(e){return this.each((t,i)=>{(!e||h(i).is(e))&&je(i)})};$(["prepend","append"],(e,t)=>{h.fn[e]=function(...i){return this.each((r,o)=>{let n=o.childNodes,s=n.length,l=s?n[t?s-1:0]:de("div");s||Ve(o,l);let c=R(i[0])?[i[0].call(o,r,o.innerHTML)]:i;r&&(c=c.map(p=>P(p)?p:h(p).clone())),h(l)[t?"after":"before"](...c),s||je(l)})}});$(["appendTo","prependTo"],(e,t)=>{h.fn[e]=function(i){let r=[],o=h(i).map((s,l)=>{let c=l.childNodes,p=c.length;if(p)return c[t?0:p-1];let f=de("div");return Ve(l,f),r.push(f),f}),n=this[t?"insertBefore":"insertAfter"](o);return h(r).remove(),n}});var Mr=(e,t,i,r,o,n)=>{let s=l=>Ke(e,t.toLowerCase(),l)*n;return r===2&&o&&(i+=s("margin")),Si(e)?(r===0&&(i-=s("border")),r===1&&(i-=s("border"),i-=s("padding"))):(r===0&&(i+=s("padding")),r===2&&(i+=s("border"),i+=s("padding"))),i},Ir=(e,t,i,r)=>{let o=N(),n=`client${t}`,s=`scroll${t}`,l=`offset${t}`,c=`inner${t}`;if(he(e))return i===2?e[c]:pe(o)[n];if(ue(e)){let f=pe(e);return Math.max(e.body[s],f[s],e.body[l],f[l],f[n])}let p=parseFloat(ge(e,t.toLowerCase())||"0");return Mr(e,t,p,i,r,1)},an=(e,t,i,r,o,n)=>{let s=R(n)?n.call(e,t,Ir(e,i,r,o)):n;if(s==null)return;let l=h(e),c=i.toLowerCase();if(P(s)&&["auto","inherit",""].includes(s)){l.css(c,s);return}let p=s.toString().replace(/\b[0-9.]*/,""),f=parseFloat(s);s=Mr(e,i,f,r,o,-1)+(p||"px"),l.css(c,s)};$(["Width","Height"],e=>{$([`inner${e}`,e.toLowerCase(),`outer${e}`],(t,i)=>{h.fn[t]=function(r,o){let n=arguments.length&&(i<2||!Er(r)),s=r===!0||o===!0;return n?this.each((l,c)=>an(c,l,e,i,s,r)):this.length?Ir(this[0],e,i,s):void 0}})});var Ai,ln=e=>{if(D(document))return 0;if(e||Ai===void 0){let t=h("<div>").css({width:"100%",height:"200px"}),i=h("<div>").css({position:"absolute",top:"0",left:"0",pointerEvents:"none",visibility:"hidden",width:"200px",height:"150px",overflow:"hidden"}).append(t).appendTo(document.body),r=t[0].offsetWidth;i.css("overflow","scroll");let o=t[0].offsetWidth;r===o&&(o=i[0].clientWidth),i.remove(),Ai=r-o}return Ai},cn=e=>e.scrollHeight>e.clientHeight,ve=new WeakMap,Or="mdui-lock-screen",Nr=(e,t)=>{let i=N();t??=i.documentElement,ve.has(t)||ve.set(t,new Set),ve.get(t).add(e);let o=h(t);cn(t)&&o.css("width",`calc(100% - ${ln()}px)`),o.addClass(Or)},Ti=(e,t)=>{let i=N();t??=i.documentElement;let r=ve.get(t);r&&(r.delete(e),r.size===0&&(ve.delete(t),h(t).removeClass(Or).width("")))};var z=u`${E}`;var S=k`:host{box-sizing:border-box}:host *,:host ::after,:host ::before{box-sizing:inherit}:host :focus,:host :focus-visible,:host(:focus),:host(:focus-visible){outline:0}[hidden]{display:none!important}`;var Ge="lit-localize-status";var zr=e=>typeof e!="string"&&"strTag"in e,Ri=(e,t,i)=>{let r=e[0];for(let o=1;o<e.length;o++)r+=t[i?i[o-1]:o-1],r+=e[o];return r};var Ye=e=>zr(e)?Ri(e.strings,e.values):e;var Li=Ye;var Xe=class{constructor(){this.settled=!1,this.promise=new Promise((t,i)=>{this._resolve=t,this._reject=i})}resolve(t){this.settled=!0,this._resolve(t)}reject(t){this.settled=!0,this._reject(t)}};var dn=[];for(let e=0;e<256;e++)dn[e]=(e>>4&15).toString(16)+(e&15).toString(16);var un=new Xe;un.resolve();var Br=!1,Qe=new Map,Vr=(e,t)=>{Br||(Br=!0,Y().addEventListener(Ge,o=>{o.detail.status==="ready"&&Qe.forEach(n=>{n.forEach(s=>s())})}));let i=Qe.get(e)||[];i.push(t),Qe.set(e,i)},Qt=e=>{Qe.delete(e)};var jr="important",pn=" !"+jr,Fr=J(class extends at{constructor(e){if(super(e),e.type!==Q.ATTRIBUTE||e.name!=="style"||e.strings?.length>2)throw Error("The `styleMap` directive must be used in the `style` attribute and must be the only part in the attribute.")}render(e){return Object.keys(e).reduce((t,i)=>{let r=e[i];return r==null?t:t+`${i=i.includes("-")?i:i.replace(/(?:^(webkit|moz|ms|o)|)(?=[A-Z])/g,"-$&").toLowerCase()}:${r};`},"")}update(e,[t]){let{style:i}=e.element;if(this.ft===void 0)return this.ft=new Set(Object.keys(t)),this.render(t);for(let r of this.ft)t[r]==null&&(this.ft.delete(r),r.includes("-")?i.removeProperty(r):i[r]=null);for(let r in t){let o=t[r];if(o!=null){this.ft.add(r);let n=typeof o=="string"&&o.endsWith(pn);r.includes("-")||n?i.setProperty(r,n?o.slice(0,-11):o,n?jr:""):i[r]=o}}return B}});var Ot=class extends at{constructor(t){if(super(t),this.it=E,t.type!==Q.CHILD)throw Error(this.constructor.directiveName+"() can only be used in child bindings")}render(t){if(t===E||t==null)return this._t=void 0,this.it=t;if(t===B)return t;if(typeof t!="string")throw Error(this.constructor.directiveName+"() called with a non-string value");if(t===this.it)return this._t;this.it=t;let i=[t];return i.raw=i,this._t={_$litType$:this.constructor.resultType,strings:i,values:[]}}};Ot.directiveName="unsafeHTML",Ot.resultType=1;var Gc=J(Ot);var be=class extends Ot{};be.directiveName="unsafeSVG",be.resultType=2;var Je=J(be);var Ze=class{constructor(t){this.G=t}disconnect(){this.G=void 0}reconnect(t){this.G=t}deref(){return this.G}},ti=class{constructor(){this.Y=void 0,this.Z=void 0}get(){return this.Y}pause(){this.Y??=new Promise(t=>this.Z=t)}resume(){this.Z?.(),this.Y=this.Z=void 0}};var Hr=e=>!wr(e)&&typeof e.then=="function",Ur=1073741823,Pi=class extends qt{constructor(){super(...arguments),this._$Cwt=Ur,this._$Cbt=[],this._$CK=new Ze(this),this._$CX=new ti}render(...t){return t.find(i=>!Hr(i))??B}update(t,i){let r=this._$Cbt,o=r.length;this._$Cbt=i;let n=this._$CK,s=this._$CX;this.isConnected||this.disconnected();for(let l=0;l<i.length&&!(l>this._$Cwt);l++){let c=i[l];if(!Hr(c))return this._$Cwt=l,c;l<o&&c===r[l]||(this._$Cwt=Ur,o=0,Promise.resolve(c).then(async p=>{for(;s.get();)await s.get();let f=n.deref();if(f!==void 0){let m=f._$Cbt.indexOf(c);m>-1&&m<f._$Cwt&&(f._$Cwt=m,f.setValue(p))}}))}return B}disconnected(){this._$CK.disconnect(),this._$CX.pause()}reconnected(){this._$CK.reconnect(this),this._$CX.resume()}},qr=J(Pi);var Wr=(e,t)=>e!==t&&pe(e).contains(t);var Kr=(e,t)=>($(t,i=>{e.push(i)}),e);h.fn.find=function(e){let t=[];return this.each((i,r)=>{Kr(t,h(r.querySelectorAll(e)).get())}),new O(t)};var mn=Y().CustomEvent,ei=class extends mn{constructor(t,i){super(t,i),this.data=i.data,this.namespace=i.namespace}},Di=new WeakMap,fn=1,Mi=e=>(Di.has(e)||Di.set(e,++fn),Di.get(e)),Gr=new Map,ii=e=>{let t=Mi(e);return Gr.get(t)||Gr.set(t,[]).get(t)},ri=e=>{let t=e.split(".");return{type:t[0],namespace:t.slice(1).sort().join(" ")}},Yr=e=>new RegExp("(?:^| )"+e.replace(" "," .* ?")+"(?: |$)"),gn=(e,t,i,r)=>{let o=ri(t);return ii(e).filter(n=>n&&(!o.type||n.type===o.type)&&(!o.namespace||Yr(o.namespace).test(n.namespace))&&(!i||Mi(n.func)===Mi(i))&&(!r||n.selector===r))},Xr=(e,t,i,r,o)=>{let n=!1;it(r)&&r.useCapture&&(n=!0),t.split(" ").forEach(s=>{if(!s)return;let l=ri(s),c=(m,w)=>{i.apply(w,m.detail===null?[m]:[m].concat(m.detail))===!1&&(m.preventDefault(),m.stopPropagation())},p=m=>{m.namespace&&!Yr(m.namespace).test(l.namespace)||(m.data=r,o?h(e).find(o).get().reverse().forEach(w=>{(w===m.target||Wr(w,m.target))&&c(m,w)}):c(m,e))},f={type:l.type,namespace:l.namespace,func:i,selector:o,id:ii(e).length,proxy:p};ii(e).push(f),e.addEventListener(f.type,p,n)})},Qr=(e,t,i,r)=>{let o=ii(e),n=s=>{delete o[s.id],e.removeEventListener(s.type,s.proxy,!1)};t?t.split(" ").forEach(s=>{s&&gn(e,s,i,r).forEach(l=>{n(l)})}):o.forEach(s=>{n(s)})};h.fn.trigger=function(e,t=null,i){let{type:r,namespace:o}=ri(e),n=new ei(r,{detail:t,data:null,namespace:o,bubbles:!0,cancelable:!1,composed:!0,...i});return this.each((s,l)=>{l.dispatchEvent(n)})};function oi(e,...t){return $(t,i=>{M(i,(r,o)=>{D(o)||(e[r]=o)})}),e}var Jr="ajaxStart",Ii="ajaxSuccess",ye="ajaxError",ni="ajaxComplete",we={},Zr=e=>["GET","HEAD"].includes(e),Oi=(e,t)=>`${e}&${t}`.replace(/[&?]{1,2}/,"?"),to=e=>{let t=Y();return/^([\w-]+:)?\/\/([^/]+)/.test(e)&&RegExp.$2!==t.location.host},eo=e=>e>=200&&e<300||[0,304].includes(e),io=e=>{let t={url:"",method:"GET",data:"",processData:!0,async:!0,cache:!0,username:"",password:"",headers:{},xhrFields:{},statusCode:{},dataType:"",contentType:"application/x-www-form-urlencoded",timeout:0,global:!0};return M(we,(i,r)=>{!["beforeSend","success","error","complete","statusCode"].includes(i)&&!D(r)&&(t[i]=r)}),oi({},t,e)};var ro=e=>{if(!it(e)&&!Array.isArray(e))return"";let t=[],i=(r,o)=>{let n;it(o)?M(o,(s,l)=>{n=Array.isArray(o)&&!it(l)?"":s,i(`${r}[${n}]`,l)}):(n=o==null||o===""?"=":`=${encodeURIComponent(o)}`,t.push(encodeURIComponent(r)+n))};return Array.isArray(e)?$(e,({name:r,value:o})=>i(r,o)):M(e,i),t.join("&")};var oo=e=>{let t=N(),i=Y(),r=!1,o={},n={},s=io(e),l=s.method.toUpperCase(),{data:c,url:p}=s;p=p||i.location.toString();let{processData:f,async:m,cache:w,username:G,password:jt,headers:Oo,xhrFields:No,statusCode:zo,dataType:hi,contentType:ui,timeout:er,global:Bo}=s,Ee=Zr(l);c&&(Ee||f)&&!P(c)&&!(c instanceof ArrayBuffer)&&!(c instanceof Blob)&&!(c instanceof Document)&&!(c instanceof FormData)&&(c=ro(c)),c&&Ee&&(p=Oi(p,c),c=null);let ut=(X,vt,..._e)=>{Bo&&h(t).trigger(X,vt==="success"?n:o);let kt,x;vt in we&&(kt=we[vt](..._e)),s[vt]&&(x=s[vt](..._e)),vt==="beforeSend"&&[kt,x].includes(!1)&&(r=!0)};return(()=>{let X;return new Promise((vt,_e)=>{let kt=nt=>_e(new Error(nt));Ee&&!w&&(p=Oi(p,`_=${Date.now()}`));let x=new XMLHttpRequest;x.open(l,p,m,G,jt),(ui||c&&!Ee&&ui!==!1)&&x.setRequestHeader("Content-Type",ui),hi==="json"&&x.setRequestHeader("Accept","application/json, text/javascript"),M(Oo,(nt,tt)=>{D(tt)||x.setRequestHeader(nt,tt+"")}),to(p)||x.setRequestHeader("X-Requested-With","XMLHttpRequest"),M(No,(nt,tt)=>{x[nt]=tt}),o.xhr=n.xhr=x,o.options=n.options=s;let At;if(x.onload=()=>{At&&clearTimeout(At);let nt=eo(x.status),tt;if(nt)if(X=x.status===204||l==="HEAD"?"nocontent":x.status===304?"notmodified":"success",hi==="json"||!hi&&(x.getResponseHeader("content-type")||"").includes("json")){try{tt=l==="HEAD"?void 0:JSON.parse(x.responseText),n.response=tt}catch{X="parsererror",ut(ye,"error",x,X),kt(X)}X!=="parsererror"&&(ut(Ii,"success",tt,X,x),vt(tt))}else tt=l==="HEAD"?void 0:x.responseType==="text"||x.responseType===""?x.responseText:x.response,n.response=tt,ut(Ii,"success",tt,X,x),vt(tt);else X="error",ut(ye,"error",x,X),kt(X);$([we.statusCode??{},zo],Se=>{Se[x.status]&&(nt?Se[x.status](tt,X,x):Se[x.status](x,X))}),ut(ni,"complete",x,X)},x.onerror=()=>{At&&clearTimeout(At),ut(ye,"error",x,x.statusText),ut(ni,"complete",x,"error"),kt(x.statusText)},x.onabort=()=>{let nt="abort";At&&(nt="timeout",clearTimeout(At)),ut(ye,"error",x,nt),ut(ni,"complete",x,nt),kt(nt)},ut(Jr,"beforeSend",x,s),r)return kt("cancel");er>0&&(At=i.setTimeout(()=>x.abort(),er)),x.send(c)})})()};var no=k`:host{display:inline-block;width:1em;height:1em;font-weight:400;font-family:'Material Icons';font-display:block;font-style:normal;line-height:1;direction:ltr;letter-spacing:normal;white-space:nowrap;text-transform:none;word-wrap:normal;-webkit-font-smoothing:antialiased;text-rendering:optimizelegibility;-moz-osx-font-smoothing:grayscale;font-size:1.5rem}::slotted(svg),svg{width:100%;height:100%;fill:currentcolor}`;var xe=class extends _{constructor(){super(...arguments),this.hasSlotController=new F(this,"[default]")}render(){let t=()=>{if(this.name){let[i,r]=this.name.split("--");return u`<span translate="no" style="${Fr({fontFamily:new Map([["outlined","Material Icons Outlined"],["filled","Material Icons"],["rounded","Material Icons Round"],["sharp","Material Icons Sharp"],["two-tone","Material Icons Two Tone"]]).get(r)})}">${i}</span>`}return this.src?u`${qr(oo({url:this.src}).then(Je))}`:u``};return this.hasSlotController.test("[default]")?u`<slot></slot>`:t()}};xe.styles=[S,no];a([d({reflect:!0})],xe.prototype,"name",void 0);a([d({reflect:!0})],xe.prototype,"src",void 0);xe=a([b("mdui-icon")],xe);var so=k`:host{--shape-corner:var(--mdui-shape-corner-extra-large);--z-index:2300;position:fixed;z-index:var(--z-index);display:none;align-items:center;justify-content:center;inset:0;padding:3rem}::slotted(mdui-top-app-bar[slot=header]){position:absolute;border-top-left-radius:var(--mdui-shape-corner-extra-large);border-top-right-radius:var(--mdui-shape-corner-extra-large);background-color:rgb(var(--mdui-color-surface-container-high))}:host([fullscreen]:not([fullscreen=false i])){--shape-corner:var(--mdui-shape-corner-none);padding:0}:host([fullscreen]:not([fullscreen=false i])) ::slotted(mdui-top-app-bar[slot=header]){border-top-left-radius:var(--mdui-shape-corner-none);border-top-right-radius:var(--mdui-shape-corner-none)}.overlay{position:fixed;inset:0;background-color:rgba(var(--mdui-color-scrim),.4)}.panel{--mdui-color-background:var(--mdui-color-surface-container-high);position:relative;display:flex;flex-direction:column;max-height:100%;border-radius:var(--shape-corner);outline:0;transform-origin:top;min-width:17.5rem;max-width:35rem;padding:1.5rem;background-color:rgb(var(--mdui-color-surface-container-high));box-shadow:var(--mdui-elevation-level3)}:host([fullscreen]:not([fullscreen=false i])) .panel{width:100%;max-width:100%;height:100%;max-height:100%;box-shadow:var(--mdui-elevation-level0)}.header{display:flex;flex-direction:column}.has-icon .header{align-items:center}.icon{display:flex;color:rgb(var(--mdui-color-secondary));font-size:1.5rem}.icon mdui-icon,::slotted([slot=icon]){font-size:inherit}.headline{display:flex;color:rgb(var(--mdui-color-on-surface));font-size:var(--mdui-typescale-headline-small-size);font-weight:var(--mdui-typescale-headline-small-weight);letter-spacing:var(--mdui-typescale-headline-small-tracking);line-height:var(--mdui-typescale-headline-small-line-height)}.icon+.headline{padding-top:1rem}.body{overflow:auto}.header+.body{margin-top:1rem}.description{display:flex;color:rgb(var(--mdui-color-on-surface-variant));font-size:var(--mdui-typescale-body-medium-size);font-weight:var(--mdui-typescale-body-medium-weight);letter-spacing:var(--mdui-typescale-body-medium-tracking);line-height:var(--mdui-typescale-body-medium-line-height)}:host([fullscreen]:not([fullscreen=false i])) .description{color:rgb(var(--mdui-color-on-surface))}.has-description.has-default .description{margin-bottom:1rem}.action{display:flex;justify-content:flex-end;padding-top:1.5rem}.action::slotted(:not(:first-child)){margin-left:.5rem}:host([stacked-actions]:not([stacked-actions=false i])) .action{flex-direction:column;align-items:end}:host([stacked-actions]:not([stacked-actions=false i])) .action::slotted(:not(:first-child)){margin-left:0;margin-top:.5rem}`;var st=class extends _{constructor(){super(...arguments),this.open=!1,this.fullscreen=!1,this.closeOnEsc=!1,this.closeOnOverlayClick=!1,this.stackedActions=!1,this.overlayRef=L(),this.panelRef=L(),this.bodyRef=L(),this.hasSlotController=new F(this,"header","icon","headline","description","action","[default]"),this.definedController=new et(this,{relatedElements:["mdui-top-app-bar"]})}async onOpenChange(){let t=this.hasUpdated;if(!this.open&&!t)return;await this.definedController.whenDefined(),t||await this.updateComplete;let i=Array.from(this.panelRef.value.querySelectorAll(".header, .body, .actions")),r=Yt(this,"linear"),o=Yt(this,"emphasized-decelerate"),n=Yt(this,"emphasized-accelerate"),s=()=>Promise.all([xt(this.overlayRef.value),xt(this.panelRef.value),...i.map(l=>xt(l))]);if(this.open){if(t&&!this.emit("open",{cancelable:!0}))return;this.style.display="flex";let l=this.topAppBarElements??[];if(l.length){let p=l[0];p.scrollTarget||(p.scrollTarget=this.bodyRef.value),this.bodyRef.value.style.marginTop="0"}this.originalTrigger=document.activeElement,this.modalHelper.activate(),Nr(this),await s(),requestAnimationFrame(()=>{let p=this.querySelector("[autofocus]");p?p.focus({preventScroll:!0}):this.panelRef.value.focus({preventScroll:!0})});let c=Xt(this,"medium4");await Promise.all([rt(this.overlayRef.value,[{opacity:0},{opacity:1,offset:.3},{opacity:1}],{duration:t?c:0,easing:r}),rt(this.panelRef.value,[{transform:"translateY(-1.875rem) scaleY(0)"},{transform:"translateY(0) scaleY(1)"}],{duration:t?c:0,easing:o}),rt(this.panelRef.value,[{opacity:0},{opacity:1,offset:.1},{opacity:1}],{duration:t?c:0,easing:r}),...i.map(p=>rt(p,[{opacity:0},{opacity:0,offset:.2},{opacity:1,offset:.8},{opacity:1}],{duration:t?c:0,easing:r}))]),t&&this.emit("opened")}else{if(!this.emit("close",{cancelable:!0}))return;this.modalHelper.deactivate(),await s();let c=Xt(this,"short4");await Promise.all([rt(this.overlayRef.value,[{opacity:1},{opacity:0}],{duration:c,easing:r}),rt(this.panelRef.value,[{transform:"translateY(0) scaleY(1)"},{transform:"translateY(-1.875rem) scaleY(0.6)"}],{duration:c,easing:n}),rt(this.panelRef.value,[{opacity:1},{opacity:1,offset:.75},{opacity:0}],{duration:c,easing:r}),...i.map(f=>rt(f,[{opacity:1},{opacity:0,offset:.75},{opacity:0}],{duration:c,easing:r}))]),this.style.display="none",Ti(this);let p=this.originalTrigger;typeof p?.focus=="function"&&setTimeout(()=>p.focus()),this.emit("closed")}}disconnectedCallback(){super.disconnectedCallback(),Ti(this),Qt(this)}firstUpdated(t){super.firstUpdated(t),this.modalHelper=new Ue(this),this.addEventListener("keydown",i=>{this.open&&this.closeOnEsc&&i.key==="Escape"&&(i.stopPropagation(),this.open=!1)})}render(){let t=this.hasSlotController.test("action"),i=this.hasSlotController.test("[default]"),r=!!this.icon||this.hasSlotController.test("icon"),o=!!this.headline||this.hasSlotController.test("headline"),n=!!this.description||this.hasSlotController.test("description"),s=r||o||this.hasSlotController.test("header"),l=n||i;return u`<div ${T(this.overlayRef)} part="overlay" class="overlay" @click="${this.onOverlayClick}" tabindex="-1"></div><div ${T(this.panelRef)} part="panel" class="panel ${j({"has-icon":r,"has-description":n,"has-default":i})}" tabindex="0">${q(s,()=>u`<slot name="header" part="header" class="header">${q(r,()=>this.renderIcon())} ${q(o,()=>this.renderHeadline())}</slot>`)} ${q(l,()=>u`<div ${T(this.bodyRef)} part="body" class="body">${q(n,()=>this.renderDescription())}<slot></slot></div>`)} ${q(t,()=>u`<slot name="action" part="action" class="action"></slot>`)}</div>`}onOverlayClick(){this.emit("overlay-click"),this.closeOnOverlayClick&&(this.open=!1)}renderIcon(){return u`<slot name="icon" part="icon" class="icon">${this.icon?u`<mdui-icon name="${this.icon}"></mdui-icon>`:z}</slot>`}renderHeadline(){return u`<slot name="headline" part="headline" class="headline">${this.headline}</slot>`}renderDescription(){return u`<slot name="description" part="description" class="description">${this.description}</slot>`}};st.styles=[S,so];a([d({reflect:!0})],st.prototype,"icon",void 0);a([d({reflect:!0})],st.prototype,"headline",void 0);a([d({reflect:!0})],st.prototype,"description",void 0);a([d({type:Boolean,reflect:!0,converter:g})],st.prototype,"open",void 0);a([d({type:Boolean,reflect:!0,converter:g})],st.prototype,"fullscreen",void 0);a([d({type:Boolean,reflect:!0,converter:g,attribute:"close-on-esc"})],st.prototype,"closeOnEsc",void 0);a([d({type:Boolean,reflect:!0,converter:g,attribute:"close-on-overlay-click"})],st.prototype,"closeOnOverlayClick",void 0);a([d({type:Boolean,reflect:!0,converter:g,attribute:"stacked-actions"})],st.prototype,"stackedActions",void 0);a([Ut({slot:"header",selector:"mdui-top-app-bar",flatten:!0})],st.prototype,"topAppBarElements",void 0);a([C("open")],st.prototype,"onOpenChange",null);st=a([b("mdui-dialog")],st);var ao=k`:host{position:relative;display:inline-block;flex-shrink:0;width:2.5rem;height:2.5rem;stroke:rgb(var(--mdui-color-primary))}.progress{position:relative;display:inline-block;width:100%;height:100%;text-align:left;transition:opacity var(--mdui-motion-duration-medium1) var(--mdui-motion-easing-linear)}.determinate svg{transform:rotate(-90deg);fill:transparent}.determinate .track{stroke:transparent}.determinate .circle{stroke:inherit;transition:stroke-dashoffset var(--mdui-motion-duration-long2) var(--mdui-motion-easing-standard)}.indeterminate{font-size:0;letter-spacing:0;white-space:nowrap;animation:mdui-comp-circular-progress-rotate 1568ms var(--mdui-motion-easing-linear) infinite}.indeterminate .circle,.indeterminate .layer{position:absolute;width:100%;height:100%}.indeterminate .layer{animation:mdui-comp-circular-progress-layer-rotate 5332ms var(--mdui-motion-easing-standard) infinite both}.indeterminate .circle{fill:transparent;stroke:inherit}.indeterminate .gap-patch{position:absolute;top:0;left:47.5%;width:5%;height:100%;overflow:hidden}.indeterminate .gap-patch .circle{left:-900%;width:2000%;transform:rotate(180deg)}.indeterminate .clipper{position:relative;display:inline-block;width:50%;height:100%;overflow:hidden}.indeterminate .clipper .circle{width:200%}.indeterminate .clipper.left .circle{animation:mdui-comp-circular-progress-left-spin 1333ms var(--mdui-motion-easing-standard) infinite both}.indeterminate .clipper.right .circle{left:-100%;animation:mdui-comp-circular-progress-right-spin 1333ms var(--mdui-motion-easing-standard) infinite both}@keyframes mdui-comp-circular-progress-rotate{to{transform:rotate(360deg)}}@keyframes mdui-comp-circular-progress-layer-rotate{12.5%{transform:rotate(135deg)}25%{transform:rotate(270deg)}37.5%{transform:rotate(405deg)}50%{transform:rotate(540deg)}62.5%{transform:rotate(675deg)}75%{transform:rotate(810deg)}87.5%{transform:rotate(945deg)}100%{transform:rotate(1080deg)}}@keyframes mdui-comp-circular-progress-left-spin{0%{transform:rotate(265deg)}50%{transform:rotate(130deg)}100%{transform:rotate(265deg)}}@keyframes mdui-comp-circular-progress-right-spin{0%{transform:rotate(-265deg)}50%{transform:rotate(-130deg)}100%{transform:rotate(-265deg)}}`;var $e=class extends _{constructor(){super(...arguments),this.max=1}render(){let t=!D(this.value);return u`<div class="progress ${j({determinate:t,indeterminate:!t})}">${t?this.renderDeterminate():this.renderInDeterminate()}</div>`}renderDeterminate(){let t=this.value,i=4,r=18,o=3.1415926,n=r+i/2,s=2*o*r,l=(1-t/Math.max(this.max??t,t))*s;return u`<svg viewBox="0 0 ${n*2} ${n*2}"><circle class="track" cx="${n}" cy="${n}" r="${r}" stroke-width="${i}"></circle><circle class="circle" cx="${n}" cy="${n}" r="${r}" stroke-dasharray="${2*o*r}" stroke-dashoffset="${l}" stroke-width="${i}"></circle></svg>`}renderInDeterminate(){let r=3.1415926,o=18+4/2,n=2*r*18,s=.5*n,l=c=>u`<svg class="circle" viewBox="0 0 ${o*2} ${o*2}"><circle cx="${o}" cy="${o}" r="${18}" stroke-dasharray="${n}" stroke-dashoffset="${s}" stroke-width="${c}"></circle></svg>`;return u`<div class="layer"><div class="clipper left">${l(4)}</div><div class="gap-patch">${l(4*.8)}</div><div class="clipper right">${l(4)}</div></div>`}};$e.styles=[S,ao];a([d({type:Number,reflect:!0})],$e.prototype,"max",void 0);a([d({type:Number})],$e.prototype,"value",void 0);$e=a([b("mdui-circular-progress")],$e);var si=new WeakMap,lo=e=>{class t extends e{constructor(...r){super(...r),this.scrollBehaviorDefinedController=new et(this,{needDomReady:!0}),this.lastScrollTopThreshold=0,this.lastScrollTopNoThreshold=0,this.isParentLayout=!1,this.onListeningScroll=this.onListeningScroll.bind(this)}get scrollPaddingPosition(){throw new Error("Must implement scrollPaddingPosition getter")}async onScrollTargetChange(r,o){let n=this.hasUpdated;if(await this.scrollBehaviorDefinedController.whenDefined(),n&&(this.setContainerPadding("remove",r),this.setContainerPadding("add",o)),!this.scrollBehavior)return;let s=this.getListening(r);s&&s.removeEventListener("scroll",this.onListeningScroll);let l=this.getListening(o);l&&(this.updateScrollTop(l),l.addEventListener("scroll",this.onListeningScroll))}async onScrollBehaviorChange(){await this.scrollBehaviorDefinedController.whenDefined();let r=this.getListening(this.scrollTarget);r&&(this.scrollBehavior?(this.updateScrollTop(r),r.addEventListener("scroll",this.onListeningScroll)):r.removeEventListener("scroll",this.onListeningScroll))}connectedCallback(){super.connectedCallback(),this.scrollBehaviorDefinedController.whenDefined().then(()=>{this.isParentLayout=Kt(this.parentElement,"mdui-layout"),this.setContainerPadding("add",this.scrollTarget)})}disconnectedCallback(){super.disconnectedCallback(),this.scrollBehaviorDefinedController.whenDefined().then(()=>{this.setContainerPadding("remove",this.scrollTarget)})}hasScrollBehavior(r){let o=this.scrollBehavior?.split(" ")??[];return Array.isArray(r)?!!o.filter(n=>r.includes(n)).length:o.includes(r)}runScrollThreshold(r,o){}runScrollNoThreshold(r,o){}setContainerPadding(r,o){let n=this.getContainer(o);if(!n||this.isParentLayout)return;let s=this.scrollPaddingPosition,l=s==="top"?"paddingTop":"paddingBottom";if(r==="add"||r==="update"){let c=["fixed","absolute"].includes(h(this).css("position"))?this.offsetHeight:null;if(h(n).css({[l]:c}),r==="add"&&c!==null){let p=si.get(n)??{top:[],bottom:[]};p[s].push(this),si.set(n,p)}}if(r==="remove"){let c=si.get(n);if(!c)return;let p=c[s].indexOf(this);p>-1&&(c[s].splice(p,1),si.set(n,c)),c[s].length||h(n).css({[l]:null})}}onListeningScroll(){let r=this.getListening(this.scrollTarget);window.requestAnimationFrame(()=>this.onScroll(r))}onScroll(r){let o=r.scrollY??r.scrollTop;this.lastScrollTopNoThreshold!==o&&(this.runScrollNoThreshold(o<this.lastScrollTopNoThreshold,o),this.lastScrollTopNoThreshold=o),Math.abs(o-this.lastScrollTopThreshold)>(this.scrollThreshold||0)&&(this.runScrollThreshold(o<this.lastScrollTopThreshold,o),this.lastScrollTopThreshold=o)}updateScrollTop(r){this.lastScrollTopThreshold=this.lastScrollTopNoThreshold=r.scrollY??r.scrollTop}getListening(r){return r?h(r)[0]:window}getContainer(r){return r?h(r)[0]:document.body}}return a([d({attribute:"scroll-target"})],t.prototype,"scrollTarget",void 0),a([d({reflect:!0,attribute:"scroll-behavior"})],t.prototype,"scrollBehavior",void 0),a([d({type:Number,reflect:!0,attribute:"scroll-threshold"})],t.prototype,"scrollThreshold",void 0),a([C("scrollTarget")],t.prototype,"onScrollTargetChange",null),a([C("scrollBehavior")],t.prototype,"onScrollBehaviorChange",null),t};h.fn.children=function(e){let t=[];return this.each((i,r)=>{$(r.childNodes,o=>{lt(o)&&(!e||h(o).is(e))&&t.push(o)})}),new O(Wt(t))};var vn=0,ai=()=>++vn;var Et,Ni,Jt=(e,t)=>{let i=h(e),r=ai(),o={unobserve:()=>{i.each((n,s)=>{let l=Et.get(s),c=l.coArr.findIndex(p=>p.key===r);c!==-1&&l.coArr.splice(c,1),l.coArr.length?Et.set(s,l):(Ni.unobserve(s),Et.delete(s))})}};return Et||(Et=new WeakMap,Ni=new ResizeObserver(n=>{n.forEach(s=>{let l=s.target,c=Et.get(l);c.entry=s,c.coArr.forEach(p=>{p.callback.call(o,s,o)})})})),i.each((n,s)=>{let l=Et.get(s)??{coArr:[]};l.coArr.length&&l.entry&&t.call(o,l.entry,o),l.coArr.push({callback:t,key:r}),Et.set(s,l),Ni.observe(s)}),o};var Bi=class{constructor(){this.states=[]}registerMain(t){this.$main=h(t)}unregisterMain(){this.$main=void 0}registerItem(t){let i={element:t};this.states.push(i),i.observeResize=Jt(i.element,()=>{this.updateLayout(i.element,{width:this.isNoWidth(i)?0:void 0})}),this.items=void 0,this.resort(),this.updateLayout()}unregisterItem(t){let i=this.states.findIndex(o=>o.element===t);if(i<0)return;this.states[i].observeResize?.unobserve(),this.items=void 0,this.states.splice(i,1),this.states[i]&&this.updateLayout(this.states[i].element)}getItems(){if(!this.items){let t=this.states.map(i=>i.element);this.items=t.sort((i,r)=>{let o=i.compareDocumentPosition(r);return o&Node.DOCUMENT_POSITION_FOLLOWING?-1:o&Node.DOCUMENT_POSITION_PRECEDING?1:0})}return this.items}getMain(){return this.$main?this.$main[0]:void 0}getItemsAndMain(){return[...this.getItems(),this.getMain()].filter(t=>t)}updateOrder(){this.resort(),this.updateLayout()}updateLayout(t,i){let r=t?{element:t,width:i?.width,height:i?.height}:void 0,o=r?this.states.findIndex(s=>s.element===r.element):0;if(o<0)return;Object.assign(this.states[o],r),this.states.forEach((s,l)=>{if(l<o)return;let c=s.element.layoutPlacement,p=l>0?this.states[l-1]:void 0,f=p?.top??0,m=p?.right??0,w=p?.bottom??0,G=p?.left??0;switch(Object.assign(s,{top:f,right:m,bottom:w,left:G}),c){case"top":case"bottom":s[c]+=s.height??s.element.offsetHeight;break;case"right":case"left":s[c]+=(this.isNoWidth(s)?0:s.width)??s.element.offsetWidth;break}s.height=s.width=void 0,h(s.element).css({position:"absolute",top:c==="bottom"?null:f,right:c==="left"?null:m,bottom:c==="top"?null:w,left:c==="right"?null:G})});let n=this.states[this.states.length-1];this.$main&&this.$main.css({paddingTop:n.top,paddingRight:n.right,paddingBottom:n.bottom,paddingLeft:n.left})}resort(){let t=this.getItems();this.states.sort((i,r)=>{let o=i.element.order??0,n=r.element.order??0;return o>n?1:o<n?-1:t.indexOf(i.element)>t.indexOf(r.element)?1:t.indexOf(i.element)<t.indexOf(r.element)?-1:0})}isNoWidth(t){return Kt(t.element,"mdui-navigation-drawer")&&t.element.isModal}},zi=new WeakMap,co=e=>(zi.has(e)||zi.set(e,new Bi),zi.get(e));var _t=class extends _{constructor(){super(...arguments),this.isParentLayout=!1}get layoutPlacement(){throw new Error("Must implement placement getter!")}onOrderChange(){this.layoutManager?.updateOrder()}connectedCallback(){super.connectedCallback();let t=this.parentElement;this.isParentLayout=Kt(t,"mdui-layout"),this.isParentLayout&&(this.layoutManager=co(t),this.layoutManager.registerItem(this))}disconnectedCallback(){super.disconnectedCallback(),this.layoutManager&&this.layoutManager.unregisterItem(this)}};a([d({type:Number,reflect:!0})],_t.prototype,"order",void 0);a([C("order",!0)],_t.prototype,"onOrderChange",null);var ho=k`:host{--shape-corner:var(--mdui-shape-corner-none);--z-index:2000;position:fixed;top:0;right:0;left:0;display:flex;flex:0 0 auto;align-items:flex-start;justify-content:flex-start;border-bottom-left-radius:var(--shape-corner);border-bottom-right-radius:var(--shape-corner);z-index:var(--z-index);transition:transform var(--mdui-motion-duration-long2) var(--mdui-motion-easing-standard),height var(--mdui-motion-duration-long2) var(--mdui-motion-easing-standard),box-shadow var(--mdui-motion-duration-short4) var(--mdui-motion-easing-linear),background-color var(--mdui-motion-duration-short4) var(--mdui-motion-easing-linear);padding:.75rem .5rem;height:4rem;background-color:rgb(var(--mdui-color-surface))}:host([scroll-target]:not([scroll-target=''])){position:absolute}:host([scroll-behavior~=shrink]){transition-duration:var(--mdui-motion-duration-short4)}:host([scrolling]){background-color:rgb(var(--mdui-color-surface-container));box-shadow:var(--mdui-elevation-level2)}::slotted(mdui-button-icon){color:rgb(var(--mdui-color-on-surface-variant));font-size:1.5rem}::slotted(mdui-button-icon:first-child){color:rgb(var(--mdui-color-on-surface))}::slotted(mdui-avatar){width:1.875rem;height:1.875rem;margin-top:.3125rem;margin-bottom:.3125rem}::slotted(*){flex-shrink:0}::slotted(:not(:last-child)){margin-right:.5rem}:host([variant=medium]){height:7rem}:host([variant=large]){height:9.5rem}:host([hide]:not([hide=false i])){transition-duration:var(--mdui-motion-duration-short4);transform:translateY(-4.625rem)}:host([hide][variant=medium]:not([hide=false i])){transform:translateY(-7.625rem)}:host([hide][variant=large]:not([hide=false i])){transform:translateY(-10.125rem)}:host([shrink][variant=large]:not([shrink=false i])),:host([shrink][variant=medium]:not([shrink=false i])){transition-duration:var(--mdui-motion-duration-short4);height:4rem}`;var ht=class extends lo(_t){constructor(){super(...arguments),this.variant="small",this.hide=!1,this.shrink=!1,this.scrolling=!1,this.definedController=new et(this,{relatedElements:["mdui-top-app-bar-title"]})}get scrollPaddingPosition(){return"top"}get layoutPlacement(){return"top"}async onVariantChange(){this.hasUpdated?this.addEventListener("transitionend",async()=>{await this.scrollBehaviorDefinedController.whenDefined(),this.setContainerPadding("update",this.scrollTarget)},{once:!0}):await this.updateComplete,await this.definedController.whenDefined(),this.titleElements.forEach(t=>{t.variant=this.variant})}async onShrinkChange(){this.hasUpdated||await this.updateComplete,await this.definedController.whenDefined(),this.titleElements.forEach(t=>{t.shrink=this.shrink})}firstUpdated(t){super.firstUpdated(t),this.addEventListener("transitionend",i=>{i.target===this&&this.emit(this.hide?"hidden":"shown")})}render(){return u`<slot></slot>`}runScrollNoThreshold(t,i){this.hasScrollBehavior("shrink")&&t&&i<8&&(this.shrink=!1)}runScrollThreshold(t,i){this.hasScrollBehavior("elevate")&&(this.scrolling=!!i),this.hasScrollBehavior("shrink")&&(t||(this.shrink=!0)),this.hasScrollBehavior("hide")&&(!t&&!this.hide&&this.emit("hide",{cancelable:!0})&&(this.hide=!0),t&&this.hide&&this.emit("show",{cancelable:!0})&&(this.hide=!1))}};ht.styles=[S,ho];a([d({reflect:!0})],ht.prototype,"variant",void 0);a([d({type:Boolean,reflect:!0,converter:g})],ht.prototype,"hide",void 0);a([d({type:Boolean,reflect:!0,converter:g})],ht.prototype,"shrink",void 0);a([d({reflect:!0,attribute:"scroll-behavior"})],ht.prototype,"scrollBehavior",void 0);a([d({type:Boolean,reflect:!0,converter:g})],ht.prototype,"scrolling",void 0);a([Ut({selector:"mdui-top-app-bar-title",flatten:!0})],ht.prototype,"titleElements",void 0);a([C("variant")],ht.prototype,"onVariantChange",null);a([C("shrink")],ht.prototype,"onShrinkChange",null);ht=a([b("mdui-top-app-bar")],ht);var uo=e=>{let t=e.assignedNodes({flatten:!0}),i="";return[...t].forEach(r=>{r.nodeType===Node.ELEMENT_NODE&&(i+=r.outerHTML),r.nodeType===Node.TEXT_NODE&&(i+=r.textContent)}),i};var po=k`:host{display:block;width:100%;flex-shrink:initial!important;overflow:hidden;color:rgb(var(--mdui-color-on-surface));font-size:var(--mdui-typescale-title-large-size);font-weight:var(--mdui-typescale-title-large-weight);letter-spacing:var(--mdui-typescale-title-large-tracking);line-height:var(--mdui-typescale-title-large-line-height);line-height:2.5rem}.label{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;opacity:1;transition:opacity var(--mdui-motion-duration-short2) var(--mdui-motion-easing-linear)}.label.variant-center-aligned{text-align:center}.label.variant-large:not(.shrink),.label.variant-medium:not(.shrink){opacity:0}.label.variant-large.shrink,.label.variant-medium.shrink{transition-delay:var(--mdui-motion-duration-short2)}.label-large{display:none;position:absolute;width:100%;left:0;margin-right:0;padding:0 1rem;transition:opacity var(--mdui-motion-duration-short2) var(--mdui-motion-easing-linear)}.label-large.variant-large,.label-large.variant-medium{display:block}.label-large.variant-medium{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;bottom:.75rem;font-size:var(--mdui-typescale-headline-small-size);font-weight:var(--mdui-typescale-headline-small-weight);letter-spacing:var(--mdui-typescale-headline-small-tracking);line-height:var(--mdui-typescale-headline-small-line-height)}.label-large.variant-large{display:-webkit-box;overflow:hidden;white-space:normal;-webkit-box-orient:vertical;-webkit-line-clamp:2;bottom:1.25rem;font-size:var(--mdui-typescale-headline-medium-size);font-weight:var(--mdui-typescale-headline-medium-weight);letter-spacing:var(--mdui-typescale-headline-medium-tracking);line-height:var(--mdui-typescale-headline-medium-line-height)}.label-large.variant-large:not(.shrink),.label-large.variant-medium:not(.shrink){opacity:1;transition-delay:var(--mdui-motion-duration-short2)}.label-large.variant-large.shrink,.label-large.variant-medium.shrink{opacity:0;z-index:-1}`;var ke=class extends _{constructor(){super(...arguments),this.variant="small",this.shrink=!1,this.hasSlotController=new F(this,"label-large"),this.labelLargeRef=L(),this.defaultSlotRef=L()}render(){let t=this.hasSlotController.test("label-large"),i=j({shrink:this.shrink,"variant-center-aligned":this.variant==="center-aligned","variant-small":this.variant==="small","variant-medium":this.variant==="medium","variant-large":this.variant==="large"});return u`<slot part="label" class="label ${i}" ${T(this.defaultSlotRef)} @slotchange="${()=>this.onSlotChange(t)}"></slot>${t?u`<slot name="label-large" part="label-large" class="label-large ${i}"></slot>`:u`<div ${T(this.labelLargeRef)} part="label-large" class="label-large ${i}"></div>`}`}onSlotChange(t){t||(this.labelLargeRef.value.innerHTML=uo(this.defaultSlotRef.value))}};ke.styles=[S,po];a([I()],ke.prototype,"variant",void 0);a([I()],ke.prototype,"shrink",void 0);ke=a([b("mdui-top-app-bar-title")],ke);var y=e=>e??E;function Zt(e){if(typeof e=="string"||typeof e=="number")return""+e;let t="";if(Array.isArray(e))for(let i=0,r;i<e.length;i++)(r=Zt(e[i]))!==""&&(t+=(t&&" ")+r);else for(let i in e)e[i]&&(t+=(t&&" ")+i);return t}var Nt=new WeakMap,mo=e=>{let t=[...e.elements],i=Nt.get(e)||[],r=(o,n)=>o.compareDocumentPosition(n)&Node.DOCUMENT_POSITION_FOLLOWING?-1:1;return[...t,...i].sort(r)};var Ce=new WeakMap,ct=new WeakMap,pt=class{constructor(t,i){(this.host=t).addController(this),this.definedController=new et(t,{needDomReady:!0}),this.options={form:r=>{let o=h(r).attr("form");return o?r.getRootNode().getElementById(o):r.closest("form")},name:r=>r.name,value:r=>r.value,defaultValue:r=>r.defaultValue,setValue:(r,o)=>r.value=o,disabled:r=>r.disabled,reportValidity:r=>R(r.reportValidity)?r.reportValidity():!0,...i},this.onFormData=this.onFormData.bind(this),this.onFormSubmit=this.onFormSubmit.bind(this),this.onFormReset=this.onFormReset.bind(this),this.reportFormValidity=this.reportFormValidity.bind(this)}hostConnected(){this.definedController.whenDefined().then(()=>{this.form=this.options.form(this.host),this.form&&this.attachForm(this.form)})}hostDisconnected(){this.detachForm()}hostUpdated(){this.definedController.whenDefined().then(()=>{let t=this.options.form(this.host);t||this.detachForm(),t&&this.form!==t&&(this.detachForm(),this.attachForm(t))})}getForm(){return this.form??null}reset(t){this.doAction("reset",t)}submit(t){this.doAction("submit",t)}attachForm(t){if(!t){this.form=void 0;return}this.form=t,Nt.has(this.form)?Nt.get(this.form).add(this.host):Nt.set(this.form,new Set([this.host])),this.form.addEventListener("formdata",this.onFormData),this.form.addEventListener("submit",this.onFormSubmit),this.form.addEventListener("reset",this.onFormReset),Ce.has(this.form)||(Ce.set(this.form,this.form.reportValidity),this.form.reportValidity=()=>this.reportFormValidity())}detachForm(){this.form&&(Nt.get(this.form).delete(this.host),this.form.removeEventListener("formdata",this.onFormData),this.form.removeEventListener("submit",this.onFormSubmit),this.form.removeEventListener("reset",this.onFormReset),Ce.has(this.form)&&!Nt.get(this.form).size&&(this.form.reportValidity=Ce.get(this.form),Ce.delete(this.form)))}doAction(t,i){if(!this.form)return;let r=h(`<button type="${t}">`).css({position:"absolute",width:0,height:0,clipPath:"inset(50%)",overflow:"hidden",whiteSpace:"nowrap"}),o=r[0];i&&(o.name=i.name,o.value=i.value,["formaction","formenctype","formmethod","formnovalidate","formtarget"].forEach(n=>{r.attr(n,h(i).attr(n))})),this.form.append(o),o.click(),o.remove()}onFormData(t){let i=this.options.disabled(this.host),r=this.options.name(this.host),o=this.options.value(this.host),n=["mdui-button","mdui-button-icon","mdui-chip","mdui-fab","mdui-segmented-button"].includes(this.host.tagName.toLowerCase());!i&&!n&&P(r)&&r&&!D(o)&&(Array.isArray(o)?o.forEach(s=>{t.formData.append(r,s.toString())}):t.formData.append(r,o.toString()))}onFormSubmit(t){let i=this.options.disabled(this.host),r=this.options.reportValidity;this.form&&!this.form.noValidate&&!i&&!r(this.host)&&(t.preventDefault(),t.stopImmediatePropagation())}onFormReset(){this.form&&(this.options.setValue(this.host,this.options.defaultValue(this.host)),this.host.invalid=!1,ct.has(this.form)?ct.get(this.form).add(this.host):ct.set(this.form,new Set([this.host])))}reportFormValidity(){if(this.form&&!this.form.noValidate){let t=mo(this.form);for(let i of t)if(R(i.reportValidity)&&!i.reportValidity())return!1}return!0}};var te=e=>{class t extends e{renderAnchor({id:r,className:o,part:n,content:s=u`<slot></slot>`,refDirective:l,tabIndex:c}){return u`<a ${l} id="${y(r)}" class="_a ${o||""}" part="${y(n)}" href="${y(this.href)}" download="${y(this.download)}" target="${y(this.target)}" rel="${y(this.rel)}" tabindex="${y(c)}">${s}</a>`}}return a([d({reflect:!0})],t.prototype,"href",void 0),a([d({reflect:!0})],t.prototype,"download",void 0),a([d({reflect:!0})],t.prototype,"target",void 0),a([d({reflect:!0})],t.prototype,"rel",void 0),t};h.fn.removeAttr=function(e){let t=e.split(" ").filter(i=>i);return this.each(function(){$(t,i=>{_i(this,i)})})};var Vi=!0,fo=N();fo.addEventListener("pointerdown",()=>{Vi=!0});fo.addEventListener("keydown",()=>{Vi=!1});var dt=e=>{class t extends e{constructor(){super(...arguments),this.autofocus=!1,this.focused=!1,this.focusVisible=!1,this.focusableDefinedController=new et(this,{relatedElements:[""]}),this._manipulatingTabindex=!1,this._tabIndex=0}get tabIndex(){let r=h(this);if(this.focusElement===this)return Number(r.attr("tabindex")||-1);let o=Number(r.attr("tabindex")||0);return this.focusDisabled||o<0?-1:this.focusElement?this.focusElement.tabIndex:o}set tabIndex(r){if(this._manipulatingTabindex){this._manipulatingTabindex=!1;return}let o=h(this);if(this.focusElement===this){r!==null&&(this._tabIndex=r),o.attr("tabindex",this.focusDisabled?null:r);return}let n=()=>{this.tabIndex===-1&&(this.tabIndex=0,this.focus({preventScroll:!0}))};if(r===-1?this.addEventListener("pointerdown",n):(this._manipulatingTabindex=!0,this.removeEventListener("pointerdown",n)),r===-1||this.focusDisabled){o.attr("tabindex",-1),r!==-1&&this.manageFocusElementTabindex(r);return}this.hasAttribute("tabindex")||(this._manipulatingTabindex=!1),this.manageFocusElementTabindex(r)}get focusDisabled(){throw new Error("Must implement focusDisabled getter!")}get focusElement(){throw new Error("Must implement focusElement getter!")}connectedCallback(){super.connectedCallback(),this.updateComplete.then(()=>{requestAnimationFrame(()=>{this.manageAutoFocus()})})}click(){this.focusDisabled||(this.focusElement!==this?this.focusElement.click():HTMLElement.prototype.click.apply(this))}focus(r){this.focusDisabled||!this.focusElement||(this.focusElement!==this?this.focusElement.focus(r):HTMLElement.prototype.focus.apply(this,[r]))}blur(){this.focusElement!==this?this.focusElement.blur():HTMLElement.prototype.blur.apply(this)}firstUpdated(r){super.firstUpdated(r),this.focusElement.addEventListener("focus",()=>{this.focused=!0,this.focusVisible=!Vi}),this.focusElement.addEventListener("blur",()=>{this.focused=!1,this.focusVisible=!1})}update(r){if(this._lastFocusDisabled===void 0||this._lastFocusDisabled!==this.focusDisabled){this._lastFocusDisabled=this.focusDisabled;let o=h(this);this.focusDisabled?o.removeAttr("tabindex"):this.focusElement===this?(this._manipulatingTabindex=!0,o.attr("tabindex",this._tabIndex)):this.tabIndex>-1&&o.removeAttr("tabindex")}super.update(r)}updated(r){super.updated(r),this.focused&&this.focusDisabled&&this.blur()}async manageFocusElementTabindex(r){this.focusElement||await this.updateComplete,r===null?this.focusElement.removeAttribute("tabindex"):this.focusElement.tabIndex=r}manageAutoFocus(){this.autofocus&&(this.dispatchEvent(new KeyboardEvent("keydown",{code:"Tab"})),this.focusElement.focus())}}return a([d({type:Boolean,reflect:!0,converter:g})],t.prototype,"autofocus",void 0),a([d({type:Boolean,reflect:!0,converter:g})],t.prototype,"focused",void 0),a([d({type:Boolean,reflect:!0,converter:g,attribute:"focus-visible"})],t.prototype,"focusVisible",void 0),a([d({type:Number,attribute:"tabindex"})],t.prototype,"tabIndex",null),t};h.fn.slice=function(...e){return new O([].slice.apply(this,e))};h.fn.eq=function(e){let t=e===-1?this.slice(e):this.slice(e,+e+1);return new O(t)};var go=(e,t,i,r,o)=>{let n=[],s;return e.each((l,c)=>{for(s=c[i];s&&lt(s);){if(t===2){if(r&&h(s).is(r))break;(!o||h(s).is(o))&&n.push(s)}else if(t===0){(!r||h(s).is(r))&&n.push(s);break}else(!r||h(s).is(r))&&n.push(s);s=s[i]}}),new O(Wt(n))};$(["","s","sUntil"],(e,t)=>{h.fn[`parent${e}`]=function(i,r){let o=t?h(this.get().reverse()):this;return go(o,t,"parentNode",i,r)}});h.fn.index=function(e){return arguments.length?P(e)?h(e).get().indexOf(this[0]):this.get().indexOf(h(e)[0]):this.eq(0).parent().children().get().indexOf(this[0])};var vo=new WeakMap,li=e=>vo.get(e)??{},bo=(e,t)=>{let i=li(e),r=me(t);return r in i?i[r]:void 0},ji=(e,t)=>{let i=li(e);M(t,(r,o)=>{i[me(r)]=o}),vo.set(e,i)},yo=(e,t,i)=>{ji(e,{[t]:i})};var bn=/^(?:{[\w\W]*\}|\[[\w\W]*\])$/,yn=e=>e==="true"?!0:e==="false"?!1:e==="null"?null:e===+e+""?+e:bn.test(e)?JSON.parse(e):e,Fi=(e,t,i)=>{if(D(i)&&e.nodeType===1&&(i=e.dataset[t],P(i)))try{i=yn(i)}catch{}return i};h.fn.data=function(e,t){if(D(e)){if(!this.length)return;let i=this[0],r=li(i);return i.nodeType!==1||M(i.dataset,o=>{r[o]=Fi(i,o,r[o])}),r}if(it(e))return this.each(function(){ji(this,e)});if(arguments.length===2&&D(t))return this;if(!D(t))return this.each(function(){yo(this,e,t)});if(this.length)return Fi(this[0],me(e),bo(this[0],e))};h.fn.filter=function(e){if(R(e))return this.map((i,r)=>e.call(r,i,r)?r:void 0);if(P(e))return this.map((i,r)=>h(r).is(e)?r:void 0);let t=h(e);return this.map((i,r)=>t.get().includes(r)?r:void 0)};h.fn.offsetParent=function(){let e=N();return this.map(function(){let t=this.offsetParent;for(;t&&h(t).css("position")==="static";)t=t.offsetParent;return t||e.documentElement})};var ci=(e,t)=>parseFloat(e.css(t));h.fn.position=function(){if(!this.length)return;let e=this.eq(0),t,i={left:0,top:0};if(e.css("position")==="fixed")t=e[0].getBoundingClientRect();else{t=e.offset();let r=e.offsetParent();i=r.offset(),i.top+=ci(r,"border-top-width"),i.left+=ci(r,"border-left-width")}return{top:t.top-i.top-ci(e,"margin-top"),left:t.left-i.left-ci(e,"margin-left")}};var wo=e=>{if(!e.getClientRects().length)return{top:0,left:0};let{top:t,left:i}=e.getBoundingClientRect(),{pageYOffset:r,pageXOffset:o}=e.ownerDocument.defaultView;return{top:t+r,left:i+o}},wn=(e,t,i)=>{let r=h(e),o=r.css("position");o==="static"&&r.css("position","relative");let n=wo(e),s=r.css("top"),l=r.css("left"),c,p;if((o==="absolute"||o==="fixed")&&(s+l).includes("auto")){let w=r.position();c=w.top,p=w.left}else c=parseFloat(s),p=parseFloat(l);let m=R(t)?t.call(e,i,oi({},n)):t;r.css({top:m.top!=null?m.top-n.top+c:void 0,left:m.left!=null?m.left-n.left+p:void 0})};h.fn.offset=function(e){return arguments.length?this.each(function(t){wn(this,e,t)}):this.length?wo(this[0]):void 0};h.fn.off=function(e,t,i){return it(e)?(M(e,(r,o)=>{this.off(r,t,o)}),this):((t===!1||R(t))&&(i=t,t=void 0),i===!1&&(i=He),this.each(function(){Qr(this,e,i,t)}))};h.fn.on=function(e,t,i,r,o){if(it(e))return P(t)||(i=i||t,t=void 0),M(e,(n,s)=>{this.on(n,t,i,s,o)}),this;if(i==null&&r==null?(r=t,i=t=void 0):r==null&&(P(t)?(r=i,i=void 0):(r=i,i=t,t=void 0)),r===!1)r=He;else if(!r)return this;if(o){let n=this,s=r;r=function(l,...c){return n.off(l.type,t,r),s.call(this,l,...c)}}return this.each(function(){Xr(this,e,r,i,t)})};var xo=k`:host{position:absolute;top:0;left:0;display:block;width:100%;height:100%;overflow:hidden;pointer-events:none}.surface{position:absolute;top:0;left:0;width:100%;height:100%;transition-duration:280ms;transition-property:background-color;pointer-events:none;transition-timing-function:var(--mdui-motion-easing-standard)}.hover{background-color:rgba(var(--mdui-comp-ripple-state-layer-color,var(--mdui-color-on-surface)),var(--mdui-state-layer-hover))}:host-context([focus-visible]) .focused{background-color:rgba(var(--mdui-comp-ripple-state-layer-color,var(--mdui-color-on-surface)),var(--mdui-state-layer-focus))}.dragged{background-color:rgba(var(--mdui-comp-ripple-state-layer-color,var(--mdui-color-on-surface)),var(--mdui-state-layer-dragged))}.wave{position:absolute;z-index:1;background-color:rgb(var(--mdui-comp-ripple-state-layer-color,var(--mdui-color-on-surface)));border-radius:50%;transform:translate3d(0,0,0) scale(.4);opacity:0;animation:225ms ease 0s 1 normal forwards running mdui-comp-ripple-radius-in,75ms ease 0s 1 normal forwards running mdui-comp-ripple-opacity-in;pointer-events:none}.out{transform:translate3d(var(--mdui-comp-ripple-transition-x,0),var(--mdui-comp-ripple-transition-y,0),0) scale(1);animation:150ms ease 0s 1 normal none running mdui-comp-ripple-opacity-out}@keyframes mdui-comp-ripple-radius-in{from{transform:translate3d(0,0,0) scale(.4);animation-timing-function:var(--mdui-motion-easing-standard)}to{transform:translate3d(var(--mdui-comp-ripple-transition-x,0),var(--mdui-comp-ripple-transition-y,0),0) scale(1)}}@keyframes mdui-comp-ripple-opacity-in{from{opacity:0;animation-timing-function:linear}to{opacity:var(--mdui-state-layer-pressed)}}@keyframes mdui-comp-ripple-opacity-out{from{animation-timing-function:linear;opacity:var(--mdui-state-layer-pressed)}to{opacity:0}}`;var zt=class extends _{constructor(){super(...arguments),this.noRipple=!1,this.hover=!1,this.focused=!1,this.dragged=!1,this.surfaceRef=L()}startPress(t){if(this.noRipple)return;let i=h(this.surfaceRef.value),r=i.innerHeight(),o=i.innerWidth(),n,s;if(!t)n=o/2,s=r/2;else{let m=typeof TouchEvent<"u"&&t instanceof TouchEvent&&t.touches.length?t.touches[0]:t,w=i.offset();if(m.pageX<w.left||m.pageX>w.left+o||m.pageY<w.top||m.pageY>w.top+r)return;n=m.pageX-w.left,s=m.pageY-w.top}let l=Math.max(Math.pow(Math.pow(r,2)+Math.pow(o,2),.5),48),c=`${-n+o/2}px`,p=`${-s+r/2}px`,f=`translate3d(${c}, ${p}, 0) scale(1)`;h('<div class="wave"></div>').css({width:l,height:l,marginTop:-l/2,marginLeft:-l/2,left:n,top:s}).each((m,w)=>{w.style.setProperty("--mdui-comp-ripple-transition-x",c),w.style.setProperty("--mdui-comp-ripple-transition-y",p)}).prependTo(this.surfaceRef.value).each((m,w)=>w.clientLeft).css("transform",f).on("animationend",function(m){m.animationName==="mdui-comp-ripple-radius-in"&&h(this).data("filled",!0)})}endPress(){let t=h(this.surfaceRef.value).children().filter((r,o)=>!h(o).data("removing")).data("removing",!0),i=r=>{r.addClass("out").each((o,n)=>n.clientLeft).on("animationend",function(){h(this).remove()})};t.filter((r,o)=>!h(o).data("filled")).on("animationend",function(r){r.animationName==="mdui-comp-ripple-radius-in"&&i(h(this))}),i(t.filter((r,o)=>!!h(o).data("filled")))}startHover(){this.hover=!0}endHover(){this.hover=!1}startFocus(){this.focused=!0}endFocus(){this.focused=!1}startDrag(){this.dragged=!0}endDrag(){this.dragged=!1}render(){return u`<div ${T(this.surfaceRef)} class="surface ${j({hover:this.hover,focused:this.focused,dragged:this.dragged})}"></div>`}};zt.styles=[S,xo];a([d({type:Boolean,reflect:!0,converter:g,attribute:"no-ripple"})],zt.prototype,"noRipple",void 0);a([I()],zt.prototype,"hover",void 0);a([I()],zt.prototype,"focused",void 0);a([I()],zt.prototype,"dragged",void 0);zt=a([b("mdui-ripple")],zt);var mt=e=>{class t extends e{constructor(){super(...arguments),this.noRipple=!1,this.rippleIndex=void 0,this.getRippleIndex=()=>this.rippleIndex}get rippleElement(){throw new Error("Must implement rippleElement getter!")}get rippleDisabled(){throw new Error("Must implement rippleDisabled getter!")}get rippleTarget(){return this}firstUpdated(r){super.firstUpdated(r);let o=h(this.rippleTarget),n=l=>{wt(this.rippleTarget)&&(this.rippleIndex=o.index(l.target))};(wt(this.rippleTarget)?this.rippleTarget:[this.rippleTarget]).forEach(l=>{l.addEventListener("pointerdown",c=>{n(c),this.startPress(c)}),l.addEventListener("pointerenter",c=>{n(c),this.startHover(c)}),l.addEventListener("pointerleave",c=>{n(c),this.endHover(c)}),l.addEventListener("focus",c=>{n(c),this.startFocus()}),l.addEventListener("blur",c=>{n(c),this.endFocus()})})}startHover(r){r.pointerType!=="mouse"||this.isRippleDisabled()||(this.getRippleTarget().setAttribute("hover",""),this.getRippleElement().startHover())}endHover(r){r.pointerType!=="mouse"||this.isRippleDisabled()||(this.getRippleTarget().removeAttribute("hover"),this.getRippleElement().endHover())}isRippleDisabled(){let r=this.rippleDisabled;if(!Array.isArray(r))return r;let o=this.getRippleIndex();return o!==void 0?r[o]:r.length?r[0]:!1}getRippleElement(){let r=this.rippleElement;if(!wt(r))return r;let o=this.getRippleIndex();return o!==void 0?r[o]:r[0]}getRippleTarget(){let r=this.rippleTarget;if(!wt(r))return r;let o=this.getRippleIndex();return o!==void 0?r[o]:r[0]}startFocus(){this.isRippleDisabled()||this.getRippleElement().startFocus()}endFocus(){this.isRippleDisabled()||this.getRippleElement().endFocus()}startPress(r){if(this.isRippleDisabled()||r.button)return;let o=this.getRippleTarget();if(o.setAttribute("pressed",""),["touch","pen"].includes(r.pointerType)){let n=!1,s=setTimeout(()=>{s=0,this.getRippleElement().startPress(r)},70),l=()=>{s&&(clearTimeout(s),s=0,this.getRippleElement().startPress(r)),n||(n=!0,this.endPress()),o.removeEventListener("pointerup",l),o.removeEventListener("pointercancel",l)},c=()=>{s&&(clearTimeout(s),s=0),o.removeEventListener("touchmove",c)};o.addEventListener("touchmove",c),o.addEventListener("pointerup",l),o.addEventListener("pointercancel",l)}if(r.pointerType==="mouse"&&r.button===0){let n=()=>{this.endPress(),o.removeEventListener("pointerup",n),o.removeEventListener("pointercancel",n),o.removeEventListener("pointerleave",n)};this.getRippleElement().startPress(r),o.addEventListener("pointerup",n),o.addEventListener("pointercancel",n),o.addEventListener("pointerleave",n)}}endPress(){this.isRippleDisabled()||(this.getRippleTarget().removeAttribute("pressed"),this.getRippleElement().endPress())}startDrag(){this.isRippleDisabled()||this.getRippleElement().startDrag()}endDrag(){this.isRippleDisabled()||this.getRippleElement().endDrag()}}return a([d({type:Boolean,reflect:!0,converter:g,attribute:"no-ripple"})],t.prototype,"noRipple",void 0),t};var $o=k`.button{position:relative;display:inline-flex;align-items:center;justify-content:center;height:100%;padding:0;overflow:hidden;color:inherit;font-size:inherit;font-family:inherit;font-weight:inherit;letter-spacing:inherit;white-space:nowrap;text-align:center;text-decoration:none;vertical-align:middle;background:0 0;border:none;outline:0;cursor:inherit;-webkit-user-select:none;user-select:none;touch-action:manipulation;zoom:1;-webkit-user-drag:none}`;var V=class extends te(mt(dt(_))){constructor(){super(...arguments),this.disabled=!1,this.loading=!1,this.name="",this.value="",this.type="button",this.formNoValidate=!1,this.formController=new pt(this)}get validity(){if(this.isButton())return this.focusElement.validity}get validationMessage(){if(this.isButton())return this.focusElement.validationMessage}get rippleDisabled(){return this.disabled||this.loading}get focusElement(){return this.isButton()?this.renderRoot?.querySelector("._button"):this.focusDisabled?this:this.renderRoot?.querySelector("._a")}get focusDisabled(){return this.disabled||this.loading}checkValidity(){if(this.isButton()){let t=this.focusElement.checkValidity();return t||this.emit("invalid",{bubbles:!1,cancelable:!0,composed:!1}),t}return!0}reportValidity(){if(this.isButton()){let t=!this.focusElement.reportValidity();return t&&this.emit("invalid",{bubbles:!1,cancelable:!0,composed:!1}),!t}return!0}setCustomValidity(t){this.isButton()&&this.focusElement.setCustomValidity(t)}firstUpdated(t){super.firstUpdated(t),this.addEventListener("click",()=>{this.type==="submit"&&this.formController.submit(this),this.type==="reset"&&this.formController.reset(this)})}renderLoading(){return this.loading?u`<mdui-circular-progress part="loading"></mdui-circular-progress>`:z}renderButton({id:t,className:i,part:r,content:o=u`<slot></slot>`}){return u`<button id="${y(t)}" class="${Zt(["_button",i])}" part="${y(r)}" ?disabled="${this.rippleDisabled||this.focusDisabled}">${o}</button>`}isButton(){return!this.href}};V.styles=[S,$o];a([d({type:Boolean,reflect:!0,converter:g})],V.prototype,"disabled",void 0);a([d({type:Boolean,reflect:!0,converter:g})],V.prototype,"loading",void 0);a([d({reflect:!0})],V.prototype,"name",void 0);a([d({reflect:!0})],V.prototype,"value",void 0);a([d({reflect:!0})],V.prototype,"type",void 0);a([d({reflect:!0})],V.prototype,"form",void 0);a([d({reflect:!0,attribute:"formaction"})],V.prototype,"formAction",void 0);a([d({reflect:!0,attribute:"formenctype"})],V.prototype,"formEnctype",void 0);a([d({reflect:!0,attribute:"formmethod"})],V.prototype,"formMethod",void 0);a([d({type:Boolean,reflect:!0,converter:g,attribute:"formnovalidate"})],V.prototype,"formNoValidate",void 0);a([d({reflect:!0,attribute:"formtarget"})],V.prototype,"formTarget",void 0);var ko=k`:host{--shape-corner:var(--mdui-shape-corner-full);position:relative;display:inline-block;flex-shrink:0;overflow:hidden;text-align:center;border-radius:var(--shape-corner);cursor:pointer;-webkit-tap-highlight-color:transparent;font-size:1.5rem;width:2.5rem;height:2.5rem}:host([variant=standard]){color:rgb(var(--mdui-color-on-surface-variant));--mdui-comp-ripple-state-layer-color:var(--mdui-color-on-surface-variant)}:host([variant=filled]){color:rgb(var(--mdui-color-primary));background-color:rgb(var(--mdui-color-surface-container-highest));--mdui-comp-ripple-state-layer-color:var(--mdui-color-primary)}:host([variant=tonal]){color:rgb(var(--mdui-color-on-surface-variant));background-color:rgb(var(--mdui-color-surface-container-highest));--mdui-comp-ripple-state-layer-color:var(--mdui-color-on-surface-variant)}:host([variant=outlined]){border:.0625rem solid rgb(var(--mdui-color-outline));color:rgb(var(--mdui-color-on-surface-variant));--mdui-comp-ripple-state-layer-color:var(--mdui-color-on-surface-variant)}:host([variant=outlined][pressed]){color:rgb(var(--mdui-color-on-surface));--mdui-comp-ripple-state-layer-color:var(--mdui-color-on-surface)}:host([variant=standard][selected]:not([selected=false i])){color:rgb(var(--mdui-color-primary));--mdui-comp-ripple-state-layer-color:var(--mdui-color-primary)}:host([variant=filled]:not([selectable])),:host([variant=filled][selectable=false i]),:host([variant=filled][selected]:not([selected=false i])){color:rgb(var(--mdui-color-on-primary));background-color:rgb(var(--mdui-color-primary));--mdui-comp-ripple-state-layer-color:var(--mdui-color-on-primary)}:host([variant=tonal]:not([selectable])),:host([variant=tonal][selectable=false i]),:host([variant=tonal][selected]:not([selected=false i])){color:rgb(var(--mdui-color-on-secondary-container));background-color:rgb(var(--mdui-color-secondary-container));--mdui-comp-ripple-state-layer-color:var(
      --mdui-color-on-secondary-container
    )}:host([variant=outlined][selected]:not([selected=false i])){border:none;color:rgb(var(--mdui-color-inverse-on-surface));background-color:rgb(var(--mdui-color-inverse-surface));--mdui-comp-ripple-state-layer-color:var(--mdui-color-inverse-on-surface)}:host([variant=filled][disabled]:not([disabled=false i])),:host([variant=outlined][disabled]:not([disabled=false i])),:host([variant=tonal][disabled]:not([disabled=false i])){background-color:rgba(var(--mdui-color-on-surface),.12);border-color:rgba(var(--mdui-color-on-surface),.12)}:host([disabled]:not([disabled=false i])),:host([loading]:not([loading=false i])){cursor:default;pointer-events:none}:host([disabled]:not([disabled=false i])){color:rgba(var(--mdui-color-on-surface),.38)!important}.button{float:left;width:100%}:host([loading]:not([loading=false i])) .button,:host([loading]:not([loading=false i])) mdui-ripple{opacity:0}.icon,.selected-icon mdui-icon,::slotted(*){font-size:inherit}mdui-circular-progress{display:flex;position:absolute;top:calc(50% - 1.5rem / 2);left:calc(50% - 1.5rem / 2);width:1.5rem;height:1.5rem}:host([variant=filled]:not([disabled])) mdui-circular-progress,:host([variant=filled][disabled=false i]) mdui-circular-progress{stroke:rgb(var(--mdui-color-on-primary))}:host([disabled]:not([disabled=false i])) mdui-circular-progress{stroke:rgba(var(--mdui-color-on-surface),38%)}`;var $t=class extends V{constructor(){super(...arguments),this.variant="standard",this.selectable=!1,this.selected=!1,this.rippleRef=L(),this.hasSlotController=new F(this,"[default]","selected-icon")}get rippleElement(){return this.rippleRef.value}onSelectedChange(){this.emit("change")}firstUpdated(t){super.firstUpdated(t),this.addEventListener("click",()=>{!this.selectable||this.disabled||(this.selected=!this.selected)})}render(){return u`<mdui-ripple ${T(this.rippleRef)} .noRipple="${this.noRipple}"></mdui-ripple>${this.isButton()?this.renderButton({className:"button",part:"button",content:this.renderIcon()}):this.disabled||this.loading?u`<span part="button" class="button _a">${this.renderIcon()}</span>`:this.renderAnchor({className:"button",part:"button",content:this.renderIcon()})} ${this.renderLoading()}`}renderIcon(){let t=()=>this.hasSlotController.test("[default]")?u`<slot></slot>`:this.icon?u`<mdui-icon part="icon" class="icon" name="${this.icon}"></mdui-icon>`:z,i=()=>this.hasSlotController.test("selected-icon")||this.selectedIcon?u`<slot name="selected-icon" part="selected-icon" class="selected-icon"><mdui-icon name="${y(this.selectedIcon)}"></mdui-icon></slot>`:t();return this.selected?i():t()}};$t.styles=[V.styles,ko];a([d({reflect:!0})],$t.prototype,"variant",void 0);a([d({reflect:!0})],$t.prototype,"icon",void 0);a([d({reflect:!0,attribute:"selected-icon"})],$t.prototype,"selectedIcon",void 0);a([d({type:Boolean,reflect:!0,converter:g})],$t.prototype,"selectable",void 0);a([d({type:Boolean,reflect:!0,converter:g})],$t.prototype,"selected",void 0);a([C("selected",!0)],$t.prototype,"onSelectedChange",null);$t=a([b("mdui-button-icon")],$t);var Co=k`:host{--shape-corner:var(--mdui-shape-corner-none);--z-index:2000;position:fixed;top:0;bottom:0;left:0;display:flex;flex-direction:column;align-items:center;border-radius:0 var(--shape-corner) var(--shape-corner) 0;z-index:var(--z-index);width:5rem;background-color:rgb(var(--mdui-color-surface));padding:.375rem .75rem}:host([contained]:not([contained=false i])){position:absolute}:host([divider]:not([divider=false i])){border-right:.0625rem solid rgb(var(--mdui-color-surface-variant));width:5.0625rem}:host([placement=right]){left:initial;right:0;border-radius:var(--shape-corner) 0 0 var(--shape-corner)}:host([placement=right][divider]:not([divider=false i])){border-right:none;border-left:.0625rem solid rgb(var(--mdui-color-surface-variant))}.bottom,.items,.top{display:flex;flex-direction:column;align-items:center;width:100%}.top{margin-bottom:1.75rem}.bottom{margin-top:1.75rem}::slotted([slot=bottom]),::slotted([slot=top]),::slotted(mdui-navigation-rail-item){margin-top:.375rem;margin-bottom:.375rem}:host([alignment=start]) .top-spacer{flex-grow:0}:host([alignment=start]) .bottom-spacer{flex-grow:1}:host([alignment=end]) .top-spacer{flex-grow:1}:host([alignment=end]) .bottom-spacer{flex-grow:0}:host([alignment=center]){justify-content:center}:host([alignment=center]) .bottom,:host([alignment=center]) .top{position:absolute}:host([alignment=center]) .top{top:.375rem}:host([alignment=center]) .bottom{bottom:.375rem}`;var ot=class extends _t{constructor(){super(...arguments),this.placement="left",this.alignment="start",this.contained=!1,this.divider=!1,this.activeKey=0,this.hasSlotController=new F(this,"top","bottom"),this.definedController=new et(this,{relatedElements:["mdui-navigation-rail-item"]}),this.isInitial=!0}get layoutPlacement(){return this.placement}get parentTarget(){return this.contained||this.isParentLayout?this.parentElement:document.body}get isRight(){return this.placement==="right"}get paddingValue(){return["fixed","absolute"].includes(h(this).css("position"))?this.offsetWidth:void 0}async onActiveKeyChange(){await this.definedController.whenDefined();let t=this.items.find(i=>i.key===this.activeKey);this.value=t?.value,this.isInitial||this.emit("change")}async onValueChange(){this.isInitial=!this.hasUpdated,await this.definedController.whenDefined();let t=this.items.find(i=>i.value===this.value);this.activeKey=t?.key??0,this.updateItems()}async onContainedChange(){this.isParentLayout||(await this.definedController.whenDefined(),h(document.body).css({paddingLeft:this.contained||this.isRight?null:this.paddingValue,paddingRight:this.contained||!this.isRight?null:this.paddingValue}),h(this.parentElement).css({paddingLeft:this.contained&&!this.isRight?this.paddingValue:null,paddingRight:this.contained&&this.isRight?this.paddingValue:null}))}async onPlacementChange(){await this.definedController.whenDefined(),this.layoutManager?.updateLayout(this),this.items.forEach(t=>{t.placement=this.placement}),this.isParentLayout||h(this.parentTarget).css({paddingLeft:this.isRight?null:this.paddingValue,paddingRight:this.isRight?this.paddingValue:null})}connectedCallback(){super.connectedCallback(),this.isParentLayout||this.definedController.whenDefined().then(()=>{h(this.parentTarget).css({paddingLeft:this.isRight?null:this.paddingValue,paddingRight:this.isRight?this.paddingValue:null})})}disconnectedCallback(){super.disconnectedCallback(),!this.isParentLayout&&this.definedController.isDefined()&&h(this.parentTarget).css({paddingLeft:this.isRight?void 0:null,paddingRight:this.isRight?null:void 0})}render(){let t=this.hasSlotController.test("top"),i=this.hasSlotController.test("bottom");return u`${q(t,()=>u`<slot name="top" part="top" class="top"></slot>`)} <span class="top-spacer"></span><slot part="items" class="items" @slotchange="${this.onSlotChange}" @click="${this.onClick}"></slot><span class="bottom-spacer"></span> ${q(i,()=>u`<slot name="bottom" part="bottom" class="bottom"></slot>`)}`}onClick(t){if(t.button)return;let r=t.target.closest("mdui-navigation-rail-item");r&&(this.activeKey=r.key,this.isInitial=!1,this.updateItems())}updateItems(){this.items.forEach(t=>{t.active=this.activeKey===t.key,t.placement=this.placement,t.isInitial=this.isInitial})}async onSlotChange(){await this.definedController.whenDefined(),this.updateItems()}};ot.styles=[S,Co];a([d({reflect:!0})],ot.prototype,"value",void 0);a([d({reflect:!0})],ot.prototype,"placement",void 0);a([d({reflect:!0})],ot.prototype,"alignment",void 0);a([d({type:Boolean,reflect:!0,converter:g})],ot.prototype,"contained",void 0);a([d({type:Boolean,reflect:!0,converter:g})],ot.prototype,"divider",void 0);a([I()],ot.prototype,"activeKey",void 0);a([Ut({selector:"mdui-navigation-rail-item",flatten:!0})],ot.prototype,"items",void 0);a([C("activeKey",!0)],ot.prototype,"onActiveKeyChange",null);a([C("value")],ot.prototype,"onValueChange",null);a([C("contained",!0)],ot.prototype,"onContainedChange",null);a([C("placement",!0)],ot.prototype,"onPlacementChange",null);ot=a([b("mdui-navigation-rail")],ot);var Eo=k`:host{--shape-corner-indicator:var(--mdui-shape-corner-full);position:relative;z-index:0;width:100%;--mdui-comp-ripple-state-layer-color:var(--mdui-color-on-surface-variant)}.container{display:flex;flex-direction:column;align-items:center;justify-content:center;text-decoration:none;cursor:pointer;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;height:3.5rem}.container:not(.initial){transition:padding var(--mdui-motion-duration-short4) var(--mdui-motion-easing-standard)}mdui-ripple{z-index:1;width:3.5rem;height:2rem;border-radius:var(--mdui-shape-corner-full)}.container:not(.has-label)+mdui-ripple{height:3.5rem}.indicator{position:relative;display:flex;align-items:center;justify-content:center;background-color:transparent;border-radius:var(--shape-corner-indicator);height:2rem;width:2rem}:not(.initial) .indicator{transition:background-color var(--mdui-motion-duration-short1) var(--mdui-motion-easing-standard),width var(--mdui-motion-duration-short4) var(--mdui-motion-easing-standard),height var(--mdui-motion-duration-short4) var(--mdui-motion-easing-standard)}::slotted([slot=badge]){position:absolute;transform:translate(50%,-50%)}.placement-right::slotted([slot=badge]){transform:translate(-50%,-50%)}::slotted([slot=badge][variant=small]){transform:translate(.5625rem,-.5625rem)}.placement-right::slotted([slot=badge][variant=small]){transform:translate(-.5625rem,-.5625rem)}.active-icon,.icon{color:rgb(var(--mdui-color-on-surface-variant));font-size:1.5rem}.active-icon mdui-icon,.icon mdui-icon,::slotted([slot=active-icon]),::slotted([slot=icon]){font-size:inherit}.icon{display:flex}.active-icon{display:none}.label{display:flex;align-items:center;height:1rem;color:rgb(var(--mdui-color-on-surface-variant));margin-top:.25rem;margin-bottom:.25rem;font-size:var(--mdui-typescale-label-medium-size);font-weight:var(--mdui-typescale-label-medium-weight);letter-spacing:var(--mdui-typescale-label-medium-tracking);line-height:var(--mdui-typescale-label-medium-line-height)}:not(.initial) .label{transition:opacity var(--mdui-motion-duration-short4) var(--mdui-motion-easing-linear)}:host([active]){--mdui-comp-ripple-state-layer-color:var(--mdui-color-on-surface)}:host([active]) .indicator{width:3.5rem;background-color:rgb(var(--mdui-color-secondary-container))}:host([active]) :not(.has-label) .indicator{height:3.5rem}:host([active]) .active-icon,:host([active]) .icon{color:rgb(var(--mdui-color-on-secondary-container))}:host([active]) .has-active-icon .active-icon{display:flex}:host([active]) .has-active-icon .icon{display:none}:host([active]) .label{color:rgb(var(--mdui-color-on-surface))}`;var ft=class extends te(mt(dt(_))){constructor(){super(...arguments),this.active=!1,this.isInitial=!0,this.placement="left",this.disabled=!1,this.key=ai(),this.rippleRef=L(),this.hasSlotController=new F(this,"[default]","active-icon")}get rippleElement(){return this.rippleRef.value}get rippleDisabled(){return this.disabled}get focusElement(){return this.href?this.renderRoot?.querySelector("._a"):this}get focusDisabled(){return this.disabled}render(){let t=this.hasSlotController.test("[default]"),i=Zt({container:!0,"has-label":t,"has-active-icon":this.activeIcon||this.hasSlotController.test("active-icon"),initial:this.isInitial});return u`${this.href?this.renderAnchor({part:"container",className:i,content:this.renderInner(t)}):u`<div part="container" class="${i}">${this.renderInner(t)}</div>`}<mdui-ripple .noRipple="${!this.active||this.noRipple}" ${T(this.rippleRef)}></mdui-ripple>`}renderInner(t){return u`<div part="indicator" class="indicator"><slot name="badge" part="badge" class="${j({badge:!0,"placement-right":this.placement==="right"})}"></slot><slot name="active-icon" part="active-icon" class="active-icon">${this.activeIcon?u`<mdui-icon name="${this.activeIcon}"></mdui-icon>`:z}</slot><slot name="icon" part="icon" class="icon">${this.icon?u`<mdui-icon name="${this.icon}"></mdui-icon>`:z}</slot></div>${t?u`<slot part="label" class="label"></slot>`:E}`}};ft.styles=[S,Eo];a([d({reflect:!0})],ft.prototype,"icon",void 0);a([d({reflect:!0,attribute:"active-icon"})],ft.prototype,"activeIcon",void 0);a([d({reflect:!0})],ft.prototype,"value",void 0);a([d({type:Boolean,reflect:!0,converter:g})],ft.prototype,"active",void 0);a([I()],ft.prototype,"isInitial",void 0);a([I()],ft.prototype,"placement",void 0);a([I()],ft.prototype,"disabled",void 0);ft=a([b("mdui-navigation-rail-item")],ft);var _o=k`:host{--shape-corner:var(--mdui-shape-corner-full);position:relative;display:inline-block;flex-shrink:0;overflow:hidden;text-align:center;border-radius:var(--shape-corner);cursor:pointer;-webkit-tap-highlight-color:transparent;transition:box-shadow var(--mdui-motion-duration-short4) var(--mdui-motion-easing-linear);min-width:3rem;height:2.5rem;color:rgb(var(--mdui-color-primary));font-size:var(--mdui-typescale-label-large-size);font-weight:var(--mdui-typescale-label-large-weight);letter-spacing:var(--mdui-typescale-label-large-tracking);line-height:var(--mdui-typescale-label-large-line-height)}.button{width:100%;padding:0 1rem}:host([full-width]:not([full-width=false i])){width:100%}:host([variant=elevated]){box-shadow:var(--mdui-elevation-level1);background-color:rgb(var(--mdui-color-surface-container-low));--mdui-comp-ripple-state-layer-color:var(--mdui-color-primary)}:host([variant=filled]){color:rgb(var(--mdui-color-on-primary));background-color:rgb(var(--mdui-color-primary));--mdui-comp-ripple-state-layer-color:var(--mdui-color-on-primary)}:host([variant=tonal]){color:rgb(var(--mdui-color-on-secondary-container));background-color:rgb(var(--mdui-color-secondary-container));--mdui-comp-ripple-state-layer-color:var(
      --mdui-color-on-secondary-container
    )}:host([variant=outlined]){border:.0625rem solid rgb(var(--mdui-color-outline));--mdui-comp-ripple-state-layer-color:var(--mdui-color-primary)}:host([variant=text]){--mdui-comp-ripple-state-layer-color:var(--mdui-color-primary)}:host([variant=outlined][focus-visible]){border-color:rgb(var(--mdui-color-primary))}:host([variant=elevated][hover]){box-shadow:var(--mdui-elevation-level2)}:host([variant=filled][hover]),:host([variant=tonal][hover]){box-shadow:var(--mdui-elevation-level1)}:host([disabled]:not([disabled=false i])),:host([loading]:not([loading=false i])){cursor:default;pointer-events:none}:host([disabled]:not([disabled=false i])){color:rgba(var(--mdui-color-on-surface),38%);box-shadow:var(--mdui-elevation-level0)}:host([variant=elevated][disabled]:not([disabled=false i])),:host([variant=filled][disabled]:not([disabled=false i])),:host([variant=tonal][disabled]:not([disabled=false i])){background-color:rgba(var(--mdui-color-on-surface),12%)}:host([variant=outlined][disabled]:not([disabled=false i])){border-color:rgba(var(--mdui-color-on-surface),12%)}.label{display:inline-flex;padding-right:.5rem;padding-left:.5rem}.end-icon,.icon{display:inline-flex;font-size:1.28571429em}.end-icon mdui-icon,.icon mdui-icon,::slotted([slot=end-icon]),::slotted([slot=icon]){font-size:inherit}mdui-circular-progress{display:inline-flex;width:1.125rem;height:1.125rem}:host([variant=filled]) mdui-circular-progress{stroke:rgb(var(--mdui-color-on-primary))}:host([variant=tonal]) mdui-circular-progress{stroke:rgb(var(--mdui-color-on-secondary-container))}:host([disabled]:not([disabled=false i])) mdui-circular-progress{stroke:rgba(var(--mdui-color-on-surface),38%)}`;var Bt=class extends V{constructor(){super(...arguments),this.variant="filled",this.fullWidth=!1,this.rippleRef=L()}get rippleElement(){return this.rippleRef.value}render(){return u`<mdui-ripple ${T(this.rippleRef)} .noRipple="${this.noRipple}"></mdui-ripple>${this.isButton()?this.renderButton({className:"button",part:"button",content:this.renderInner()}):this.disabled||this.loading?u`<span part="button" class="button _a">${this.renderInner()}</span>`:this.renderAnchor({className:"button",part:"button",content:this.renderInner()})}`}renderIcon(){return this.loading?this.renderLoading():u`<slot name="icon" part="icon" class="icon">${this.icon?u`<mdui-icon name="${this.icon}"></mdui-icon>`:z}</slot>`}renderLabel(){return u`<slot part="label" class="label"></slot>`}renderEndIcon(){return u`<slot name="end-icon" part="end-icon" class="end-icon">${this.endIcon?u`<mdui-icon name="${this.endIcon}"></mdui-icon>`:z}</slot>`}renderInner(){return[this.renderIcon(),this.renderLabel(),this.renderEndIcon()]}};Bt.styles=[V.styles,_o];a([d({reflect:!0})],Bt.prototype,"variant",void 0);a([d({type:Boolean,reflect:!0,converter:g,attribute:"full-width"})],Bt.prototype,"fullWidth",void 0);a([d({reflect:!0})],Bt.prototype,"icon",void 0);a([d({reflect:!0,attribute:"end-icon"})],Bt.prototype,"endIcon",void 0);Bt=a([b("mdui-button")],Bt);var So=k`:host{--shape-corner:var(--mdui-shape-corner-medium);position:relative;display:inline-block;overflow:hidden;border-radius:var(--shape-corner);-webkit-tap-highlight-color:transparent;transition:box-shadow var(--mdui-motion-duration-short4) var(--mdui-motion-easing-linear);--mdui-comp-ripple-state-layer-color:var(--mdui-color-on-surface)}:host([clickable]:not([clickable=false i])){cursor:pointer}:host([variant=elevated]){background-color:rgb(var(--mdui-color-surface-container-low));box-shadow:var(--mdui-elevation-level1)}:host([variant=filled]){background-color:rgb(var(--mdui-color-surface-container-highest))}:host([variant=outlined]){background-color:rgb(var(--mdui-color-surface));border:.0625rem solid rgb(var(--mdui-color-outline))}:host([variant=elevated][hover]){box-shadow:var(--mdui-elevation-level2)}:host([variant=filled][hover]),:host([variant=outlined][hover]){box-shadow:var(--mdui-elevation-level1)}:host([variant=elevated][dragged]),:host([variant=filled][dragged]),:host([variant=outlined][dragged]){box-shadow:var(--mdui-elevation-level3)}:host([disabled]:not([disabled=false i])){opacity:.38;cursor:default;-webkit-user-select:none;user-select:none}:host([variant=elevated][disabled]:not([disabled=false i])){background-color:rgb(var(--mdui-color-surface-variant));box-shadow:var(--mdui-elevation-level0)}:host([variant=filled][disabled]:not([disabled=false i])){background-color:rgb(var(--mdui-color-surface));box-shadow:var(--mdui-elevation-level1)}:host([variant=outlined][disabled]:not([disabled=false i])){box-shadow:var(--mdui-elevation-level0);border-color:rgba(var(--mdui-color-outline),.32)}.link{position:relative;display:inline-block;width:100%;height:100%;color:inherit;font-size:inherit;letter-spacing:inherit;text-decoration:none;touch-action:manipulation;-webkit-user-drag:none}`;var ee=class extends te(mt(dt(_))){constructor(){super(...arguments),this.variant="elevated",this.clickable=!1,this.disabled=!1,this.rippleRef=L()}get rippleElement(){return this.rippleRef.value}get rippleDisabled(){return this.disabled||!this.href&&!this.clickable}get focusElement(){return this.href&&!this.disabled?this.renderRoot.querySelector("._a"):this}get focusDisabled(){return this.rippleDisabled}render(){return u`<mdui-ripple ${T(this.rippleRef)} .noRipple="${this.noRipple}"></mdui-ripple>${this.href&&!this.disabled?this.renderAnchor({className:"link",content:u`<slot></slot>`}):u`<slot></slot>`}`}};ee.styles=[S,So];a([d({reflect:!0})],ee.prototype,"variant",void 0);a([d({type:Boolean,reflect:!0,converter:g})],ee.prototype,"clickable",void 0);a([d({type:Boolean,reflect:!0,converter:g})],ee.prototype,"disabled",void 0);ee=a([b("mdui-card")],ee);var St=J(class extends at{constructor(e){if(super(e),e.type!==Q.PROPERTY&&e.type!==Q.ATTRIBUTE&&e.type!==Q.BOOLEAN_ATTRIBUTE)throw Error("The `live` directive is not allowed on child or event bindings");if(!ze(e))throw Error("`live` bindings can only contain a single expression")}render(e){return e}update(e,[t]){if(t===B||t===E)return t;let i=e.element,r=e.name;if(e.type===Q.PROPERTY){if(t===i[r])return B}else if(e.type===Q.BOOLEAN_ATTRIBUTE){if(!!t===i.hasAttribute(r))return B}else if(e.type===Q.ATTRIBUTE&&i.getAttribute(r)===t+"")return B;return xr(e),t}});var H=k`:host{display:inline-block;width:1em;height:1em;line-height:1;font-size:1.5rem}`;var U=e=>u`<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 24 24" fill="currentColor">${Je(e)}</svg>`;var Hi=class extends A{render(){return U('<path d="M19 5v14H5V5h14m0-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2z"/>')}};Hi.styles=H;Hi=a([b("mdui-icon-check-box-outline-blank")],Hi);var Ui=class extends A{render(){return U('<path d="M19 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2zm-9 14-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>')}};Ui.styles=H;Ui=a([b("mdui-icon-check-box")],Ui);var qi=class extends A{render(){return U('<path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-2 10H7v-2h10v2z"/>')}};qi.styles=H;qi=a([b("mdui-icon-indeterminate-check-box")],qi);function ie(e="value"){return(t,i)=>{let r=t.constructor,o=r.prototype.attributeChangedCallback;r.prototype.attributeChangedCallback=function(n,s,l){let c=r.getPropertyOptions(e),p=P(c.attribute)?c.attribute:e;if(n===p){let f=c.converter||Ct,w=(R(f)?f:f?.fromAttribute??Ct.fromAttribute)(l,c.type);this[e]!==w&&(this[i]=w)}o.call(this,n,s,l)}}}var Ao=k`:host{position:relative;display:inline-flex;cursor:pointer;-webkit-tap-highlight-color:transparent;border-radius:.125rem;font-size:var(--mdui-typescale-label-large-size);font-weight:var(--mdui-typescale-label-large-weight);letter-spacing:var(--mdui-typescale-label-large-tracking);line-height:var(--mdui-typescale-label-large-line-height)}label{display:inline-flex;align-items:center;width:100%;cursor:inherit;-webkit-user-select:none;user-select:none;touch-action:manipulation;zoom:1;-webkit-user-drag:none}input{position:absolute;padding:0;opacity:0;pointer-events:none;width:1.125rem;height:1.125rem;margin:0 0 0 .6875rem}.icon{display:flex;position:absolute;opacity:1;transform:scale(1);color:rgb(var(--mdui-color-on-surface));font-size:1.5rem;transition:color var(--mdui-motion-duration-short4) var(--mdui-motion-easing-standard)}.checked-icon,.indeterminate-icon{opacity:0;transform:scale(.5);transition-property:color,opacity,transform;transition-duration:var(--mdui-motion-duration-short4);transition-timing-function:var(--mdui-motion-easing-standard)}.icon .i,::slotted([slot=checked-icon]),::slotted([slot=indeterminate-icon]),::slotted([slot=unchecked-icon]){color:inherit;font-size:inherit}i{position:relative;display:flex;align-items:center;justify-content:center;flex-shrink:0;overflow:hidden;border-radius:50%;width:2.5rem;height:2.5rem;--mdui-comp-ripple-state-layer-color:var(--mdui-color-on-surface)}.label{display:flex;width:100%;padding-top:.625rem;padding-bottom:.625rem;color:rgb(var(--mdui-color-on-surface));transition:color var(--mdui-motion-duration-short4) var(--mdui-motion-easing-standard)}:host([checked]:not([checked=false i])) i{--mdui-comp-ripple-state-layer-color:var(--mdui-color-primary)}:host([checked]:not([checked=false i])) .icon{color:rgb(var(--mdui-color-primary))}:host([checked]:not([checked=false i])) .indeterminate-icon{opacity:0;transform:scale(.5)}:host([checked]:not([checked=false i])) .checked-icon{opacity:1;transform:scale(1)}:host([indeterminate]:not([indeterminate=false i])) i{--mdui-comp-ripple-state-layer-color:var(--mdui-color-primary)}:host([indeterminate]:not([indeterminate=false i])) .icon{color:rgb(var(--mdui-color-primary))}:host([indeterminate]:not([indeterminate=false i])) .checked-icon{opacity:0;transform:scale(.5)}:host([indeterminate]:not([indeterminate=false i])) .indeterminate-icon{opacity:1;transform:scale(1)}.invalid i{--mdui-comp-ripple-state-layer-color:var(--mdui-color-error)}.invalid .icon{color:rgb(var(--mdui-color-error))}.invalid .label{color:rgb(var(--mdui-color-error))}:host([disabled]:not([disabled=false i])){cursor:default;pointer-events:none}:host([disabled]:not([disabled=false i])) .icon{color:rgba(var(--mdui-color-on-surface),38%)}:host([disabled]:not([disabled=false i])) .label{color:rgba(var(--mdui-color-on-surface),38%)}:host([disabled][checked]:not([disabled=false i],[checked=false i])) .unchecked-icon,:host([disabled][indeterminate]:not([disabled=false i],[indeterminate=false i])) .unchecked-icon{opacity:0}`;var W=class extends mt(dt(_)){constructor(){super(...arguments),this.disabled=!1,this.checked=!1,this.defaultChecked=!1,this.indeterminate=!1,this.required=!1,this.name="",this.value="on",this.invalid=!1,this.inputRef=L(),this.rippleRef=L(),this.formController=new pt(this,{value:t=>t.checked?t.value:void 0,defaultValue:t=>t.defaultChecked,setValue:(t,i)=>t.checked=i})}get validity(){return this.inputRef.value.validity}get validationMessage(){return this.inputRef.value.validationMessage}get rippleElement(){return this.rippleRef.value}get rippleDisabled(){return this.disabled}get focusElement(){return this.inputRef.value}get focusDisabled(){return this.disabled}async onDisabledChange(){await this.updateComplete,this.invalid=!this.inputRef.value.checkValidity()}async onCheckedChange(){await this.updateComplete;let t=this.formController.getForm();t&&ct.get(t)?.has(this)?(this.invalid=!1,ct.get(t).delete(this)):this.invalid=!this.inputRef.value.checkValidity()}checkValidity(){let t=this.inputRef.value.checkValidity();return t||this.emit("invalid",{bubbles:!1,cancelable:!0,composed:!1}),t}reportValidity(){return this.invalid=!this.inputRef.value.reportValidity(),this.invalid&&(this.emit("invalid",{bubbles:!1,cancelable:!0,composed:!1})||(this.blur(),this.focus())),!this.invalid}setCustomValidity(t){this.inputRef.value.setCustomValidity(t),this.invalid=!this.inputRef.value.checkValidity()}render(){return u`<label class="${j({invalid:this.invalid})}"><input ${T(this.inputRef)} type="checkbox" name="${y(this.name)}" value="${y(this.value)}" .indeterminate="${St(this.indeterminate)}" .disabled="${this.disabled}" .checked="${St(this.checked)}" .required="${this.required}" @change="${this.onChange}"> <i part="control"><mdui-ripple ${T(this.rippleRef)} .noRipple="${this.noRipple}"></mdui-ripple><slot name="unchecked-icon" part="unchecked-icon" class="icon unchecked-icon">${this.uncheckedIcon?u`<mdui-icon name="${this.uncheckedIcon}" class="i"></mdui-icon>`:u`<mdui-icon-check-box-outline-blank class="i"></mdui-icon-check-box-outline-blank>`}</slot><slot name="checked-icon" part="checked-icon" class="icon checked-icon">${this.checkedIcon?u`<mdui-icon name="${this.checkedIcon}" class="i"></mdui-icon>`:u`<mdui-icon-check-box class="i"></mdui-icon-check-box>`}</slot><slot name="indeterminate-icon" part="indeterminate-icon" class="icon indeterminate-icon">${this.indeterminateIcon?u`<mdui-icon name="${this.indeterminateIcon}" class="i"></mdui-icon>`:u`<mdui-icon-indeterminate-check-box class="i"></mdui-icon-indeterminate-check-box>`}</slot></i><slot part="label" class="label"></slot></label>`}onChange(){this.checked=this.inputRef.value.checked,this.indeterminate=!1,this.emit("change")}};W.styles=[S,Ao];a([d({type:Boolean,reflect:!0,converter:g})],W.prototype,"disabled",void 0);a([d({type:Boolean,reflect:!0,converter:g})],W.prototype,"checked",void 0);a([ie("checked")],W.prototype,"defaultChecked",void 0);a([d({type:Boolean,reflect:!0,converter:g})],W.prototype,"indeterminate",void 0);a([d({type:Boolean,reflect:!0,converter:g})],W.prototype,"required",void 0);a([d({reflect:!0})],W.prototype,"form",void 0);a([d({reflect:!0})],W.prototype,"name",void 0);a([d({reflect:!0})],W.prototype,"value",void 0);a([d({reflect:!0,attribute:"unchecked-icon"})],W.prototype,"uncheckedIcon",void 0);a([d({reflect:!0,attribute:"checked-icon"})],W.prototype,"checkedIcon",void 0);a([d({reflect:!0,attribute:"indeterminate-icon"})],W.prototype,"indeterminateIcon",void 0);a([I()],W.prototype,"invalid",void 0);a([C("disabled",!0),C("indeterminate",!0),C("required",!0)],W.prototype,"onDisabledChange",null);a([C("checked",!0)],W.prototype,"onCheckedChange",null);W=a([b("mdui-checkbox")],W);var Wi=class extends A{render(){return U('<path d="M9 16.17 4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>')}};Wi.styles=H;Wi=a([b("mdui-icon-check")],Wi);var To=k`:host{--shape-corner:var(--mdui-shape-corner-full);--shape-corner-thumb:var(--mdui-shape-corner-full);position:relative;display:inline-block;cursor:pointer;-webkit-tap-highlight-color:transparent;height:2.5rem}:host([disabled]:not([disabled=false i])){cursor:default;pointer-events:none}label{display:inline-flex;align-items:center;width:100%;height:100%;white-space:nowrap;cursor:inherit;-webkit-user-select:none;user-select:none;touch-action:manipulation;zoom:1;-webkit-user-drag:none}.track{position:relative;display:flex;align-items:center;border-radius:var(--shape-corner);transition-property:background-color,border-width;transition-duration:var(--mdui-motion-duration-short4);transition-timing-function:var(--mdui-motion-easing-standard);height:2rem;width:3.25rem;border:.125rem solid rgb(var(--mdui-color-outline));background-color:rgb(var(--mdui-color-surface-container-highest))}:host([checked]:not([checked=false i])) .track{background-color:rgb(var(--mdui-color-primary));border-width:0}.invalid .track{background-color:rgb(var(--mdui-color-error-container));border-color:rgb(var(--mdui-color-error))}:host([disabled]:not([disabled=false i])) .track{background-color:rgba(var(--mdui-color-surface-container-highest),.12);border-color:rgba(var(--mdui-color-on-surface),.12)}:host([disabled][checked]:not([disabled=false i],[checked=false i])) .track{background-color:rgba(var(--mdui-color-on-surface),.12)}input{position:absolute;padding:0;opacity:0;pointer-events:none;width:1.25rem;height:1.25rem;margin:0 0 0 .625rem}mdui-ripple{border-radius:50%;transition-property:left,top;transition-duration:var(--mdui-motion-duration-short4);transition-timing-function:var(--mdui-motion-easing-standard);width:2.5rem;height:2.5rem}.thumb{position:absolute;display:flex;align-items:center;justify-content:center;border-radius:var(--shape-corner-thumb);transition-property:width,height,left,background-color;transition-duration:var(--mdui-motion-duration-short4);transition-timing-function:var(--mdui-motion-easing-standard);height:1rem;width:1rem;left:.375rem;background-color:rgb(var(--mdui-color-outline));--mdui-comp-ripple-state-layer-color:var(--mdui-color-on-surface)}.thumb mdui-ripple{left:-.75rem;top:-.75rem}.has-unchecked-icon .thumb{height:1.5rem;width:1.5rem;left:.125rem}.has-unchecked-icon .thumb mdui-ripple{left:-.5rem;top:-.5rem}:host([focus-visible]) .thumb,:host([hover]) .thumb,:host([pressed]) .thumb{background-color:rgb(var(--mdui-color-on-surface-variant))}:host([checked]:not([checked=false i])) .thumb{height:1.5rem;width:1.5rem;left:1.5rem;background-color:rgb(var(--mdui-color-on-primary));--mdui-comp-ripple-state-layer-color:var(--mdui-color-primary)}:host([checked]:not([checked=false i])) .thumb mdui-ripple{left:-.5rem;top:-.5rem}:host([pressed]) .thumb{height:1.75rem;width:1.75rem;left:0}:host([pressed]) .thumb mdui-ripple{left:-.375rem;top:-.375rem}:host([pressed][checked]:not([checked=false i])) .thumb{left:1.375rem}:host([focus-visible][checked]:not([checked=false i])) .thumb,:host([hover][checked]:not([checked=false i])) .thumb,:host([pressed][checked]:not([checked=false i])) .thumb{background-color:rgb(var(--mdui-color-primary-container))}.invalid .thumb{background-color:rgb(var(--mdui-color-error));--mdui-comp-ripple-state-layer-color:var(--mdui-color-error)}:host([focus-visible]) .invalid .thumb,:host([hover]) .invalid .thumb,:host([pressed]) .invalid .thumb{background-color:rgb(var(--mdui-color-error))}:host([disabled]:not([disabled=false i])) .thumb{background-color:rgba(var(--mdui-color-on-surface),.38)}:host([disabled][checked]:not([disabled=false i],[checked=false i])) .thumb{background-color:rgb(var(--mdui-color-surface))}.checked-icon,.unchecked-icon{display:flex;position:absolute;transition-property:opacity,transform;font-size:1rem}.unchecked-icon{opacity:1;transform:scale(1);transition-delay:var(--mdui-motion-duration-short1);transition-duration:var(--mdui-motion-duration-short3);transition-timing-function:var(--mdui-motion-easing-linear);color:rgb(var(--mdui-color-surface-container-highest))}:host([checked]:not([checked=false i])) .unchecked-icon{opacity:0;transform:scale(.92);transition-delay:0s;transition-duration:var(--mdui-motion-duration-short1)}:host([disabled]:not([disabled=false i])) .unchecked-icon{color:rgba(var(--mdui-color-surface-container-highest),.38)}.checked-icon{opacity:0;transform:scale(.92);transition-delay:0s;transition-duration:var(--mdui-motion-duration-short1);transition-timing-function:var(--mdui-motion-easing-linear);color:rgb(var(--mdui-color-on-primary-container))}:host([checked]:not([checked=false i])) .checked-icon{opacity:1;transform:scale(1);transition-delay:var(--mdui-motion-duration-short1);transition-duration:var(--mdui-motion-duration-short3)}.invalid .checked-icon{color:rgb(var(--mdui-color-error-container))}:host([disabled]:not([disabled=false i])) .checked-icon{color:rgba(var(--mdui-color-on-surface),.38)}.checked-icon .i,.unchecked-icon .i,::slotted([slot=checked-icon]),::slotted([slot=unchecked-icon]){font-size:inherit;color:inherit}`;var Z=class extends mt(dt(_)){constructor(){super(...arguments),this.disabled=!1,this.checked=!1,this.defaultChecked=!1,this.required=!1,this.name="",this.value="on",this.invalid=!1,this.rippleRef=L(),this.inputRef=L(),this.formController=new pt(this,{value:t=>t.checked?t.value:void 0,defaultValue:t=>t.defaultChecked,setValue:(t,i)=>t.checked=i}),this.hasSlotController=new F(this,"unchecked-icon")}get validity(){return this.inputRef.value.validity}get validationMessage(){return this.inputRef.value.validationMessage}get rippleElement(){return this.rippleRef.value}get rippleDisabled(){return this.disabled}get focusElement(){return this.inputRef.value}get focusDisabled(){return this.disabled}async onDisabledChange(){await this.updateComplete,this.invalid=!this.inputRef.value.checkValidity()}async onCheckedChange(){await this.updateComplete;let t=this.formController.getForm();t&&ct.get(t)?.has(this)?(this.invalid=!1,ct.get(t).delete(this)):this.invalid=!this.inputRef.value.checkValidity()}checkValidity(){let t=this.inputRef.value.checkValidity();return t||this.emit("invalid",{bubbles:!1,cancelable:!0,composed:!1}),t}reportValidity(){return this.invalid=!this.inputRef.value.reportValidity(),this.invalid&&(this.emit("invalid",{bubbles:!1,cancelable:!0,composed:!1})||(this.blur(),this.focus())),!this.invalid}setCustomValidity(t){this.inputRef.value.setCustomValidity(t),this.invalid=!this.inputRef.value.checkValidity()}render(){return u`<label class="${j({invalid:this.invalid,"has-unchecked-icon":this.uncheckedIcon||this.hasSlotController.test("unchecked-icon")})}"><input ${T(this.inputRef)} type="checkbox" name="${y(this.name)}" value="${y(this.value)}" .disabled="${this.disabled}" .checked="${St(this.checked)}" .required="${this.required}" @change="${this.onChange}"><div part="track" class="track"><div part="thumb" class="thumb"><mdui-ripple ${T(this.rippleRef)} .noRipple="${this.noRipple}"></mdui-ripple><slot name="checked-icon" part="checked-icon" class="checked-icon">${this.checkedIcon?u`<mdui-icon name="${this.checkedIcon}" class="i"></mdui-icon>`:this.checkedIcon===""?z:u`<mdui-icon-check class="i"></mdui-icon-check>`}</slot><slot name="unchecked-icon" part="unchecked-icon" class="unchecked-icon">${this.uncheckedIcon?u`<mdui-icon name="${this.uncheckedIcon}" class="i"></mdui-icon>`:z}</slot></div></div></label>`}onChange(){this.checked=this.inputRef.value.checked,this.emit("change")}};Z.styles=[S,To];a([d({type:Boolean,reflect:!0,converter:g})],Z.prototype,"disabled",void 0);a([d({type:Boolean,reflect:!0,converter:g})],Z.prototype,"checked",void 0);a([ie("checked")],Z.prototype,"defaultChecked",void 0);a([d({reflect:!0,attribute:"unchecked-icon"})],Z.prototype,"uncheckedIcon",void 0);a([d({reflect:!0,attribute:"checked-icon"})],Z.prototype,"checkedIcon",void 0);a([d({type:Boolean,reflect:!0,converter:g})],Z.prototype,"required",void 0);a([d({reflect:!0})],Z.prototype,"form",void 0);a([d({reflect:!0})],Z.prototype,"name",void 0);a([d({reflect:!0})],Z.prototype,"value",void 0);a([I()],Z.prototype,"invalid",void 0);a([C("disabled",!0),C("required",!0)],Z.prototype,"onDisabledChange",null);a([C("checked",!0)],Z.prototype,"onCheckedChange",null);Z=a([b("mdui-switch")],Z);var Ki=class extends A{render(){return U('<path d="M12 2C6.47 2 2 6.47 2 12s4.47 10 10 10 10-4.47 10-10S17.53 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm3.59-13L12 10.59 8.41 7 7 8.41 10.59 12 7 15.59 8.41 17 12 13.41 15.59 17 17 15.59 13.41 12 17 8.41z"/>')}};Ki.styles=H;Ki=a([b("mdui-icon-cancel--outlined")],Ki);var Gi=class extends A{render(){return U('<path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>')}};Gi.styles=H;Gi=a([b("mdui-icon-error")],Gi);var Yi=class extends A{render(){return U('<path d="M12 7c2.76 0 5 2.24 5 5 0 .65-.13 1.26-.36 1.83l2.92 2.92c1.51-1.26 2.7-2.89 3.43-4.75-1.73-4.39-6-7.5-11-7.5-1.4 0-2.74.25-3.98.7l2.16 2.16C10.74 7.13 11.35 7 12 7zM2 4.27l2.28 2.28.46.46A11.804 11.804 0 0 0 1 12c1.73 4.39 6 7.5 11 7.5 1.55 0 3.03-.3 4.38-.84l.42.42L19.73 22 21 20.73 3.27 3 2 4.27zM7.53 9.8l1.55 1.55c-.05.21-.08.43-.08.65 0 1.66 1.34 3 3 3 .22 0 .44-.03.65-.08l1.55 1.55c-.67.33-1.41.53-2.2.53-2.76 0-5-2.24-5-5 0-.79.2-1.53.53-2.2zm4.31-.78 3.15 3.15.02-.16c0-1.66-1.34-3-3-3l-.17.01z"/>')}};Yi.styles=H;Yi=a([b("mdui-icon-visibility-off")],Yi);var Xi=class extends A{render(){return U('<path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/>')}};Xi.styles=H;Xi=a([b("mdui-icon-visibility")],Xi);var Ro=k`:host{display:inline-block;width:100%}:host([disabled]:not([disabled=false i])){pointer-events:none}:host([type=hidden]){display:none}.container{position:relative;display:flex;align-items:center;height:100%;padding:.125rem .125rem .125rem 1rem;transition:box-shadow var(--mdui-motion-duration-short4) var(--mdui-motion-easing-standard)}.container.has-icon{padding-left:.75rem}.container.has-action,.container.has-right-icon,.container.has-suffix{padding-right:.75rem}:host([variant=filled]) .container{box-shadow:inset 0 -.0625rem 0 0 rgb(var(--mdui-color-on-surface-variant));background-color:rgb(var(--mdui-color-surface-container-highest));border-radius:var(--mdui-shape-corner-extra-small) var(--mdui-shape-corner-extra-small) 0 0}:host([variant=outlined]) .container{box-shadow:inset 0 0 0 .0625rem rgb(var(--mdui-color-outline));border-radius:var(--mdui-shape-corner-extra-small)}:host([variant=filled]) .container.invalid,:host([variant=filled]) .container.invalid-style{box-shadow:inset 0 -.0625rem 0 0 rgb(var(--mdui-color-error))}:host([variant=outlined]) .container.invalid,:host([variant=outlined]) .container.invalid-style{box-shadow:inset 0 0 0 .0625rem rgb(var(--mdui-color-error))}:host([variant=filled]:hover) .container{box-shadow:inset 0 -.0625rem 0 0 rgb(var(--mdui-color-on-surface))}:host([variant=outlined]:hover) .container{box-shadow:inset 0 0 0 .0625rem rgb(var(--mdui-color-on-surface))}:host([variant=filled]:hover) .container.invalid,:host([variant=filled]:hover) .container.invalid-style{box-shadow:inset 0 -.0625rem 0 0 rgb(var(--mdui-color-on-error-container))}:host([variant=outlined]:hover) .container.invalid,:host([variant=outlined]:hover) .container.invalid-style{box-shadow:inset 0 0 0 .0625rem rgb(var(--mdui-color-on-error-container))}:host([variant=filled][focused-style]) .container,:host([variant=filled][focused]) .container{box-shadow:inset 0 -.125rem 0 0 rgb(var(--mdui-color-primary))}:host([variant=outlined][focused-style]) .container,:host([variant=outlined][focused]) .container{box-shadow:inset 0 0 0 .125rem rgb(var(--mdui-color-primary))}:host([variant=filled][focused-style]) .container.invalid,:host([variant=filled][focused-style]) .container.invalid-style,:host([variant=filled][focused]) .container.invalid,:host([variant=filled][focused]) .container.invalid-style{box-shadow:inset 0 -.125rem 0 0 rgb(var(--mdui-color-error))}:host([variant=outlined][focused-style]) .container.invalid,:host([variant=outlined][focused-style]) .container.invalid-style,:host([variant=outlined][focused]) .container.invalid,:host([variant=outlined][focused]) .container.invalid-style{box-shadow:inset 0 0 0 .125rem rgb(var(--mdui-color-error))}:host([variant=filled][disabled]:not([disabled=false i])) .container{box-shadow:inset 0 -.0625rem 0 0 rgba(var(--mdui-color-on-surface),38%);background-color:rgba(var(--mdui-color-on-surface),4%)}:host([variant=outlined][disabled]:not([disabled=false i])) .container{box-shadow:inset 0 0 0 .125rem rgba(var(--mdui-color-on-surface),12%)}.action,.icon,.prefix,.right-icon,.suffix{display:flex;-webkit-user-select:none;user-select:none;color:rgb(var(--mdui-color-on-surface-variant))}:host([disabled]:not([disabled=false i])) .action,:host([disabled]:not([disabled=false i])) .icon,:host([disabled]:not([disabled=false i])) .prefix,:host([disabled]:not([disabled=false i])) .right-icon,:host([disabled]:not([disabled=false i])) .suffix{color:rgba(var(--mdui-color-on-surface),38%)}.invalid .right-icon,.invalid-style .right-icon{color:rgb(var(--mdui-color-error))}:host(:hover) .invalid .right-icon,:host(:hover) .invalid-style .right-icon{color:rgb(var(--mdui-color-on-error-container))}:host([focused-style]) .invalid .right-icon,:host([focused-style]) .invalid-style .right-icon,:host([focused]) .invalid .right-icon,:host([focused]) .invalid-style .right-icon{color:rgb(var(--mdui-color-error))}.action,.icon,.right-icon{font-size:1.5rem}.action mdui-button-icon,.icon mdui-button-icon,.right-icon mdui-button-icon,::slotted(mdui-button-icon[slot]){margin-left:-.5rem;margin-right:-.5rem}.action .i,.icon .i,.right-icon .i,::slotted([slot$=icon]){font-size:inherit}.has-icon .icon{margin-right:1rem}.has-prefix .prefix{padding-right:.125rem}.has-action .action{margin-left:.75rem}.has-suffix .suffix{padding-right:.25rem;padding-left:.125rem}.has-right-icon .right-icon{margin-left:.75rem}.prefix,.suffix{display:none;font-size:var(--mdui-typescale-body-large-size);font-weight:var(--mdui-typescale-body-large-weight);letter-spacing:var(--mdui-typescale-body-large-tracking);line-height:var(--mdui-typescale-body-large-line-height)}:host([variant=filled][label]) .prefix,:host([variant=filled][label]) .suffix{padding-top:1rem}.has-value .prefix,.has-value .suffix,:host([focused-style]) .prefix,:host([focused-style]) .suffix,:host([focused]) .prefix,:host([focused]) .suffix{display:flex}.input-container{display:flex;width:100%;height:100%}.label{position:absolute;pointer-events:none;max-width:calc(100% - 1rem);display:-webkit-box;overflow:hidden;-webkit-box-orient:vertical;-webkit-line-clamp:1;transition:all var(--mdui-motion-duration-short4) var(--mdui-motion-easing-standard);top:1rem;color:rgb(var(--mdui-color-on-surface-variant));font-size:var(--mdui-typescale-body-large-size);font-weight:var(--mdui-typescale-body-large-weight);letter-spacing:var(--mdui-typescale-body-large-tracking);line-height:var(--mdui-typescale-body-large-line-height)}.invalid .label,.invalid-style .label{color:rgb(var(--mdui-color-error))}:host([variant=outlined]) .label{padding:0 .25rem;margin:0 -.25rem}:host([variant=outlined]:hover) .label{color:rgb(var(--mdui-color-on-surface))}:host([variant=filled]:hover) .invalid .label,:host([variant=filled]:hover) .invalid-style .label,:host([variant=outlined]:hover) .invalid .label,:host([variant=outlined]:hover) .invalid-style .label{color:rgb(var(--mdui-color-on-error-container))}:host([variant=filled][focused-style]) .label,:host([variant=filled][focused]) .label,:host([variant=outlined][focused-style]) .label,:host([variant=outlined][focused]) .label{color:rgb(var(--mdui-color-primary))}:host([variant=filled]) .has-value .label,:host([variant=filled][focused-style]) .label,:host([variant=filled][focused]) .label,:host([variant=filled][type=date]) .label,:host([variant=filled][type=datetime-local]) .label,:host([variant=filled][type=month]) .label,:host([variant=filled][type=time]) .label,:host([variant=filled][type=week]) .label{font-size:var(--mdui-typescale-body-small-size);font-weight:var(--mdui-typescale-body-small-weight);letter-spacing:var(--mdui-typescale-body-small-tracking);line-height:var(--mdui-typescale-body-small-line-height);top:.25rem}:host([variant=outlined]) .has-value .label,:host([variant=outlined][focused-style]) .label,:host([variant=outlined][focused]) .label,:host([variant=outlined][type=date]) .label,:host([variant=outlined][type=datetime-local]) .label,:host([variant=outlined][type=month]) .label,:host([variant=outlined][type=time]) .label,:host([variant=outlined][type=week]) .label{font-size:var(--mdui-typescale-body-small-size);font-weight:var(--mdui-typescale-body-small-weight);letter-spacing:var(--mdui-typescale-body-small-tracking);line-height:var(--mdui-typescale-body-small-line-height);top:-.5rem;left:.75rem;background-color:rgb(var(--mdui-color-background))}:host([variant=filled][focused-style]) .invalid .label,:host([variant=filled][focused-style]) .invalid-style .label,:host([variant=filled][focused]) .invalid .label,:host([variant=filled][focused]) .invalid-style .label,:host([variant=outlined][focused-style]) .invalid .label,:host([variant=outlined][focused-style]) .invalid-style .label,:host([variant=outlined][focused]) .invalid .label,:host([variant=outlined][focused]) .invalid-style .label{color:rgb(var(--mdui-color-error))}:host([variant=filled][disabled]:not([disabled=false i])) .label,:host([variant=outlined][disabled]:not([disabled=false i])) .label{color:rgba(var(--mdui-color-on-surface),38%)}.input{display:block;width:100%;border:none;outline:0;background:0 0;appearance:none;resize:none;cursor:inherit;font-family:inherit;padding:.875rem .875rem .875rem 0;font-size:var(--mdui-typescale-body-large-size);font-weight:var(--mdui-typescale-body-large-weight);letter-spacing:var(--mdui-typescale-body-large-tracking);line-height:var(--mdui-typescale-body-large-line-height);color:rgb(var(--mdui-color-on-surface));caret-color:rgb(var(--mdui-color-primary))}.has-action .input,.has-right-icon .input{padding-right:.25rem}.has-suffix .input{padding-right:0}.input.hide-input{opacity:0;height:0;min-height:0;width:0;padding:0!important;overflow:hidden}.input::placeholder{color:rgb(var(--mdui-color-on-surface-variant))}.invalid .input,.invalid-style .input{caret-color:rgb(var(--mdui-color-error))}:host([disabled]:not([disabled=false i])) .input{color:rgba(var(--mdui-color-on-surface),38%)}:host([end-aligned]:not([end-aligned=false i])) .input{text-align:right}textarea.input{padding-top:0;margin-top:.875rem}:host([variant=filled]) .label+.input{padding-top:1.375rem;padding-bottom:.375rem}:host([variant=filled]) .label+textarea.input{padding-top:0;margin-top:1.375rem}.supporting{display:flex;justify-content:space-between;padding:.25rem 1rem;color:rgb(var(--mdui-color-on-surface-variant))}.supporting.invalid,.supporting.invalid-style{color:rgb(var(--mdui-color-error))}.helper{display:block;opacity:1;transition:opacity var(--mdui-motion-duration-short4) var(--mdui-motion-easing-linear);font-size:var(--mdui-typescale-body-small-size);font-weight:var(--mdui-typescale-body-small-weight);letter-spacing:var(--mdui-typescale-body-small-tracking);line-height:var(--mdui-typescale-body-small-line-height)}:host([disabled]:not([disabled=false i])) .helper{color:rgba(var(--mdui-color-on-surface),38%)}:host([helper-on-focus]:not([helper-on-focus=false i])) .helper{opacity:0}:host([helper-on-focus][focused-style]:not([helper-on-focus=false i])) .helper,:host([helper-on-focus][focused]:not([helper-on-focus=false i])) .helper{opacity:1}.error{font-size:var(--mdui-typescale-body-small-size);font-weight:var(--mdui-typescale-body-small-weight);letter-spacing:var(--mdui-typescale-body-small-tracking);line-height:var(--mdui-typescale-body-small-line-height)}.counter{flex-wrap:nowrap;padding-left:1rem;font-size:var(--mdui-typescale-body-small-size);font-weight:var(--mdui-typescale-body-small-weight);letter-spacing:var(--mdui-typescale-body-small-tracking);line-height:var(--mdui-typescale-body-small-line-height)}::-ms-reveal{display:none}.input[type=number]::-webkit-inner-spin-button,.input[type=number]::-webkit-outer-spin-button{-webkit-appearance:none;display:none}.input[type=number]{-moz-appearance:textfield}.input[type=search]::-webkit-search-cancel-button{-webkit-appearance:none}`;var v=class extends dt(_){constructor(){super(...arguments),this.variant="filled",this.type="text",this.name="",this.value="",this.defaultValue="",this.helperOnFocus=!1,this.clearable=!1,this.endAligned=!1,this.readonly=!1,this.disabled=!1,this.required=!1,this.autosize=!1,this.counter=!1,this.togglePassword=!1,this.spellcheck=!1,this.invalid=!1,this.invalidStyle=!1,this.focusedStyle=!1,this.isPasswordVisible=!1,this.hasValue=!1,this.error="",this.inputRef=L(),this.formController=new pt(this),this.hasSlotController=new F(this,"icon","end-icon","helper","input"),this.readonlyButClearable=!1}get validity(){return this.inputRef.value.validity}get validationMessage(){return this.inputRef.value.validationMessage}get valueAsNumber(){return this.inputRef.value?.valueAsNumber??parseFloat(this.value)}set valueAsNumber(t){let i=document.createElement("input");i.type="number",i.valueAsNumber=t,this.value=i.value}get focusElement(){return this.inputRef.value}get focusDisabled(){return this.disabled}get isFocusedStyle(){return this.focused||this.focusedStyle}get isTextarea(){return this.rows&&this.rows>1||this.autosize}onDisabledChange(){this.inputRef.value.disabled=this.disabled,this.invalid=!this.inputRef.value.checkValidity()}async onValueChange(){if(this.hasValue=!["",null].includes(this.value),this.hasUpdated){await this.updateComplete,this.setTextareaHeight();let t=this.formController.getForm();t&&ct.get(t)?.has(this)?(this.invalid=!1,ct.get(t).delete(this)):this.invalid=!this.inputRef.value.checkValidity()}}onRowsChange(){this.setTextareaHeight()}async onMaxRowsChange(){if(!this.autosize)return;this.hasUpdated||await this.updateComplete;let t=h(this.inputRef.value);t.css("max-height",parseFloat(t.css("line-height"))*(this.maxRows??1)+parseFloat(t.css("padding-top"))+parseFloat(t.css("padding-bottom")))}async onMinRowsChange(){if(!this.autosize)return;this.hasUpdated||await this.updateComplete;let t=h(this.inputRef.value);t.css("min-height",parseFloat(t.css("line-height"))*(this.minRows??1)+parseFloat(t.css("padding-top"))+parseFloat(t.css("padding-bottom")))}connectedCallback(){super.connectedCallback(),this.updateComplete.then(()=>{this.setTextareaHeight(),this.observeResize=Jt(this.inputRef.value,()=>this.setTextareaHeight())})}disconnectedCallback(){super.disconnectedCallback(),this.observeResize?.unobserve(),Qt(this)}select(){this.inputRef.value.select()}setSelectionRange(t,i,r="none"){this.inputRef.value.setSelectionRange(t,i,r)}setRangeText(t,i,r,o="preserve"){this.inputRef.value.setRangeText(t,i,r,o),this.value!==this.inputRef.value.value&&(this.value=this.inputRef.value.value,this.setTextareaHeight(),this.emit("input"),this.emit("change"))}checkValidity(){let t=this.inputRef.value.checkValidity();return t||this.emit("invalid",{bubbles:!1,cancelable:!0,composed:!1}),t}reportValidity(){return this.invalid=!this.inputRef.value.reportValidity(),this.invalid&&(this.emit("invalid",{bubbles:!1,cancelable:!0,composed:!1}),this.focus()),!this.invalid}setCustomValidity(t){this.setCustomValidityInternal(t),Qt(this)}render(){let t=!!this.icon||this.hasSlotController.test("icon"),i=!!this.endIcon||this.hasSlotController.test("end-icon"),r=this.invalid||this.invalidStyle,o=this.type==="password"&&this.togglePassword&&!this.disabled,n=this.clearable&&!this.disabled&&(!this.readonly||this.readonlyButClearable)&&(typeof this.value=="number"||this.value.length>0),s=!!this.prefix||this.hasSlotController.test("prefix"),l=!!this.suffix||this.hasSlotController.test("suffix"),c=!!this.helper||this.hasSlotController.test("helper"),p=r&&!!(this.error||this.inputRef.value.validationMessage),f=this.counter&&!!this.maxlength,m=this.hasSlotController.test("input"),w={invalid:this.invalid,"invalid-style":this.invalidStyle},G=j({container:!0,"has-value":this.hasValue,"has-icon":t,"has-right-icon":i||r,"has-action":n||o,"has-prefix":s,"has-suffix":l,"is-firefox":navigator.userAgent.includes("Firefox"),...w});return u`<div part="container" class="${G}">${this.renderPrefix()}<div class="input-container">${this.renderLabel()} ${this.isTextarea?this.renderTextArea(m):this.renderInput(m)} ${q(m,()=>u`<slot name="input" class="input"></slot>`)}</div>${this.renderSuffix()}${this.renderClearButton(n)} ${this.renderTogglePasswordButton(o)} ${this.renderRightIcon(r)}</div>${q(p||c||f,()=>u`<div part="supporting" class="${j({supporting:!0,...w})}">${this.renderHelper(p,c)} ${this.renderCounter(f)}</div>`)}`}setCustomValidityInternal(t){this.inputRef.value.setCustomValidity(t),this.invalid=!this.inputRef.value.checkValidity(),this.requestUpdate()}onChange(){this.value=this.inputRef.value.value,this.isTextarea&&this.setTextareaHeight(),this.emit("change")}onClear(t){this.value="",this.emit("clear"),this.emit("input"),this.emit("change"),this.focus(),t.stopPropagation()}onInput(t){t.stopPropagation(),this.value=this.inputRef.value.value,this.isTextarea&&this.setTextareaHeight(),this.emit("input")}onInvalid(t){t.preventDefault()}onKeyDown(t){let i=t.metaKey||t.ctrlKey||t.shiftKey||t.altKey;t.key==="Enter"&&!i&&setTimeout(()=>{t.defaultPrevented||this.formController.submit()})}onTextAreaKeyUp(){if(this.pattern){let t=new RegExp(this.pattern);this.value&&!this.value.match(t)?(this.setCustomValidityInternal(this.getPatternErrorMsg()),Vr(this,()=>{this.setCustomValidityInternal(this.getPatternErrorMsg())})):(this.setCustomValidityInternal(""),Qt(this))}}onTogglePassword(){this.isPasswordVisible=!this.isPasswordVisible}getPatternErrorMsg(){return Li("Please match the requested format.",{id:"components.textField.patternError"})}setTextareaHeight(){this.autosize?(this.inputRef.value.style.height="auto",this.inputRef.value.style.height=`${this.inputRef.value.scrollHeight}px`):this.inputRef.value.style.height=void 0}renderLabel(){return this.label?u`<label part="label" class="label">${this.label}</label>`:z}renderPrefix(){return u`<slot name="icon" part="icon" class="icon">${this.icon?u`<mdui-icon name="${this.icon}" class="i"></mdui-icon>`:z}</slot><slot name="prefix" part="prefix" class="prefix">${this.prefix}</slot>`}renderSuffix(){return u`<slot name="suffix" part="suffix" class="suffix">${this.suffix}</slot>`}renderRightIcon(t){return t?u`<slot name="error-icon" part="error-icon" class="right-icon">${this.errorIcon?u`<mdui-icon name="${this.errorIcon}" class="i"></mdui-icon>`:u`<mdui-icon-error class="i"></mdui-icon-error>`}</slot>`:u`<slot name="end-icon" part="end-icon" class="end-icon right-icon">${this.endIcon?u`<mdui-icon name="${this.endIcon}" class="i"></mdui-icon>`:z}</slot>`}renderClearButton(t){return q(t,()=>u`<slot name="clear-button" part="clear-button" class="action" @click="${this.onClear}"><mdui-button-icon tabindex="-1"><slot name="clear-icon" part="clear-icon">${this.clearIcon?u`<mdui-icon name="${this.clearIcon}" class="i"></mdui-icon>`:u`<mdui-icon-cancel--outlined class="i"></mdui-icon-cancel--outlined>`}</slot></mdui-button-icon></slot>`)}renderTogglePasswordButton(t){return q(t,()=>u`<slot name="toggle-password-button" part="toggle-password-button" class="action" @click="${this.onTogglePassword}"><mdui-button-icon tabindex="-1">${this.isPasswordVisible?u`<slot name="show-password-icon" part="show-password-icon">${this.showPasswordIcon?u`<mdui-icon name="${this.showPasswordIcon}" class="i"></mdui-icon>`:u`<mdui-icon-visibility-off class="i"></mdui-icon-visibility-off>`}</slot>`:u`<slot name="hide-password-icon" part="hide-password-icon">${this.hidePasswordIcon?u`<mdui-icon name="${this.hidePasswordIcon}" class="i"></mdui-icon>`:u`<mdui-icon-visibility class="i"></mdui-icon-visibility>`}</slot>`}</mdui-button-icon></slot>`)}renderInput(t){return u`<input ${T(this.inputRef)} part="input" class="input ${j({"hide-input":t})}" type="${this.type==="password"&&this.isPasswordVisible?"text":this.type}" name="${y(this.name)}" .value="${St(this.value)}" placeholder="${y(!this.label||this.isFocusedStyle||this.hasValue?this.placeholder:void 0)}" ?readonly="${this.readonly}" ?disabled="${this.disabled}" ?required="${this.required}" minlength="${y(this.minlength)}" maxlength="${y(this.maxlength)}" min="${y(this.min)}" max="${y(this.max)}" step="${y(this.step)}" autocapitalize="${y(this.type==="password"?"off":this.autocapitalize)}" autocomplete="${y(this.autocomplete)}" autocorrect="${y(this.type==="password"?"off":this.autocorrect)}" spellcheck="${y(this.spellcheck)}" pattern="${y(this.pattern)}" enterkeyhint="${y(this.enterkeyhint)}" inputmode="${y(this.inputmode)}" @change="${this.onChange}" @input="${this.onInput}" @invalid="${this.onInvalid}" @keydown="${this.onKeyDown}">`}renderTextArea(t){return u`<textarea ${T(this.inputRef)} part="input" class="input ${j({"hide-input":t})}" name="${y(this.name)}" .value="${St(this.value)}" placeholder="${y(!this.label||this.isFocusedStyle||this.hasValue?this.placeholder:void 0)}" ?readonly="${this.readonly}" ?disabled="${this.disabled}" ?required="${this.required}" minlength="${y(this.minlength)}" maxlength="${y(this.maxlength)}" rows="${this.rows??1}" autocapitalize="${y(this.autocapitalize)}" autocorrect="${y(this.autocorrect)}" spellcheck="${y(this.spellcheck)}" enterkeyhint="${y(this.enterkeyhint)}" inputmode="${y(this.inputmode)}" @change="${this.onChange}" @input="${this.onInput}" @invalid="${this.onInvalid}" @keydown="${this.onKeyDown}" @keyup="${this.onTextAreaKeyUp}"></textarea>`}renderHelper(t,i){return t?u`<div part="error" class="error">${this.error||this.inputRef.value.validationMessage}</div>`:i?u`<slot name="helper" part="helper" class="helper">${this.helper}</slot>`:u`<span></span>`}renderCounter(t){return t?u`<div part="counter" class="counter">${this.value.length}/${this.maxlength}</div>`:z}};v.styles=[S,Ro];a([d({reflect:!0})],v.prototype,"variant",void 0);a([d({reflect:!0})],v.prototype,"type",void 0);a([d({reflect:!0})],v.prototype,"name",void 0);a([d()],v.prototype,"value",void 0);a([ie()],v.prototype,"defaultValue",void 0);a([d({reflect:!0})],v.prototype,"label",void 0);a([d({reflect:!0})],v.prototype,"placeholder",void 0);a([d({reflect:!0})],v.prototype,"helper",void 0);a([d({type:Boolean,reflect:!0,converter:g,attribute:"helper-on-focus"})],v.prototype,"helperOnFocus",void 0);a([d({type:Boolean,reflect:!0,converter:g})],v.prototype,"clearable",void 0);a([d({reflect:!0,attribute:"clear-icon"})],v.prototype,"clearIcon",void 0);a([d({type:Boolean,reflect:!0,converter:g,attribute:"end-aligned"})],v.prototype,"endAligned",void 0);a([d({reflect:!0})],v.prototype,"prefix",void 0);a([d({reflect:!0})],v.prototype,"suffix",void 0);a([d({reflect:!0})],v.prototype,"icon",void 0);a([d({reflect:!0,attribute:"end-icon"})],v.prototype,"endIcon",void 0);a([d({reflect:!0,attribute:"error-icon"})],v.prototype,"errorIcon",void 0);a([d({reflect:!0})],v.prototype,"form",void 0);a([d({type:Boolean,reflect:!0,converter:g})],v.prototype,"readonly",void 0);a([d({type:Boolean,reflect:!0,converter:g})],v.prototype,"disabled",void 0);a([d({type:Boolean,reflect:!0,converter:g})],v.prototype,"required",void 0);a([d({type:Number,reflect:!0})],v.prototype,"rows",void 0);a([d({type:Boolean,reflect:!0,converter:g})],v.prototype,"autosize",void 0);a([d({type:Number,reflect:!0,attribute:"min-rows"})],v.prototype,"minRows",void 0);a([d({type:Number,reflect:!0,attribute:"max-rows"})],v.prototype,"maxRows",void 0);a([d({type:Number,reflect:!0})],v.prototype,"minlength",void 0);a([d({type:Number,reflect:!0})],v.prototype,"maxlength",void 0);a([d({type:Boolean,reflect:!0,converter:g})],v.prototype,"counter",void 0);a([d({type:Number,reflect:!0})],v.prototype,"min",void 0);a([d({type:Number,reflect:!0})],v.prototype,"max",void 0);a([d({type:Number,reflect:!0})],v.prototype,"step",void 0);a([d({reflect:!0})],v.prototype,"pattern",void 0);a([d({type:Boolean,reflect:!0,converter:g,attribute:"toggle-password"})],v.prototype,"togglePassword",void 0);a([d({reflect:!0,attribute:"show-password-icon"})],v.prototype,"showPasswordIcon",void 0);a([d({reflect:!0,attribute:"hide-password-icon"})],v.prototype,"hidePasswordIcon",void 0);a([d({reflect:!0})],v.prototype,"autocapitalize",void 0);a([d({reflect:!0})],v.prototype,"autocorrect",void 0);a([d({reflect:!0})],v.prototype,"autocomplete",void 0);a([d({reflect:!0})],v.prototype,"enterkeyhint",void 0);a([d({type:Boolean,reflect:!0,converter:g})],v.prototype,"spellcheck",void 0);a([d({reflect:!0})],v.prototype,"inputmode",void 0);a([I()],v.prototype,"invalid",void 0);a([I()],v.prototype,"invalidStyle",void 0);a([d({type:Boolean,reflect:!0,converter:g,attribute:"focused-style"})],v.prototype,"focusedStyle",void 0);a([I()],v.prototype,"isPasswordVisible",void 0);a([I()],v.prototype,"hasValue",void 0);a([I()],v.prototype,"error",void 0);a([C("disabled",!0)],v.prototype,"onDisabledChange",null);a([C("value")],v.prototype,"onValueChange",null);a([C("rows",!0)],v.prototype,"onRowsChange",null);a([C("maxRows")],v.prototype,"onMaxRowsChange",null);a([C("minRows")],v.prototype,"onMinRowsChange",null);v=a([b("mdui-text-field")],v);function Qi(e){return!!e&&(typeof e=="object"||typeof e=="function")&&typeof e.then=="function"}var Vt={};function Lo(e,t){if(D(Vt[e])&&(Vt[e]=[]),D(t))return Vt[e];Vt[e].push(t)}function Po(e){if(D(Vt[e])||!Vt[e].length)return;Vt[e].shift()()}var Ji=class extends A{render(){return U('<path d="M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>')}};Ji.styles=H;Ji=a([b("mdui-icon-clear")],Ji);var Zi=e=>{let t=Y(),i=N(),r=t.getComputedStyle(i.documentElement),o=lt(e)?h(e).innerWidth():It(e)?e:h(t).innerWidth(),n=l=>{let c=r.getPropertyValue(`--mdui-breakpoint-${l}`).toLowerCase();return parseFloat(c)},s=l=>{switch(l){case"xs":return"sm";case"sm":return"md";case"md":return"lg";case"lg":return"xl";case"xl":return"xxl"}};return{up(l){return o>=n(l)},down(l){return o<n(l)},only(l){return l==="xxl"?this.up(l):this.up(l)&&this.down(s(l))},not(l){return!this.only(l)},between(l,c){return this.up(l)&&this.down(c)}}};var Do=k`:host{--shape-corner:var(--mdui-shape-corner-extra-small);--z-index:2400;position:fixed;z-index:var(--z-index);display:none;align-items:center;flex-wrap:wrap;border-radius:var(--shape-corner);transform:scaleY(0);transition:transform 0s var(--mdui-motion-easing-linear) var(--mdui-motion-duration-short4);min-width:20rem;max-width:36rem;padding:.25rem 0;box-shadow:var(--mdui-elevation-level3);background-color:rgb(var(--mdui-color-inverse-surface));color:rgb(var(--mdui-color-inverse-on-surface));font-size:var(--mdui-typescale-body-medium-size);font-weight:var(--mdui-typescale-body-medium-weight);letter-spacing:var(--mdui-typescale-body-medium-tracking);line-height:var(--mdui-typescale-body-medium-line-height)}:host([placement^=top]){transform-origin:top}:host([placement^=bottom]){transform-origin:bottom}:host([placement=bottom-start]:not([mobile])),:host([placement=top-start]:not([mobile])){left:1rem}:host([placement=bottom-end]:not([mobile])),:host([placement=top-end]:not([mobile])){right:1rem}:host([placement=bottom]:not([mobile])),:host([placement=top]:not([mobile])){left:50%;transform:scaleY(0) translateX(-50%)}:host([mobile]){min-width:0;left:1rem;right:1rem}:host([open]){transform:scaleY(1);transition:top var(--mdui-motion-duration-short4) var(--mdui-motion-easing-standard),bottom var(--mdui-motion-duration-short4) var(--mdui-motion-easing-standard),transform var(--mdui-motion-duration-medium4) var(--mdui-motion-easing-emphasized-decelerate)}:host([placement=bottom][open]:not([mobile])),:host([placement=top][open]:not([mobile])){transform:scaleY(1) translateX(-50%)}.message{display:block;margin:.625rem 1rem}:host([message-line='1']) .message{overflow:hidden;white-space:nowrap;text-overflow:ellipsis}:host([message-line='2']) .message{display:-webkit-box;overflow:hidden;text-overflow:ellipsis;-webkit-box-orient:vertical;-webkit-line-clamp:2}.action-group{display:flex;align-items:center;margin-left:auto;padding-right:.5rem}.action,.close-button{display:inline-flex;align-items:center;justify-content:center}.action{color:rgb(var(--mdui-color-inverse-primary));font-size:var(--mdui-typescale-label-large-size);font-weight:var(--mdui-typescale-label-large-weight);letter-spacing:var(--mdui-typescale-label-large-tracking)}.action mdui-button,::slotted(mdui-button[slot=action][variant=outlined]),::slotted(mdui-button[slot=action][variant=text]){color:inherit;font-size:inherit;font-weight:inherit;letter-spacing:inherit;--mdui-comp-ripple-state-layer-color:var(--mdui-color-inverse-primary)}.action mdui-button::part(button){padding:0 .5rem}.close-button{margin:0 -.25rem 0 .25rem;font-size:1.5rem;color:rgb(var(--mdui-color-inverse-on-surface))}.close-button mdui-button-icon,::slotted(mdui-button-icon[slot=close-button][variant=outlined]),::slotted(mdui-button-icon[slot=close-button][variant=standard]){font-size:inherit;color:inherit;--mdui-comp-ripple-state-layer-color:var(--mdui-color-inverse-on-surface)}.close-button .i,::slotted([slot=close-icon]){font-size:inherit}`;var gt=[],tr=!1,K=class extends _{constructor(){super(),this.open=!1,this.placement="bottom",this.actionLoading=!1,this.closeable=!1,this.autoCloseDelay=5e3,this.closeOnOutsideClick=!1,this.mobile=!1,this.onDocumentClick=this.onDocumentClick.bind(this)}async onOpenChange(){let t=Yt(this,"linear"),i=Array.from(this.renderRoot.querySelectorAll(".message, .action-group"));if(this.open){let r=this.hasUpdated;if(r||await this.updateComplete,r&&!this.emit("open",{cancelable:!0}))return;window.clearTimeout(this.closeTimeout),this.autoCloseDelay&&(this.closeTimeout=window.setTimeout(()=>{this.open=!1},this.autoCloseDelay)),this.style.display="flex",await Promise.all([xt(this),...i.map(n=>xt(n))]),gt.push({height:this.clientHeight,snackbar:this}),await this.reorderStack(this);let o=Xt(this,"medium4");await Promise.all([rt(this,[{opacity:0},{opacity:1,offset:.5},{opacity:1}],{duration:r?o:0,easing:t,fill:"forwards"}),...i.map(n=>rt(n,[{opacity:0},{opacity:0,offset:.2},{opacity:1,offset:.8},{opacity:1}],{duration:r?o:0,easing:t}))]),r&&this.emit("opened");return}if(!this.open&&this.hasUpdated){if(!this.emit("close",{cancelable:!0}))return;window.clearTimeout(this.closeTimeout),await Promise.all([xt(this),...i.map(s=>xt(s))]);let o=Xt(this,"short4");await Promise.all([rt(this,[{opacity:1},{opacity:0}],{duration:o,easing:t,fill:"forwards"}),...i.map(s=>rt(s,[{opacity:1},{opacity:0,offset:.75},{opacity:0}],{duration:o,easing:t}))]),this.style.display="none",this.emit("closed");let n=gt.findIndex(s=>s.snackbar===this);gt.splice(n,1),gt[n]&&await this.reorderStack(gt[n].snackbar);return}}async onStackChange(){await this.reorderStack(this)}connectedCallback(){super.connectedCallback(),document.addEventListener("pointerdown",this.onDocumentClick),this.mobile=Zi().down("sm"),this.observeResize=Jt(document.documentElement,async()=>{let t=Zi().down("sm");this.mobile!==t&&(this.mobile=t,tr||(tr=!0,await this.reorderStack(),tr=!1))})}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener("pointerdown",this.onDocumentClick),window.clearTimeout(this.closeTimeout),this.open&&(this.open=!1),this.observeResize?.unobserve()}render(){return u`<slot part="message" class="message"></slot><div class="action-group"><slot name="action" part="action" class="action" @click="${this.onActionClick}">${this.action?u`<mdui-button variant="text" loading="${this.actionLoading}">${this.action}</mdui-button>`:z}</slot>${q(this.closeable,()=>u`<slot name="close-button" part="close-button" class="close-button" @click="${this.onCloseClick}"><mdui-button-icon><slot name="close-icon" part="close-icon">${this.closeIcon?u`<mdui-icon name="${this.closeIcon}" class="i"></mdui-icon>`:u`<mdui-icon-clear class="i"></mdui-icon-clear>`}</slot></mdui-button-icon></slot>`)}</div>`}async reorderStack(t){let i=t?gt.findIndex(r=>r.snackbar===t):0;for(let r=i;r<gt.length;r++){let n=gt[r].snackbar;this.mobile?["top","bottom"].forEach(s=>{if(n.placement.startsWith(s)){let l=gt.filter((p,f)=>f<r&&p.snackbar.placement.startsWith(s)),c=l.reduce((p,f)=>p+f.height,0);n.style[s]=`calc(${c}px + ${l.length+1}rem)`,n.style[s==="top"?"bottom":"top"]="auto"}}):["top","top-start","top-end","bottom","bottom-start","bottom-end"].forEach(s=>{if(n.placement===s){let l=gt.filter((p,f)=>f<r&&p.snackbar.placement===s),c=l.reduce((p,f)=>p+f.height,0);n.style[s.startsWith("top")?"top":"bottom"]=`calc(${c}px + ${l.length+1}rem)`,n.style[s.startsWith("top")?"bottom":"top"]="auto"}})}}onDocumentClick(t){if(!this.open||!this.closeOnOutsideClick)return;let i=t.target;!this.contains(i)&&this!==i&&(this.open=!1)}onActionClick(t){t.stopPropagation(),this.emit("action-click")}onCloseClick(){this.open=!1}};K.styles=[S,Do];a([d({type:Boolean,reflect:!0,converter:g})],K.prototype,"open",void 0);a([d({reflect:!0})],K.prototype,"placement",void 0);a([d({reflect:!0,attribute:"action"})],K.prototype,"action",void 0);a([d({type:Boolean,reflect:!0,converter:g,attribute:"action-loading"})],K.prototype,"actionLoading",void 0);a([d({type:Boolean,reflect:!0,converter:g})],K.prototype,"closeable",void 0);a([d({reflect:!0,attribute:"close-icon"})],K.prototype,"closeIcon",void 0);a([d({type:Number,reflect:!0,attribute:"message-line"})],K.prototype,"messageLine",void 0);a([d({type:Number,reflect:!0,attribute:"auto-close-delay"})],K.prototype,"autoCloseDelay",void 0);a([d({type:Boolean,reflect:!0,attribute:"close-on-outside-click",converter:g})],K.prototype,"closeOnOutsideClick",void 0);a([d({type:Boolean,reflect:!0,converter:g})],K.prototype,"mobile",void 0);a([C("open")],K.prototype,"onOpenChange",null);a([C("placement",!0),C("messageLine",!0)],K.prototype,"onStackChange",null);K=a([b("mdui-snackbar")],K);var Mo="mdui.functions.snackbar.",di,Io=e=>{let t=new K,i=h(t);return Object.entries(e).forEach(([r,o])=>{if(r==="message")t.innerHTML=o;else if(["onClick","onActionClick","onOpen","onOpened","onClose","onClosed"].includes(r)){let n=Gt(r.slice(2));i.on(n,s=>{if(s.target===t)if(r==="onActionClick"){let l=(e.onActionClick??Sr).call(t,t);Qi(l)?(t.actionLoading=!0,l.then(()=>{t.open=!1}).finally(()=>{t.actionLoading=!1})):l!==!1&&(t.open=!1)}else o.call(t,t)})}else t[r]=o}),i.appendTo("body").on("closed",r=>{r.target===t&&(i.remove(),e.queue&&(di=void 0,Po(Mo+e.queue)))}),e.queue?di?Lo(Mo+e.queue,()=>{t.open=!0,di=t}):(setTimeout(()=>{t.open=!0}),di=t):setTimeout(()=>{t.open=!0}),t};globalThis.mdui={snackbar:Io};})();


(() => {
  // src/core/env.js
  var SCRIPT_NAME = "CUEL";
  var ENV = {
    KITTEN3: "kitten",
    KITTEN3_PLAYER: "kitten-p",
    KITTEN4: "kitten4",
    KITTEN4_PLAYER: "kitten4-p",
    KN: "kn",
    KN_PLAYER: "kn-p",
    KNN: "knn",
    BN: "bn",
    BN_PLAYER: "bn-p",
    CCN: "ccn",
    CCN_PLAYER: "ccn-p"
  };
  var env = (() => {
    const meta = document.querySelector("meta[name=env]");
    if (meta) return meta.getAttribute("content");
    try {
      if (BetterNemoVersion) return ENV.BN;
    } catch (e) {
    }
    if (/^(?:(?:test|dev)-)?nemo\.codemao\.cn$/.test(location.hostname) && /^\/w(?:\/|$)/.test(location.pathname)) return ENV.BN_PLAYER;
    if (location.host.split(".")[0] === ENV.KN && location.pathname.startsWith("/player")) return ENV.KN_PLAYER;
    if (location.hostname === "cue-p.pages.dev") return ENV.KN_PLAYER;
    if (location.hostname === "knn.pickcat.dao3.fun" || /^knn\./.test(location.hostname)) return ENV.KNN;
    if (["neko.codemao.cn", "kn.nct-test.com"].includes(location.hostname) || location.hostname.endsWith("kn.codemao.cn")) return ENV.KN;
    if (/^(?:(?:test|dev)-)?player\.codemao\.cn$/.test(location.hostname)) {
      if (/^\/new(?:\/|$)/.test(location.pathname)) return ENV.KITTEN4_PLAYER;
      if (/^\/old(?:\/|$)/.test(location.pathname)) return ENV.KITTEN3_PLAYER;
    }
    return location.host.split(".")[0];
  })();
  function isEnv(...names) {
    return names.includes(env);
  }

  // src/core/utils.js
  function log(...args) {
    console.log(`[${SCRIPT_NAME}]`, ...args);
  }
  function error(...args) {
    console.error(`[${SCRIPT_NAME}]`, ...args);
  }
  function isRecord(value) {
    return typeof value === "object" && value !== null;
  }
  function hexToRgb(hex) {
    hex = hex.replace("#", "");
    if (hex.length === 3) {
      hex = hex.split("").map((c) => c + c).join("");
    }
    return {
      r: parseInt(hex.substr(0, 2), 16),
      g: parseInt(hex.substr(2, 2), 16),
      b: parseInt(hex.substr(4, 2), 16)
    };
  }
  function rgbToHex(rgb) {
    const toHex = (c) => {
      const hex = Math.max(0, Math.min(255, Math.round(c))).toString(16);
      return hex.length === 1 ? "0" + hex : hex;
    };
    return "#" + toHex(rgb.r) + toHex(rgb.g) + toHex(rgb.b);
  }
  function darkenColor(hex, darkenPercent = 20) {
    const rgb = hexToRgb(hex);
    const factor = 1 - darkenPercent / 100;
    return rgbToHex({ r: rgb.r * factor, g: rgb.g * factor, b: rgb.b * factor });
  }
  function htmlEncode(html) {
    const temp = document.createElement("div");
    temp.textContent != null ? temp.textContent = html : temp.innerText = html;
    const output = temp.innerHTML;
    return output;
  }
  function textToXml(text) {
    return new DOMParser().parseFromString(text, "text/xml").childNodes[0];
  }
  function textToHtml(text) {
    const template = document.createElement("template");
    template.innerHTML = text;
    return template.content;
  }
  var pendingStyles = [];
  var styleFlushBound = false;
  function flushPendingStyles() {
    while (pendingStyles.length) addStyle(pendingStyles.shift());
  }
  function addStyleNow(style) {
    const existing = document.getElementById(SCRIPT_NAME + "-style");
    if (existing) {
      existing.textContent += style;
    } else {
      const styleElement = document.createElement("style");
      styleElement.textContent = style;
      styleElement.id = SCRIPT_NAME + "-style";
      document.head.appendChild(styleElement);
    }
  }
  function addStyle(style) {
    if (!document.head) {
      pendingStyles.push(style);
      if (!styleFlushBound) {
        styleFlushBound = true;
        document.addEventListener("DOMContentLoaded", flushPendingStyles, { once: true });
      }
      return;
    }
    addStyleNow(style);
  }
  var Storage = class {
    constructor(namespace) {
      this.namespace = namespace;
      this.storage = this.getAll() || {};
    }
    getAll() {
      const data = localStorage.getItem(this.namespace);
      try {
        return data ? JSON.parse(data) : {};
      } catch (e) {
        error("解析存储数据失败:", e);
        return {};
      }
    }
    save(data) {
      localStorage.setItem(this.namespace, JSON.stringify(data));
    }
    get(id) {
      if (!this.storage[id]) return null;
      return this.storage[id];
    }
    set(id, value) {
      this.storage[id] = value;
      this.save(this.storage);
    }
    remove(id) {
      delete this.storage[id];
      this.save(this.storage);
    }
    clear() {
      this.storage = {};
      localStorage.removeItem(this.namespace);
    }
  };
  var storage = new Storage(SCRIPT_NAME);
  async function getBlockly() {
    while (!window.Blockly) await new Promise((resolve) => requestAnimationFrame(resolve));
    return window.Blockly;
  }
  async function getWorkspace() {
    while (!(await getBlockly()).mainWorkspace) await new Promise((resolve) => requestAnimationFrame(resolve));
    return (await getBlockly()).mainWorkspace;
  }
  async function getElement(selector, timeout = 2e4) {
    return new Promise((resolve, reject) => {
      const interval = setInterval(() => {
        const element = document.querySelector(selector);
        if (element) {
          clearInterval(interval);
          resolve(element);
        }
      }, 100);
      setTimeout(() => {
        clearInterval(interval);
        reject(null);
      }, timeout);
    });
  }
  function getBlockDefine(block) {
    try {
      let def;
      Blockly.Blocks[block].init.apply(
        {
          jsonInit: (json) => {
            def = json;
          }
        },
        []
      );
      return def;
    } catch (e) {
      return { type: "", message0: "" };
    }
  }
  function isPlayer() {
    return env.endsWith("-p");
  }
  function isPC() {
    return !!window.__IS_PC__;
  }

  // src/ui/assets/material-icons.js
  var ICON_FONT_DATA_URL = "data:font/woff2;base64,d09GMgABAAAAAATkAA0AAAAACpAAAASRAAEEWgAAAAAAAAAAAAAAAAAAAAAAAAAAHIIQBmAAgRQIBBEICooIhm8BNgIkA0QLQAAEIAWCegcgG9YHUVRRvlD8TDDd/CDtSkoRIi6d4vhWI5wdPb4fPI/7/c7dnuyLScLcO6GKxkKphKSdRIRkh7nWZA1IcLEGlbKLWwvefk/E5Hk/jofP29vf324QRBwHGGGUBx4AR93Fcf0PUNpx/o8Z/42qgCINBzrAyPq2UWTjZhPe874sr+QDO6EDPoXaHRm0wHd3RoBXURPZa3raQJ0F+BlqjhYlC+rIIRZLAfNcT9CEjSnGWULCUZcRFBAS57K4QpLjwIZZNoVR5sDr5HikxBhBUX4hwVmYFuFhIyKmgEvyS+RbPPwChxyfZ9iCvOJsXuYp3FVFAb5oWJgfiloc9pH1BYYRE5snRQl0mMNvE2UFcpFDNtQIwGxvzy9mHoBiVwo/mfHeqHpuSWAUgohS1mj6TdAgThMQZ7kB5IVpfqdqKLXoMHBnfTj3+fa34W+Lvh3jof+CgDq+bbr+ZrfJRuuts3Y3V2KeZbLOZM6kwSQfkPJfEymJAMivAFACMAKaIAvkBADAAi0UAJFAARHOS9FpiazTQTc2+Q6FsR29zJi+YTm+EimRUDkTo+JjCQUuz0i4bVhT2IHK+J11GGHATNHh+8Ddm7rQE8Q/Ddn7lIiP2ULGlRa6F1EPxM+K21c6MDQPQvwZ4RQAFnYgRMSzY4oJ/05CGE3cDkCOqiMreXO8nCvcetcCr6JDl1/GmTF7bfBqutZn0y1TWH7baY81JSt4i/krFe2yJGuYFXecd1s9ER9zj4Qn/NPjbcIpf5GoxYaFi4zTNxnaLsJYMLbf4pw6WEKXmMQs4U2iOwcWLTVK22risJQQ0chus1MG1THrgpGLuY/PvqKwg28kXlriYuAMC5dh7GnIEQLfz+NNAih+Dv42eswc06fbGNDoDeUYw5i+3p5FNjvHx0FvmZ59MEZvDlQ/YhnKxKpUq7ZPrHL3/ONpFJSeHuQTn/4pOcPHK7g8Axb10Qmv/Q3hkKHxgueCsS3Vm9PLszXV9dU1tc0boSJflENtjf96/gUvRKH8UWqZdVmqo6erMFv+JGapaZ6zO9a3Luk3duxm/s3Qxyd0Z1uu7LjSMhuwNMctdVq+ybHjWN7Z7/GkfFb3xK7xfSMjjSi8OxR9Ulz4u8aF+lT3tOCJxOzP/abqVN2030UzcSJ4YuGp9RcUlgrkfqFk3H7efs5+mb17W3JYpMYpDeSaMX/YbK29RC7/5wF683o47VLmeo82d/vlqAy/EBEAPBat6wG15NN/v6K9D6CkIZtEVIRctsTX5ccj0bcJkDxQfe6MqdKJ/NSJAuB50/oQAD4qy74CUOQFQwEQXa2ZIkpSB0SwAdHv3gac89CoWYKAkgkYgAJCwBhvAOA6ICXpAc7ACFPknTGVoAumtkEYtUCmLev9pzgafEvQrsOgLkqsJj1sdWjTrk/ZrHbtWC0aeCqb16aOt7JxLVrY2ths7B7TN/SOb9ClT4N63pbV6BmPKtVoOUimou3adG/xs3rnaDW6JDv19KJdWA3P0bdoUtlAz8epsPxuzTo1fwL229kCuylRaKv9yLntelWrmuD1NEiqCPqfzB8AAA==";

  // src/ui/theme.js
  addStyle(`:root{--mdui-breakpoint-xs:0px;--mdui-breakpoint-sm:600px;--mdui-breakpoint-md:840px;--mdui-breakpoint-lg:1080px;--mdui-breakpoint-xl:1440px;--mdui-breakpoint-xxl:1920px}:root{--mdui-color-primary-light:103,80,164;--mdui-color-primary-container-light:234,221,255;--mdui-color-on-primary-light:255,255,255;--mdui-color-on-primary-container-light:33,0,94;--mdui-color-inverse-primary-light:208,188,255;--mdui-color-secondary-light:98,91,113;--mdui-color-secondary-container-light:232,222,248;--mdui-color-on-secondary-light:255,255,255;--mdui-color-on-secondary-container-light:30,25,43;--mdui-color-tertiary-light:125,82,96;--mdui-color-tertiary-container-light:255,216,228;--mdui-color-on-tertiary-light:255,255,255;--mdui-color-on-tertiary-container-light:55,11,30;--mdui-color-surface-light:254,247,255;--mdui-color-surface-dim-light:222,216,225;--mdui-color-surface-bright-light:254,247,255;--mdui-color-surface-container-lowest-light:255,255,255;--mdui-color-surface-container-low-light:247,242,250;--mdui-color-surface-container-light:243,237,247;--mdui-color-surface-container-high-light:236,230,240;--mdui-color-surface-container-highest-light:230,224,233;--mdui-color-surface-variant-light:231,224,236;--mdui-color-on-surface-light:28,27,31;--mdui-color-on-surface-variant-light:73,69,78;--mdui-color-inverse-surface-light:49,48,51;--mdui-color-inverse-on-surface-light:244,239,244;--mdui-color-background-light:254,247,255;--mdui-color-on-background-light:28,27,31;--mdui-color-error-light:179,38,30;--mdui-color-error-container-light:249,222,220;--mdui-color-on-error-light:255,255,255;--mdui-color-on-error-container-light:65,14,11;--mdui-color-outline-light:121,116,126;--mdui-color-outline-variant-light:196,199,197;--mdui-color-shadow-light:0,0,0;--mdui-color-surface-tint-color-light:103,80,164;--mdui-color-scrim-light:0,0,0;--mdui-color-primary-dark:208,188,255;--mdui-color-primary-container-dark:79,55,139;--mdui-color-on-primary-dark:55,30,115;--mdui-color-on-primary-container-dark:234,221,255;--mdui-color-inverse-primary-dark:103,80,164;--mdui-color-secondary-dark:204,194,220;--mdui-color-secondary-container-dark:74,68,88;--mdui-color-on-secondary-dark:51,45,65;--mdui-color-on-secondary-container-dark:232,222,248;--mdui-color-tertiary-dark:239,184,200;--mdui-color-tertiary-container-dark:99,59,72;--mdui-color-on-tertiary-dark:73,37,50;--mdui-color-on-tertiary-container-dark:255,216,228;--mdui-color-surface-dark:20,18,24;--mdui-color-surface-dim-dark:20,18,24;--mdui-color-surface-bright-dark:59,56,62;--mdui-color-surface-container-lowest-dark:15,13,19;--mdui-color-surface-container-low-dark:29,27,32;--mdui-color-surface-container-dark:33,31,38;--mdui-color-surface-container-high-dark:43,41,48;--mdui-color-surface-container-highest-dark:54,52,59;--mdui-color-surface-variant-dark:73,69,79;--mdui-color-on-surface-dark:230,225,229;--mdui-color-on-surface-variant-dark:202,196,208;--mdui-color-inverse-surface-dark:230,225,229;--mdui-color-inverse-on-surface-dark:49,48,51;--mdui-color-background-dark:20,18,24;--mdui-color-on-background-dark:230,225,229;--mdui-color-error-dark:242,184,181;--mdui-color-error-container-dark:140,29,24;--mdui-color-on-error-dark:96,20,16;--mdui-color-on-error-container-dark:249,222,220;--mdui-color-outline-dark:147,143,153;--mdui-color-outline-variant-dark:68,71,70;--mdui-color-shadow-dark:0,0,0;--mdui-color-surface-tint-color-dark:208,188,255;--mdui-color-scrim-dark:0,0,0;font-size:16px}.mdui-theme-light,:root{color-scheme:light;--mdui-color-primary:var(--mdui-color-primary-light);--mdui-color-primary-container:var(--mdui-color-primary-container-light);--mdui-color-on-primary:var(--mdui-color-on-primary-light);--mdui-color-on-primary-container:var(--mdui-color-on-primary-container-light);--mdui-color-inverse-primary:var(--mdui-color-inverse-primary-light);--mdui-color-secondary:var(--mdui-color-secondary-light);--mdui-color-secondary-container:var(--mdui-color-secondary-container-light);--mdui-color-on-secondary:var(--mdui-color-on-secondary-light);--mdui-color-on-secondary-container:var(--mdui-color-on-secondary-container-light);--mdui-color-tertiary:var(--mdui-color-tertiary-light);--mdui-color-tertiary-container:var(--mdui-color-tertiary-container-light);--mdui-color-on-tertiary:var(--mdui-color-on-tertiary-light);--mdui-color-on-tertiary-container:var(--mdui-color-on-tertiary-container-light);--mdui-color-surface:var(--mdui-color-surface-light);--mdui-color-surface-dim:var(--mdui-color-surface-dim-light);--mdui-color-surface-bright:var(--mdui-color-surface-bright-light);--mdui-color-surface-container-lowest:var(--mdui-color-surface-container-lowest-light);--mdui-color-surface-container-low:var(--mdui-color-surface-container-low-light);--mdui-color-surface-container:var(--mdui-color-surface-container-light);--mdui-color-surface-container-high:var(--mdui-color-surface-container-high-light);--mdui-color-surface-container-highest:var(--mdui-color-surface-container-highest-light);--mdui-color-surface-variant:var(--mdui-color-surface-variant-light);--mdui-color-on-surface:var(--mdui-color-on-surface-light);--mdui-color-on-surface-variant:var(--mdui-color-on-surface-variant-light);--mdui-color-inverse-surface:var(--mdui-color-inverse-surface-light);--mdui-color-inverse-on-surface:var(--mdui-color-inverse-on-surface-light);--mdui-color-background:var(--mdui-color-background-light);--mdui-color-on-background:var(--mdui-color-on-background-light);--mdui-color-error:var(--mdui-color-error-light);--mdui-color-error-container:var(--mdui-color-error-container-light);--mdui-color-on-error:var(--mdui-color-on-error-light);--mdui-color-on-error-container:var(--mdui-color-on-error-container-light);--mdui-color-outline:var(--mdui-color-outline-light);--mdui-color-outline-variant:var(--mdui-color-outline-variant-light);--mdui-color-shadow:var(--mdui-color-shadow-light);--mdui-color-surface-tint-color:var(--mdui-color-surface-tint-color-light);--mdui-color-scrim:var(--mdui-color-scrim-light);color:rgb(var(--mdui-color-on-background));background-color:rgb(var(--mdui-color-background))}.mdui-theme-dark{color-scheme:dark;--mdui-color-primary:var(--mdui-color-primary-dark);--mdui-color-primary-container:var(--mdui-color-primary-container-dark);--mdui-color-on-primary:var(--mdui-color-on-primary-dark);--mdui-color-on-primary-container:var(--mdui-color-on-primary-container-dark);--mdui-color-inverse-primary:var(--mdui-color-inverse-primary-dark);--mdui-color-secondary:var(--mdui-color-secondary-dark);--mdui-color-secondary-container:var(--mdui-color-secondary-container-dark);--mdui-color-on-secondary:var(--mdui-color-on-secondary-dark);--mdui-color-on-secondary-container:var(--mdui-color-on-secondary-container-dark);--mdui-color-tertiary:var(--mdui-color-tertiary-dark);--mdui-color-tertiary-container:var(--mdui-color-tertiary-container-dark);--mdui-color-on-tertiary:var(--mdui-color-on-tertiary-dark);--mdui-color-on-tertiary-container:var(--mdui-color-on-tertiary-container-dark);--mdui-color-surface:var(--mdui-color-surface-dark);--mdui-color-surface-dim:var(--mdui-color-surface-dim-dark);--mdui-color-surface-bright:var(--mdui-color-surface-bright-dark);--mdui-color-surface-container-lowest:var(--mdui-color-surface-container-lowest-dark);--mdui-color-surface-container-low:var(--mdui-color-surface-container-low-dark);--mdui-color-surface-container:var(--mdui-color-surface-container-dark);--mdui-color-surface-container-high:var(--mdui-color-surface-container-high-dark);--mdui-color-surface-container-highest:var(--mdui-color-surface-container-highest-dark);--mdui-color-surface-variant:var(--mdui-color-surface-variant-dark);--mdui-color-on-surface:var(--mdui-color-on-surface-dark);--mdui-color-on-surface-variant:var(--mdui-color-on-surface-variant-dark);--mdui-color-inverse-surface:var(--mdui-color-inverse-surface-dark);--mdui-color-inverse-on-surface:var(--mdui-color-inverse-on-surface-dark);--mdui-color-background:var(--mdui-color-background-dark);--mdui-color-on-background:var(--mdui-color-on-background-dark);--mdui-color-error:var(--mdui-color-error-dark);--mdui-color-error-container:var(--mdui-color-error-container-dark);--mdui-color-on-error:var(--mdui-color-on-error-dark);--mdui-color-on-error-container:var(--mdui-color-on-error-container-dark);--mdui-color-outline:var(--mdui-color-outline-dark);--mdui-color-outline-variant:var(--mdui-color-outline-variant-dark);--mdui-color-shadow:var(--mdui-color-shadow-dark);--mdui-color-surface-tint-color:var(--mdui-color-surface-tint-color-dark);--mdui-color-scrim:var(--mdui-color-scrim-dark);color:rgb(var(--mdui-color-on-background));background-color:rgb(var(--mdui-color-background))}@media (prefers-color-scheme:dark){.mdui-theme-auto{color-scheme:dark;--mdui-color-primary:var(--mdui-color-primary-dark);--mdui-color-primary-container:var(--mdui-color-primary-container-dark);--mdui-color-on-primary:var(--mdui-color-on-primary-dark);--mdui-color-on-primary-container:var(--mdui-color-on-primary-container-dark);--mdui-color-inverse-primary:var(--mdui-color-inverse-primary-dark);--mdui-color-secondary:var(--mdui-color-secondary-dark);--mdui-color-secondary-container:var(--mdui-color-secondary-container-dark);--mdui-color-on-secondary:var(--mdui-color-on-secondary-dark);--mdui-color-on-secondary-container:var(--mdui-color-on-secondary-container-dark);--mdui-color-tertiary:var(--mdui-color-tertiary-dark);--mdui-color-tertiary-container:var(--mdui-color-tertiary-container-dark);--mdui-color-on-tertiary:var(--mdui-color-on-tertiary-dark);--mdui-color-on-tertiary-container:var(--mdui-color-on-tertiary-container-dark);--mdui-color-surface:var(--mdui-color-surface-dark);--mdui-color-surface-dim:var(--mdui-color-surface-dim-dark);--mdui-color-surface-bright:var(--mdui-color-surface-bright-dark);--mdui-color-surface-container-lowest:var(--mdui-color-surface-container-lowest-dark);--mdui-color-surface-container-low:var(--mdui-color-surface-container-low-dark);--mdui-color-surface-container:var(--mdui-color-surface-container-dark);--mdui-color-surface-container-high:var(--mdui-color-surface-container-high-dark);--mdui-color-surface-container-highest:var(--mdui-color-surface-container-highest-dark);--mdui-color-surface-variant:var(--mdui-color-surface-variant-dark);--mdui-color-on-surface:var(--mdui-color-on-surface-dark);--mdui-color-on-surface-variant:var(--mdui-color-on-surface-variant-dark);--mdui-color-inverse-surface:var(--mdui-color-inverse-surface-dark);--mdui-color-inverse-on-surface:var(--mdui-color-inverse-on-surface-dark);--mdui-color-background:var(--mdui-color-background-dark);--mdui-color-on-background:var(--mdui-color-on-background-dark);--mdui-color-error:var(--mdui-color-error-dark);--mdui-color-error-container:var(--mdui-color-error-container-dark);--mdui-color-on-error:var(--mdui-color-on-error-dark);--mdui-color-on-error-container:var(--mdui-color-on-error-container-dark);--mdui-color-outline:var(--mdui-color-outline-dark);--mdui-color-outline-variant:var(--mdui-color-outline-variant-dark);--mdui-color-shadow:var(--mdui-color-shadow-dark);--mdui-color-surface-tint-color:var(--mdui-color-surface-tint-color-dark);--mdui-color-scrim:var(--mdui-color-scrim-dark);color:rgb(var(--mdui-color-on-background));background-color:rgb(var(--mdui-color-background))}}:root{--mdui-elevation-level0:none;--mdui-elevation-level1:0 0.5px 1.5px 0 rgba(var(--mdui-color-shadow), 19%),0 0 1px 0 rgba(var(--mdui-color-shadow), 3.9%);--mdui-elevation-level2:0 0.85px 3px 0 rgba(var(--mdui-color-shadow), 19%),0 0.25px 1px 0 rgba(var(--mdui-color-shadow), 3.9%);--mdui-elevation-level3:0 1.25px 5px 0 rgba(var(--mdui-color-shadow), 19%),0 0.3333px 1.5px 0 rgba(var(--mdui-color-shadow), 3.9%);--mdui-elevation-level4:0 1.85px 6.25px 0 rgba(var(--mdui-color-shadow), 19%),0 0.5px 1.75px 0 rgba(var(--mdui-color-shadow), 3.9%);--mdui-elevation-level5:0 2.75px 9px 0 rgba(var(--mdui-color-shadow), 19%),0 0.25px 3px 0 rgba(var(--mdui-color-shadow), 3.9%)}:root{--mdui-motion-easing-linear:cubic-bezier(0, 0, 1, 1);--mdui-motion-easing-standard:cubic-bezier(0.2, 0, 0, 1);--mdui-motion-easing-standard-accelerate:cubic-bezier(0.3, 0, 1, 1);--mdui-motion-easing-standard-decelerate:cubic-bezier(0, 0, 0, 1);--mdui-motion-easing-emphasized:var(--mdui-motion-easing-standard);--mdui-motion-easing-emphasized-accelerate:cubic-bezier(0.3, 0, 0.8, 0.15);--mdui-motion-easing-emphasized-decelerate:cubic-bezier(0.05, 0.7, 0.1, 1);--mdui-motion-duration-short1:50ms;--mdui-motion-duration-short2:100ms;--mdui-motion-duration-short3:150ms;--mdui-motion-duration-short4:200ms;--mdui-motion-duration-medium1:250ms;--mdui-motion-duration-medium2:300ms;--mdui-motion-duration-medium3:350ms;--mdui-motion-duration-medium4:400ms;--mdui-motion-duration-long1:450ms;--mdui-motion-duration-long2:500ms;--mdui-motion-duration-long3:550ms;--mdui-motion-duration-long4:600ms;--mdui-motion-duration-extra-long1:700ms;--mdui-motion-duration-extra-long2:800ms;--mdui-motion-duration-extra-long3:900ms;--mdui-motion-duration-extra-long4:1000ms}.mdui-prose{line-height:1.75;word-wrap:break-word}.mdui-prose :first-child{margin-top:0}.mdui-prose :last-child{margin-bottom:0}.mdui-prose code,.mdui-prose kbd,.mdui-prose pre,.mdui-prose pre tt,.mdui-prose samp{font-family:Consolas,Courier,"Courier New",monospace}.mdui-prose caption{text-align:left}.mdui-prose [draggable=true],.mdui-prose [draggable]{cursor:move}.mdui-prose [draggable=false]{cursor:inherit}.mdui-prose dl,.mdui-prose form,.mdui-prose ol,.mdui-prose p,.mdui-prose ul{margin-top:1.25em;margin-bottom:1.25em}.mdui-prose a{text-decoration:none;outline:0;color:rgb(var(--mdui-color-primary))}.mdui-prose a:focus,.mdui-prose a:hover{border-bottom:.0625rem solid rgb(var(--mdui-color-primary))}.mdui-prose small{font-size:.875em}.mdui-prose strong{font-weight:600}.mdui-prose blockquote{margin:1.6em 2em;padding-left:1em;border-left:.25rem solid rgb(var(--mdui-color-surface-variant))}@media only screen and (max-width:599.98px){.mdui-prose blockquote{margin:1.6em 0}}.mdui-prose blockquote footer{font-size:86%;color:rgb(var(--mdui-color-on-surface-variant))}.mdui-prose mark{color:inherit;background-color:rgb(var(--mdui-color-secondary-container));border-bottom:.0625rem solid rgb(var(--mdui-color-secondary));margin:0 .375rem;padding:.125rem}.mdui-prose h1,.mdui-prose h2,.mdui-prose h3,.mdui-prose h4,.mdui-prose h5,.mdui-prose h6{font-weight:400}.mdui-prose h1 small,.mdui-prose h2 small,.mdui-prose h3 small,.mdui-prose h4 small,.mdui-prose h5 small,.mdui-prose h6 small{font-weight:inherit;font-size:65%;color:rgb(var(--mdui-color-on-surface-variant))}.mdui-prose h1 strong,.mdui-prose h2 strong,.mdui-prose h3 strong,.mdui-prose h4 strong,.mdui-prose h5 strong,.mdui-prose h6 strong{font-weight:600}.mdui-prose h1{font-size:2.5em;margin-top:0;margin-bottom:1.25em;line-height:1.1111}.mdui-prose h2{font-size:1.875em;margin-top:2.25em;margin-bottom:1.125em;line-height:1.3333}.mdui-prose h3{font-size:1.5em;margin-top:2em;margin-bottom:1em;line-height:1.6}.mdui-prose h4{font-size:1.25em;margin-top:1.875em;margin-bottom:.875em;line-height:1.5}.mdui-prose h2+*,.mdui-prose h3+*,.mdui-prose h4+*,.mdui-prose hr+*{margin-top:0}.mdui-prose code,.mdui-prose kbd{font-size:.875em;color:rgb(var(--mdui-color-on-surface-container));background-color:rgba(var(--mdui-color-surface-variant),.28);padding:.125rem .375rem;border-radius:var(--mdui-shape-corner-extra-small)}.mdui-prose kbd{font-size:.9em}.mdui-prose abbr[title]{text-decoration:none;cursor:help;border-bottom:.0625rem dotted rgb(var(--mdui-color-on-surface-variant))}.mdui-prose ins,.mdui-prose u{text-decoration:none;border-bottom:.0625rem solid rgb(var(--mdui-color-on-surface-variant))}.mdui-prose del{text-decoration:line-through}.mdui-prose hr{margin-top:3em;margin-bottom:3em;border:none;border-bottom:.0625rem solid rgb(var(--mdui-color-surface-variant))}.mdui-prose pre{margin-top:1.7143em;margin-bottom:1.7143em}.mdui-prose pre code{padding:.8571em 1.1429em;overflow-x:auto;-webkit-overflow-scrolling:touch;background-color:rgb(var(--mdui-color-surface-container));color:rgb(var(--mdui-color-on-surface-container));border-radius:var(--mdui-shape-corner-extra-small)}.mdui-prose ol,.mdui-prose ul{padding-left:1.625em}.mdui-prose ul{list-style-type:disc}.mdui-prose ol{list-style-type:decimal}.mdui-prose ol[type="A"]{list-style-type:upper-alpha}.mdui-prose ol[type="a"]{list-style-type:lower-alpha}.mdui-prose ol[type="I"]{list-style-type:upper-roman}.mdui-prose ol[type="i"]{list-style-type:lower-roman}.mdui-prose ol[type="1"]{list-style-type:decimal}.mdui-prose li{margin-top:.5em;margin-bottom:.5em}.mdui-prose ol>li,.mdui-prose ul>li{padding-left:.375em}.mdui-prose ol>li>p,.mdui-prose ul>li>p{margin-top:.75em;margin-bottom:.75em}.mdui-prose ol>li>:first-child,.mdui-prose ul>li>:first-child{margin-top:1.25em}.mdui-prose ol>li>:last-child,.mdui-prose ul>li>:last-child{margin-bottom:1.25em}.mdui-prose ol>li::marker{font-weight:400;color:rgb(var(--mdui-color-on-surface-variant))}.mdui-prose ul>li::marker{color:rgb(var(--mdui-color-on-surface-variant))}.mdui-prose ol ol,.mdui-prose ol ul,.mdui-prose ul ol,.mdui-prose ul ul{margin-top:.75em;margin-bottom:.75em}.mdui-prose fieldset,.mdui-prose img{border:none}.mdui-prose figure,.mdui-prose img,.mdui-prose video{margin-top:2em;margin-bottom:2em;max-width:100%}.mdui-prose figure>*{margin-top:0;margin-bottom:0}.mdui-prose figcaption{font-size:.875em;line-height:1.4286;margin-top:.8571em;color:rgb(var(--mdui-color-on-surface-variant))}.mdui-prose figcaption:empty::before{z-index:-1;cursor:text;content:attr(placeholder);color:rgb(var(--mdui-color-on-surface-variant))}.mdui-prose table{margin-top:2em;margin-bottom:2em;border:.0625rem solid rgb(var(--mdui-color-surface-variant));border-radius:var(--mdui-shape-corner-large)}.mdui-table{width:100%;overflow-x:auto;margin-top:2em;margin-bottom:2em;border:.0625rem solid rgb(var(--mdui-color-surface-variant));border-radius:var(--mdui-shape-corner-large)}.mdui-table table{margin-top:0;margin-bottom:0;border:none;border-radius:0}.mdui-prose table,.mdui-table table{width:100%;text-align:left;border-collapse:collapse;border-spacing:0}.mdui-prose td,.mdui-prose th,.mdui-table td,.mdui-table th{border-top:.0625rem solid rgb(var(--mdui-color-surface-variant))}.mdui-prose td:not(:first-child),.mdui-prose th:not(:first-child),.mdui-table td:not(:first-child),.mdui-table th:not(:first-child){border-left:.0625rem solid rgb(var(--mdui-color-surface-variant))}.mdui-prose td:not(:last-child),.mdui-prose th:not(:last-child),.mdui-table td:not(:last-child),.mdui-table th:not(:last-child){border-right:.0625rem solid rgb(var(--mdui-color-surface-variant))}.mdui-prose tfoot td,.mdui-prose tfoot th,.mdui-prose thead td,.mdui-prose thead th,.mdui-table tfoot td,.mdui-table tfoot th,.mdui-table thead td,.mdui-table thead th{position:relative;vertical-align:middle;padding:1.125rem 1rem;font-weight:var(--mdui-typescale-title-medium-weight);letter-spacing:var(--mdui-typescale-title-medium-tracking);line-height:var(--mdui-typescale-title-medium-line-height);color:rgb(var(--mdui-color-on-surface-variant));box-shadow:var(--mdui-elevation-level1)}.mdui-prose tbody td,.mdui-prose tbody th,.mdui-table tbody td,.mdui-table tbody th{padding:.875rem 1rem}.mdui-prose tbody th,.mdui-table tbody th{vertical-align:middle;font-weight:inherit}.mdui-prose tbody td,.mdui-table tbody td{vertical-align:baseline}.mdui-prose tbody:first-child tr:first-child td,.mdui-prose thead:first-child tr:first-child th,.mdui-table tbody:first-child tr:first-child td,.mdui-table thead:first-child tr:first-child th{border-top:0}:root{--mdui-shape-corner-none:0;--mdui-shape-corner-extra-small:0.25rem;--mdui-shape-corner-small:0.5rem;--mdui-shape-corner-medium:0.75rem;--mdui-shape-corner-large:1rem;--mdui-shape-corner-extra-large:1.75rem;--mdui-shape-corner-full:1000rem}:root{--mdui-state-layer-hover:0.08;--mdui-state-layer-focus:0.12;--mdui-state-layer-pressed:0.12;--mdui-state-layer-dragged:0.16}:root{--mdui-typescale-display-large-weight:400;--mdui-typescale-display-medium-weight:400;--mdui-typescale-display-small-weight:400;--mdui-typescale-display-large-line-height:4rem;--mdui-typescale-display-medium-line-height:3.25rem;--mdui-typescale-display-small-line-height:2.75rem;--mdui-typescale-display-large-size:3.5625rem;--mdui-typescale-display-medium-size:2.8125rem;--mdui-typescale-display-small-size:2.25rem;--mdui-typescale-display-large-tracking:0rem;--mdui-typescale-display-medium-tracking:0rem;--mdui-typescale-display-small-tracking:0rem;--mdui-typescale-headline-large-weight:400;--mdui-typescale-headline-medium-weight:400;--mdui-typescale-headline-small-weight:400;--mdui-typescale-headline-large-line-height:2.5rem;--mdui-typescale-headline-medium-line-height:2.25rem;--mdui-typescale-headline-small-line-height:2rem;--mdui-typescale-headline-large-size:2rem;--mdui-typescale-headline-medium-size:1.75rem;--mdui-typescale-headline-small-size:1.5rem;--mdui-typescale-headline-large-tracking:0rem;--mdui-typescale-headline-medium-tracking:0rem;--mdui-typescale-headline-small-tracking:0rem;--mdui-typescale-title-large-weight:400;--mdui-typescale-title-medium-weight:500;--mdui-typescale-title-small-weight:500;--mdui-typescale-title-large-line-height:1.75rem;--mdui-typescale-title-medium-line-height:1.5rem;--mdui-typescale-title-small-line-height:1.25rem;--mdui-typescale-title-large-size:1.375rem;--mdui-typescale-title-medium-size:1rem;--mdui-typescale-title-small-size:0.875rem;--mdui-typescale-title-large-tracking:0rem;--mdui-typescale-title-medium-tracking:0.009375rem;--mdui-typescale-title-small-tracking:0.00625rem;--mdui-typescale-label-large-weight:500;--mdui-typescale-label-medium-weight:500;--mdui-typescale-label-small-weight:500;--mdui-typescale-label-large-line-height:1.25rem;--mdui-typescale-label-medium-line-height:1rem;--mdui-typescale-label-small-line-height:0.375rem;--mdui-typescale-label-large-size:0.875rem;--mdui-typescale-label-medium-size:0.75rem;--mdui-typescale-label-small-size:0.6875rem;--mdui-typescale-label-large-tracking:0.00625rem;--mdui-typescale-label-medium-tracking:0.03125rem;--mdui-typescale-label-small-tracking:0.03125rem;--mdui-typescale-body-large-weight:400;--mdui-typescale-body-medium-weight:400;--mdui-typescale-body-small-weight:400;--mdui-typescale-body-large-line-height:1.5rem;--mdui-typescale-body-medium-line-height:1.25rem;--mdui-typescale-body-small-line-height:1rem;--mdui-typescale-body-large-size:1rem;--mdui-typescale-body-medium-size:0.875rem;--mdui-typescale-body-small-size:0.75rem;--mdui-typescale-body-large-tracking:0.009375rem;--mdui-typescale-body-medium-tracking:0.015625rem;--mdui-typescale-body-small-tracking:0.025rem}.mdui-lock-screen{overflow:hidden!important}`);
  addStyle(`@font-face {font-family: 'Material Icons';font-style: normal;font-weight: 400;src: url(${ICON_FONT_DATA_URL}) format('woff2');}.material-icons {font-family:'Material Icons';font-weight:normal;font-style:normal;font-size:24px;line-height:1;letter-spacing:normal;text-transform:none;display:inline-block;white-space:nowrap;word-wrap:normal;direction:ltr;-webkit-font-smoothing:antialiased;}`);

  // src/ui/styles.js
  var SEARCH_CLS = "cuel-bsearch";
  var UPDATE_DIALOG_CLS = "cuel-update-dialog";
  var EXT_DIALOG_CLS = "cuel-ext-dialog";
  var base = `
:root {
    --cuel-accent: #7b3db1;
    --cuel-link: #6536e8;
    --cuel-fg: rgba(0, 0, 0, 0.88);
    --cuel-fg-weak: rgba(0, 0, 0, 0.45);
    --cuel-line: rgba(0, 0, 0, 0.08);
    --cuel-bg: #fff;
    --cuel-radius: 24px;
    --cuel-radius-sm: 12px;
    --cuel-z-dialog: var(--z-index-modal, 1000);
    --cuel-z-search: 10000;
    --cuel-z-shop: 2398;
    --cuel-z-more-menu: 12000;
}

/* 居中浮层：更新弹窗 / 扩展信任弹窗 / KN 版本提醒共用 */
.cuel-dialog {
    box-sizing: border-box;
    pointer-events: auto;
    position: fixed;
    top: 0;
    right: 0;
    bottom: 0;
    left: 0;
    margin: auto;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    background: var(--cuel-bg);
    border-radius: var(--cuel-radius);
    color: var(--cuel-fg);
    font-size: 14px;
    z-index: calc(var(--cuel-z-dialog) + 10);
}
.cuel-dialog__close {
    position: absolute;
    top: 16px;
    right: 16px;
    display: flex;
    width: 24px;
    font-size: 24px;
    color: var(--T1, var(--cuel-fg));
    cursor: pointer;
}

/* 一条说明（更新日志 / 待安装扩展）：圆点 + 文案 */
.cuel-note {
    display: flex;
    margin-top: 10px;
}
.cuel-note__dot {
    font-size: 24px;
    margin-right: 10px;
    line-height: 0;
}
.cuel-note__text {
    color: #000;
    font-size: 16px;
    font-style: normal;
    font-weight: 400;
    line-height: 24px;
}
/* 更新日志的类型标签：新增 / 更新 / 修复 */
.cuel-note__tag {
    flex: 0 0 auto;
    height: 24px;
    padding: 0 8px;
    margin-right: 5px;
    border-radius: 10px;
    color: #fff;
    font-size: 14px;
    line-height: 24px;
}
.cuel-note__tag--new {
    background-color: green;
}
.cuel-note__tag--update {
    background-color: dodgerblue;
}
.cuel-note__tag--fix {
    background-color: orange;
}

/* KN 版本提醒：复刻宿主 KittenNVersion 弹窗，宿主类名负责内部排版，这里只定外框 */
.cuel-knver {
    width: 400px;
    height: 200px;
    z-index: var(--cuel-z-dialog);
}
`;
  var blockSearch = `
.${SEARCH_CLS} {
    position: fixed;
    z-index: var(--cuel-z-search);
    width: 300px;
    max-width: calc(100vw - 16px);
    display: flex;
    flex-direction: column;
    box-sizing: border-box;
    overflow: hidden;
    background: #ffffff;
    color: var(--cuel-fg);
    border: 1px solid var(--cuel-line);
    border-radius: var(--cuel-radius-sm);
    box-shadow: 0 8px 28px rgba(0, 0, 0, 0.16), 0 1px 3px rgba(0, 0, 0, 0.08);
    font-family: inherit;
    font-size: 14px;
    line-height: 1.4;
    text-align: left;
    direction: ltr;
    animation: ${SEARCH_CLS}-in 120ms ease-out;
}
@keyframes ${SEARCH_CLS}-in {
    from { opacity: 0; transform: translateY(-4px) scale(0.98); }
    to { opacity: 1; transform: none; }
}
.${SEARCH_CLS} * {
    box-sizing: border-box;
}
.${SEARCH_CLS}__head {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 12px;
    border-bottom: 1px solid rgba(0, 0, 0, 0.06);
}
.${SEARCH_CLS}__icon {
    flex: none;
    width: 16px;
    height: 16px;
    color: var(--cuel-fg-weak);
}
.${SEARCH_CLS}__input {
    flex: 1;
    min-width: 0;
    padding: 0;
    border: 0;
    outline: 0;
    background: transparent;
    font: inherit;
    color: var(--cuel-fg);
}
.${SEARCH_CLS}__input::placeholder {
    color: rgba(0, 0, 0, 0.4);
}
.${SEARCH_CLS}__count {
    flex: none;
    font-size: 12px;
    color: var(--cuel-fg-weak);
}
.${SEARCH_CLS}__list {
    max-height: 340px;
    padding: 4px;
    overflow-y: auto;
    overscroll-behavior: contain;
    -webkit-overflow-scrolling: touch;
}
.${SEARCH_CLS}__list::-webkit-scrollbar {
    width: 6px;
}
.${SEARCH_CLS}__list::-webkit-scrollbar-thumb {
    border-radius: 3px;
    background: rgba(0, 0, 0, 0.16);
}
.${SEARCH_CLS}__item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 6px 8px;
    border-radius: 8px;
    cursor: pointer;
}
.${SEARCH_CLS}__item.is-active {
    background: rgba(123, 61, 177, 0.1);
    box-shadow: inset 0 0 0 1px rgba(123, 61, 177, 0.18);
}
.${SEARCH_CLS}__thumb {
    flex: none;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 118px;
    height: 36px;
}
.${SEARCH_CLS}__thumb svg,
.${SEARCH_CLS}__thumb img {
    display: block;
    max-width: 118px;
    max-height: 36px;
    width: auto;
    height: auto;
    -webkit-user-drag: none;
}
.${SEARCH_CLS}__thumb svg.${SEARCH_CLS}__thumb--tall,
.${SEARCH_CLS}__thumb img.${SEARCH_CLS}__thumb--tall {
    width: 118px;
    height: 36px;
    max-width: 118px;
    max-height: 36px;
}
.${SEARCH_CLS}__thumb--empty {
    width: 36px;
    height: 10px;
    border-radius: 5px;
    background: rgba(0, 0, 0, 0.06);
}
.${SEARCH_CLS}__label {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
    color: inherit;
}
.${SEARCH_CLS}__label b {
    font-weight: 600;
    color: var(--cuel-accent);
}
.${SEARCH_CLS}__foot {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 7px 12px;
    border-top: 1px solid rgba(0, 0, 0, 0.06);
    font-size: 11px;
    color: var(--cuel-fg-weak);
}
.${SEARCH_CLS}__foot kbd {
    font: inherit;
    padding: 0 4px;
    border: 1px solid var(--cuel-line);
    border-radius: 4px;
    background: rgba(0, 0, 0, 0.04);
    color: rgba(0, 0, 0, 0.65);
}
.${SEARCH_CLS}__hint {
    padding: 22px 12px;
    text-align: center;
    color: var(--cuel-fg-weak);
}
.${SEARCH_CLS}__hint--inline {
    padding: 8px 8px 2px;
    margin-bottom: 2px;
    text-align: left;
    font-size: 12px;
    border-bottom: 1px dashed rgba(0, 0, 0, 0.06);
}
`;
  var updateDialog = `
.${UPDATE_DIALOG_CLS} {
    width: 70vw;
    height: 450px;
    min-width: 300px;
    max-height: 80vh;
}
.${UPDATE_DIALOG_CLS}__body {
    display: flex;
    flex-direction: row;
    overflow: hidden;
}
.${UPDATE_DIALOG_CLS}__banner {
    flex: none;
    width: 340px;
    height: 450px;
}
.${UPDATE_DIALOG_CLS}__banner img {
    display: block;
    width: 100%;
    height: 450px;
    max-width: 100%;
    object-fit: cover;
}
.${UPDATE_DIALOG_CLS}__main {
    display: flex;
    flex-direction: column;
    justify-content: flex-start;
    width: calc(100% - 400px);
    margin: 24px;
}
.${UPDATE_DIALOG_CLS}__title {
    color: #000;
    font-size: 20px;
    letter-spacing: 2px;
    margin-bottom: 16px;
}
.${UPDATE_DIALOG_CLS}__desc {
    overflow: scroll;
}
/* 窄屏：隐藏横幅，正文占满（原实现是 resize 监听，这里交给媒体查询） */
@media (max-width: 700px) {
    .${UPDATE_DIALOG_CLS}__banner {
        display: none;
    }
    .${UPDATE_DIALOG_CLS}__main {
        width: calc(100% - 60px);
    }
}
`;
  var extDialog = `
.${EXT_DIALOG_CLS} {
    width: 50vw;
    height: 50vh;
    z-index: var(--cuel-z-dialog);
}
.${EXT_DIALOG_CLS}__main {
    display: flex;
    flex-direction: column;
    margin: 24px;
}
.${EXT_DIALOG_CLS}__title {
    color: #000;
    font-size: 20px;
    letter-spacing: 2px;
    margin-bottom: 16px;
}
.${EXT_DIALOG_CLS}__warn {
    color: red;
}
.${EXT_DIALOG_CLS}__list {
    height: 220px;
    padding-right: 24px;
    overflow-y: scroll;
}
.${EXT_DIALOG_CLS}__foot {
    position: absolute;
    right: 0;
    margin-right: 30px;
    font-size: 16px;
}
.${EXT_DIALOG_CLS}__foot--ok {
    bottom: 70px;
}
.${EXT_DIALOG_CLS}__foot--why {
    bottom: 30px;
}
.${EXT_DIALOG_CLS}__link {
    font-size: 16px;
    color: var(--cuel-link);
    cursor: pointer;
}
`;
  var shop = `
.cuel-shop {
    z-index: var(--cuel-z-shop);
}
/* 打开前保持隐藏；打开由 extShop() 加 is-open 类 */
.cuel-shop:not(.is-open) {
    display: none;
}
.cuel-shop__loading {
    position: absolute;
    top: calc(50% - 20px);
    left: calc(50% - 20px);
    z-index: calc(var(--cuel-z-shop) + 1);
    display: none;
}
.cuel-shop__loading.is-loading {
    display: block;
}
.cuel-shop__bar {
    position: absolute;
    left: 80px;
    padding: 15px;
}
.cuel-shop__rail {
    position: absolute;
    top: 0;
    left: 0;
}
.cuel-shop__cards {
    position: absolute;
    top: 64px;
    left: 100px;
    width: calc(100vw - 120px);
    max-height: calc(100vh - 120px);
    overflow-y: auto;
}
.cuel-shop__ok {
    position: absolute;
    bottom: 25px;
    right: 25px;
}
.cuel-shop__card {
    width: max(24vw, 250px);
    height: max(24vh, 150px);
    padding: 15px;
    margin: 8px;
}
.cuel-shop__card h3 {
    margin: 5px 0;
}
.cuel-shop__card p {
    font-size: 1rem;
}
.cuel-shop__card-check {
    position: absolute;
    bottom: 5px;
    right: 5px;
}
.cuel-shop__card.is-hidden {
    display: none;
}
`;
  var workConfig = `
.cuel-work-config__body {
    width: min(78vw, 380px);
    max-height: 60vh;
    padding: 2px 0;
    overflow-y: auto;
}
.cuel-work-config__section + .cuel-work-config__section {
    margin-top: 16px;
    padding-top: 12px;
    border-top: 1px solid var(--cuel-line);
}
.cuel-work-config__section-title {
    margin-bottom: 4px;
    font-size: 13px;
    font-weight: 500;
    line-height: 20px;
    color: var(--cuel-fg-weak);
    letter-spacing: 0.04em;
}
.cuel-work-config__row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    min-height: 48px;
    padding: 4px 0;
}
.cuel-work-config__label {
    flex: 1 1 auto;
    min-width: 0;
    font-size: 14px;
    line-height: 1.35;
    color: var(--cuel-fg);
}
.cuel-work-config__control {
    flex: 0 0 auto;
    display: flex;
    align-items: center;
    gap: 10px;
}
.cuel-work-config__number {
    width: 110px;
}
.cuel-work-config__actions {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 8px;
    width: 100%;
}
`;
  var moreMenu = `
.cuel-more-menu {
    position: fixed;
    inset: 0;
    z-index: var(--cuel-z-more-menu, 12000);
    display: none;
    pointer-events: auto;
}
.cuel-more-menu.is-open {
    display: block;
}
.cuel-more-menu__mask {
    position: absolute;
    inset: 0;
    background: rgba(0, 0, 0, 0.45);
}
.cuel-more-menu__bar {
    position: relative;
    display: flex;
    align-items: center;
    gap: 10px;
    box-sizing: border-box;
    width: 100%;
    min-height: 56px;
    padding: 10px 12px;
    overflow-x: auto;
    overflow-y: hidden;
    background: #6536e8;
    color: #fff;
    font-family: inherit;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;
}
.cuel-more-menu__bar::-webkit-scrollbar {
    display: none;
}
.cuel-more-menu__item {
    flex: 0 0 auto;
    display: flex;
    align-items: center;
    gap: 6px;
    height: 36px;
    padding: 0 14px;
    border-radius: 10px;
    background: rgba(255, 255, 255, 0.16);
    color: #fff;
    font-size: 16px;
    font-weight: 500;
    line-height: 1;
    white-space: nowrap;
    cursor: pointer;
    user-select: none;
    -webkit-tap-highlight-color: transparent;
}
.cuel-more-menu__item:active {
    background: rgba(255, 255, 255, 0.26);
}
.cuel-more-menu__icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex: 0 0 auto;
    width: 20px;
    height: 20px;
    font-size: 20px;
    line-height: 0;
}
.cuel-more-menu__icon svg {
    display: block;
    width: 100%;
    height: 100%;
}
.cuel-more-menu__label {
    display: inline-block;
}
`;
  var toast = `
/* 图标 sprite 宿主：不占位、不可见 */
.cuel-icon-sprite {position: absolute;overflow: hidden;}
/* 单条提示的外层容器：抵消 .ant-message 的 fixed，交给宿主的容器负责定位 */
.cuel-toast-item {position: static;}
.ant-message {font-feature-settings: "tnum","tnum";box-sizing: border-box;color: rgba(0,0,0,.85);font-size: 14px;font-variant: tabular-nums;left: 0;line-height: 1.5715;list-style: none;margin: 0;padding: 0;pointer-events: none;position: fixed;top: 8px;width: 100%;z-index: 1010}.ant-message-notice {padding: 8px;text-align: center}.ant-message-notice-content {background: #fff;border-radius: 2px;box-shadow: 0 3px 6px -4px rgba(0,0,0,.12),0 6px 16px 0 rgba(0,0,0,.08),0 9px 28px 8px rgba(0,0,0,.05);display: inline-block;padding: 10px 16px;pointer-events: all; border-radius: 12px;}.ant-message-success .anticon {color: #52c41a}.ant-message-error .anticon {color: #ff4d4f}.ant-message-warning .anticon {color: #faad14}.ant-message-info .anticon,.ant-message-loading .anticon {color: #1890ff}.ant-message .anticon {font-size: 16px;margin-right: 8px;position: relative;top: 1px}.ant-message-notice.ant-move-up-leave.ant-move-up-leave-active {animation-duration: .3s;animation-name: MessageMoveOut}@keyframes MessageMoveOut {0% {max-height: 150px;opacity: 1;padding: 8px}to {max-height: 0;opacity: 0;padding: 0}}.ant-message-rtl,.ant-message-rtl span {direction: rtl}.ant-message-rtl .anticon {margin-left: 8px;margin-right: 0}.IconFont_wrapper__FPeRA {-webkit-font-smoothing: antialiased;color: inherit;display: inline-block;font-style: normal;line-height: 0;text-align: center;text-rendering: optimizeLegibility;text-transform: none;vertical-align: -.125em; font-size: 24px;}
`;
  var fixes = `
/* Kitten3：扩展分类名文字色 */
.${SCRIPT_NAME}_extLabel text,
#workspace > div > svg.blocklyFlyout > g > g.blocklyBlockCanvas > g.blocklyFlyoutButton > text {
    fill: #8793b3;
    height: 12px;
    font-weight: 500;
    line-height: 12px;
    white-space: nowrap;
}
/* KittenN：扩展导入菜单项 hover */
li.cuel-ext-import-btn:hover {
    background-color: var(--B2) !important;
}
/* KittenN：下拉框描边修正（原来显示成实心白块） */
g.blocklyEditable.blocklyFieldDropdown > rect {
    stroke-width: 1;
    fill: rgb(255, 255, 255);
    fill-opacity: 0.1;
    stroke: rgb(0, 0, 0);
    stroke-opacity: 0.1;
}
/* Kitten4：扩展菜单项内容容器（原为内联 display:flex） */
.cuel-menu-item-wrap {
    display: flex;
}
/* KittenN：扩展分类标题里的分隔点与类型名（宿主 TitleButton 排版内） */
.cuel-ext-title__sep {
    color: rgb(192, 202, 230);
}
.cuel-ext-title__type {
    color: rgb(192, 202, 230);
    margin-top: 0;
    font-size: 12px;
}
/* TurboWarp 扩展分类：不用图标，改为扩展名文字（窄工具栏内折行显示） */
[id^="ext_TW_"] .blocklyTreeIcon {
    display: none;
}
[id^="ext_TW_"] .blocklyTreeLabel {
    font-size: 10px;
    line-height: 1.15;
    text-align: center;
    word-break: break-all;
    max-height: 44px;
    overflow: hidden;
}
`;
  var knn = `
.cuel-knn-menu {position: relative;display: inline-flex;align-items: center;height: var(--header-height, 52px);flex-shrink: 0;}
.cuel-knn-menu__trigger svg {display: block;width: 24px;height: 24px;flex-shrink: 0;}
.cuel-knn-menu__dropdown.kn-menu {position: absolute;top: calc(100% + 2px);left: -4px;display: none;min-width: 168px;max-width: 260px;background: var(--B1, #f5f9ff);color: var(--T3, #51628c);box-shadow: var(--S2, 0 2px 8px rgba(41, 36, 99, 0.25));border-radius: 8px;padding: 6px 0;z-index: calc(var(--z-menu, 200) + 20);font-family: var(--kn-font-sans, inherit);outline: none;overflow: visible;}
.cuel-knn-menu.is-open .cuel-knn-menu__dropdown {display: block;}
.cuel-knn-menu__dropdown .kn-menu__list {max-height: calc(100vh - 80px);}
.cuel-knn-menu__item {width: 100%;}
.cuel-knn-menu__item .kn-menu__item-main {gap: 12px;}
.cuel-knn-menu__icon {display: inline-flex;align-items: center;justify-content: center;flex-shrink: 0;width: 18px;height: 18px;color: inherit;}
.cuel-knn-menu__icon svg {display: block;width: 18px;height: 18px;}
.cuel-knn-menu__proxy {display: none !important;}
`;
  var CHUNKS = { base, blockSearch, updateDialog, extDialog, shop, workConfig, moreMenu, toast, fixes, knn };
  var DEFAULT_CHUNKS = ["base", "blockSearch", "updateDialog", "extDialog", "shop", "fixes"];
  var injected = /* @__PURE__ */ new Set();
  function ensureStyles(...names) {
    const list = names.length ? names : DEFAULT_CHUNKS;
    const pending3 = [];
    for (const name of list) {
      if (injected.has(name) || !CHUNKS[name]) continue;
      injected.add(name);
      pending3.push(CHUNKS[name]);
    }
    if (pending3.length) addStyle(pending3.join("\n"));
  }
  function injectStyle(css) {
    addStyle(css);
  }
  function kitten3CategoryStyle(ext) {
    return `.blocklyToolboxDiv [role="treeitem"][category-name="${ext?.title}"] .blocklyTreeIcon {
    background: url(${ext?.icon?.normal});width:24px;height:24px;background-size:contain;}
    .blocklyToolboxDiv [role="treeitem"][category-name="${ext?.title}"][aria-selected="true"] .blocklyTreeIcon {
    background: url(${ext?.icon?.selected});width:24px;height:24px;background-size:contain;}`;
  }

  // src/core/store.js
  var kn = {};
  window.kn = kn;
  var exts = {};
  var extBlockFunc = {};
  function isTurboWarpExt(id) {
    return !!(exts[id] && exts[id]._turbowarp) || String(id).startsWith("TW_");
  }
  var webpackReq;
  function setWebpackReq(v) {
    webpackReq = v;
  }
  var heart;
  function setHeart(v) {
    heart = v;
  }

  // src/ui/toast.js
  if (![ENV.KN, ENV.KN_PLAYER].includes(env)) (async () => {
    await getElement("body");
    ensureStyles("toast");
    document.body.insertAdjacentHTML("afterbegin", `<svg class="cuel-icon-sprite" aria-hidden="true" width="0" height="0"><symbol id="icn_success" viewBox="0 0 1024 1024"><path d="M512 85.333333c235.648 0 426.666667 191.018667 426.666667 426.666667s-191.018667 426.666667-426.666667 426.666667S85.333333 747.648 85.333333 512 276.352 85.333333 512 85.333333z" fill="#25CC7D" p-id="3769"></path><path d="M753.066667 351.573333a42.666667 42.666667 0 0 1 7.893333 55.893334l-3.242667 4.266666-256 298.666667-0.768 0.810667-0.938666 1.152a42.624 42.624 0 0 1-1.152 1.152l2.858666-3.072a43.008 43.008 0 0 1-27.648 14.634666 42.837333 42.837333 0 0 1-25.856-5.333333l-1.408-0.853333-1.962666-1.28-1.109334-0.810667-170.666666-128a42.666667 42.666667 0 0 1 46.72-71.210667l4.48 2.944 138.666666 103.978667 229.973334-268.288a42.666667 42.666667 0 0 1 60.16-4.608z" fill="#FFFFFF" p-id="3770"></path></symbol><symbol id="icn_warn" viewBox="0 0 1024 1024"><path d="M585.813333 191.573333l321.365334 555.008a85.333333 85.333333 0 0 1-73.813334 128.085334H190.634667a85.333333 85.333333 0 0 1-73.856-128.085334L438.144 191.573333a85.333333 85.333333 0 0 1 147.712 0z" fill="#FFB029" p-id="3935"></path><path d="M498.346667 648.533333a1462.357333 1462.357333 0 0 0-14.378667-96.085333 1128.96 1128.96 0 0 0-6.698667-33.536c-2.048-9.344-3.84-18.133333-5.376-26.410667a302.933333 302.933333 0 0 1-3.669333-25.173333c-0.853333-8.576-1.28-18.602667-1.28-30.08 0-10.282667 1.322667-19.541333 4.053333-27.733333 2.730667-8.106667 6.4-15.104 10.922667-20.821334 4.608-5.76 9.728-10.112 15.488-13.141333a36.992 36.992 0 0 1 17.322667-4.522667 37.546667 37.546667 0 0 1 17.664 4.522667c5.717333 2.986667 10.837333 7.381333 15.317333 13.141333 4.48 5.717333 8.064 12.672 10.794667 20.864 2.730667 8.149333 4.096 17.408 4.096 27.690667a299.605333 299.605333 0 0 1-4.821334 55.253333c-1.450667 8.277333-3.2 17.066667-5.248 26.453334-2.048 9.301333-4.266667 20.48-6.741333 33.493333-2.389333 13.056-4.992 28.458667-7.68 46.250667a1718.613333 1718.613333 0 0 0-6.442667 49.834666 16.725333 16.725333 0 0 1-16.64 14.762667 16.810667 16.810667 0 0 1-16.682666-14.762667z m-23.552 85.632c0-5.461333 1.024-10.666667 3.072-15.616a37.76 37.76 0 0 1 8.576-12.8c3.712-3.626667 7.936-6.485333 12.714666-8.618666a37.674667 37.674667 0 0 1 15.573334-3.2 40.789333 40.789333 0 0 1 28.714666 11.818666 40.789333 40.789333 0 0 1 11.861334 28.416 38.656 38.656 0 0 1-11.818667 28.288 41.344 41.344 0 0 1-28.714667 11.392 39.210667 39.210667 0 0 1-15.616-3.072 42.794667 42.794667 0 0 1-12.714666-8.32 36.565333 36.565333 0 0 1-8.576-12.544 40.277333 40.277333 0 0 1-3.072-15.744z" fill="#FFFFFF" p-id="3936"></path></symbol><symbol id="icn_error" viewBox="0 0 1024 1024"><path d="M512 85.333333c235.648 0 426.666667 191.018667 426.666667 426.666667s-191.018667 426.666667-426.666667 426.666667S85.333333 747.648 85.333333 512 276.352 85.333333 512 85.333333z" fill="#F26B5C" p-id="4131"></path><path d="M703.744 334.634667a42.666667 42.666667 0 0 1 3.968 56.32l-3.541333 4.010666-132.309334 136.96 137.642667 132.949334a42.666667 42.666667 0 0 1-55.893333 64.256l-4.010667-3.498667-137.002667-132.309333-132.906666 137.642666a42.666667 42.666667 0 0 1-64.256-55.893333l3.498666-4.010667 132.266667-137.002666L313.6 401.152a42.666667 42.666667 0 0 1 55.893333-64.256l4.010667 3.498667 136.96 132.266666 132.949333-137.6a42.666667 42.666667 0 0 1 60.330667-0.426666z" fill="#FFFFFF" p-id="4132"></path></symbol></svg>`);
  })();
  async function knNewToast(text, icon = "", timeoutOrConfirmText = 5e3, confirmCallback = null) {
    if (text.includes("\n")) {
      text.split("\n").forEach((t) => knNewToast(t, icon, timeoutOrConfirmText, confirmCallback));
      return;
    }
    let confirmText = null, timeout = -1;
    if (typeof timeoutOrConfirmText === "string") confirmText = timeoutOrConfirmText;
    if (typeof timeoutOrConfirmText === "number") timeout = timeoutOrConfirmText;
    const id = Math.random().toString(36).substring(7);
    if (!document.querySelector("div > div.ant-message > div")) document.body.insertAdjacentHTML("afterbegin", `<div><div class="ant-message"><div></div>`);
    const container = document.querySelector("div > div.ant-message > div");
    container.insertAdjacentHTML("beforeend", `<div class="${SCRIPT_NAME}_${id} cuel-toast-item ant-message"><div><div><div class="ant-message-notice Toast_toastPcWrapper__G3ndh"><div class="ant-message-notice-content"><div class="ant-message-custom-content"><i class="IconFont_wrapper__FPeRA Toast_icon__WIkl9"><svg width="1em" height="1em" fill="currentColor" aria-hidden="true" focusable="false"><use xlink:href="#${icon}"></use></svg></i><span>${text}${confirmText && confirmCallback ? `　<a>${confirmText}</a>` : ""}</span></div></div></div></div></div></div>`);
    const message = container.querySelector(`div.${SCRIPT_NAME}_${id}.ant-message`);
    if (timeout !== -1)
      setTimeout(() => {
        message.remove();
      }, timeout);
    if (confirmText && confirmCallback)
      message.querySelector("a").addEventListener("click", () => {
        confirmCallback();
        message.remove();
      });
  }

  // src/adapters/base.js
  var Adapter = class {
    /**
     * 捕获宿主 webpack require 函数。
     * @returns {Promise<boolean>} 是否成功
     */
    async getWebpackReq() {
      return false;
    }
    /**
     * 获取 heart 核心运行时对象。
     * @returns {Promise<boolean>} 是否成功
     */
    async getHeart() {
      return false;
    }
    /**
     * 注册扩展积木的 domain function。默认实现对应旧 KN / BN 的 registry 结构
     * （heart.registry.domain_function[name] 等）；KN Next 等新宿主由 adapter 覆写。
     * @param {any} stillHeart adapter 眼中的 heart 对象
     * @param {string} name 积木 type
     * @param {Function} func 解释器函数
     */
    registerDomainFunction(stillHeart, name, func) {
      const registry2 = stillHeart?.registry;
      if (!registry2) return;
      registry2.domain_function[name] = func;
      registry2.domain_function_list.push(func);
      registry2.domain_function_index[name] = registry2.domain_function_types.push(name) - 1;
    }
    /**
     * 注册扩展事件对应的 action 与 responder。默认实现对应旧 KN / BN 结构。
     * @param {any} stillHeart adapter 眼中的 heart 对象
     * @param {string} id 事件积木 type
     * @param {Function} triggerFunction 旧宿主 responder 上的调试回调
     */
    registerAction(stillHeart, id, triggerFunction) {
      const registry2 = stillHeart?.registry;
      if (!registry2) return;
      registry2.register_action_type({ namespace: "", id });
      registry2.register({
        namespace: "",
        id,
        respond: {
          to_action: { namespace: "", id },
          type: "action",
          async: false,
          entity_specific: false,
          trigger_function: triggerFunction
        }
      });
    }
    /**
     * 通知宿主侧积木目录（如 KN Next 的 blocks.get 校验）登记扩展积木定义。
     * @param {any} ext 扩展对象（含 _blocks / events）
     */
    registerHostBlocks(ext) {
    }
    /**
     * 宿主的 host 积木目录是否需要额外清理（扩展卸载时调用）。
     * @param {string} extType 扩展 type
     */
    unregisterHostBlocks(extType) {
    }
    /**
     * 宿主是否有旧版 run_mgr（OptiCompiler / ConfigApi）。KN Next 的 RuntimeManager 直接管理运行时，
     * main.js 里针对 run_mgr 的编译器注入 / send_action 包装需要据此跳过。
     * @returns {boolean}
     */
    supportsRunManager() {
      return true;
    }
    /**
     * 扩展是否需要在宿主运行时内注册（保留旧 host 需要的编译器注入标记）。
     * @returns {boolean}
     */
    needsCompilerInjection() {
      return true;
    }
    /**
     * 保存/加载作品时改写 fetch 请求（KN Next 的扩展数据走 fetch JSON，而不是 XHR/七牛）。
     * @param {{url: string, method: string, bodyText: string|null, getWorkExtPayload: () => any, error: Function}} ctx
     * @returns {Promise<{body?: string}|undefined>|{body?: string}|undefined}
     */
    prepareFetchRequest(ctx) {
      return void 0;
    }
    /**
     * 处理 fetch 响应（from KNN 的扩展数据恢复等）。
     * @param {{url: string, method: string, response: Response, installWorkExtData: Function, error: Function}} ctx
     * @returns {Promise<Response|undefined>|Response|undefined}
     */
    handleFetchResponse(ctx) {
      return void 0;
    }
    /**
     * 刷新 Blockly 工具箱（挂载扩展分类节点）。
     */
    async reloadToolbox() {
    }
    /**
     * 宿主是否有积木编辑区（Blockly）。网页播放器没有编辑区，
     * 扩展安装时跳过积木定义与工具箱生成，只保留运行时注册。
     * @returns {boolean}
     */
    hasBlockEditor() {
      return true;
    }
    /**
     * 向宿主菜单注入一个按钮。
     * @param {string} text 按钮文字
     * @returns {Promise<Element|undefined>} 按钮元素
     */
    async addMenuButton(text) {
      return void 0;
    }
    /**
     * 拦截并改写 XHR 请求（保存/加载作品时注入扩展数据）。
     * @param {Object} ctx { url, body, originalSend, thisArg, xhr }
     * @returns {*} 若返回特殊标记则跳过默认发送
     */
    interceptXhr(ctx) {
      return void 0;
    }
    /**
     * 应用宿主特定的样式/行为修复。
     */
    applyFix() {
    }
    /**
     * 扩展安装完成后的宿主钩子（例如清理已缓存的编译结果，让新注册的扩展积木生效）。
     */
    onExtInstalled() {
    }
    /**
     * 获取某个 entity 的舞台目标对象（KN/KN Player）。
     * @param {string} entityId
     * @returns {*}
     */
    getStageTarget(entityId) {
      return void 0;
    }
    /**
     * 尝试触发宿主「运行 / 播放」入口（作品配置「自动运行」使用）。
     * @returns {boolean} 是否已触发
     */
    autoRun() {
      return false;
    }
  };
  function clickFirstSelector(selectors) {
    for (const selector of selectors) {
      try {
        const el = document.querySelector(selector);
        if (el) {
          el.click();
          return true;
        }
      } catch (e) {
      }
    }
    return false;
  }
  function tapFirstSelector(selectors) {
    for (const selector of selectors) {
      try {
        const el = document.querySelector(selector);
        if (!el) continue;
        try {
          el.dispatchEvent(new Event("touchstart", { bubbles: true, cancelable: true }));
        } catch (e) {
        }
        el.click();
        return true;
      } catch (e) {
      }
    }
    return false;
  }

  // src/adapters/kitten.js
  var KittenAdapter = class extends Adapter {
    async getWebpackReq() {
      if (window.__req && typeof window.__req.c === "object") {
        setWebpackReq(window.__req);
        log("复用已有 window.__req");
        return true;
      }
      const reqGetter1 = (module, exports, __webpack_require__) => {
        window.__req = __webpack_require__;
        setWebpackReq(__webpack_require__);
        log("已捕获 __webpack_require__");
      };
      if (!window.webpackJsonp || typeof window.webpackJsonp.push !== "function") {
        error("webpackJsonp 不可用，无法注入");
        return false;
      }
      window.webpackJsonp.push([["__require_getter__"], { __require_getter__: reqGetter1 }, [["__require_getter__"]]]);
      while (!webpackReq) await new Promise((resolve) => requestAnimationFrame(resolve));
      return true;
    }
    async getHeart() {
      for (const id of Object.keys(webpackReq.c)) {
        const cacheEntry = webpackReq.c[id];
        const exportsValue = cacheEntry?.exports;
        const candidateRecord = isRecord(exportsValue) ? exportsValue : null;
        const candidates = [exportsValue, candidateRecord?.default, candidateRecord?.i, candidateRecord?.a, candidateRecord?.b, candidateRecord?.c];
        for (const candidate of candidates) {
          if (isRecord(candidate) && typeof candidate.get_heart === "function") {
            while (!heart) {
              await new Promise((resolve) => requestAnimationFrame(resolve));
              try {
                setHeart(candidate.get_heart());
              } catch (e) {
              }
            }
            return true;
          }
        }
      }
      return false;
    }
    async reloadToolbox() {
      const workspace = await getWorkspace();
      let tree = workspace.options.languageTree.cloneNode(true);
      while (tree.querySelector('[name="Loading"]')) {
        tree = workspace.options.languageTree.cloneNode(true);
        await new Promise((resolve) => requestAnimationFrame(resolve));
      }
      Object.keys(exts).forEach((id) => {
        tree.querySelector(`[data-ext-id="${id}"]`)?.remove();
        const category = textToXml(`<category data-ext-id="${id}" name="${exts[id]?.title}" colour="${exts[id]?.color}"></category>`);
        exts[id]?._toolboxXmls.forEach((xml) => category.appendChild(xml));
        tree.appendChild(category);
      });
      workspace.options.languageTree = tree;
      workspace.update_toolbox(tree);
      const treeRoot = await getElement("#workspace > div > div > div.blocklyTreeRoot");
      treeRoot.childNodes.forEach((node) => {
        const name = node.querySelector("span.blocklyTreeLabel")?.innerText;
        node.setAttribute("category-name", name);
      });
    }
    async addMenuButton(text) {
      const menu = await getElement("#kitten_main_container > header > div.header_right--pB91K > div.header-btn--2q2v7.prevent-active--2Bf7o > div.header-dropdown--xv3Ao");
      const button = document.createElement("div");
      button.className = "header-dropdown-item--2_TNh";
      button.innerText = text;
      menu.appendChild(button);
      return button;
    }
    applyFix() {
      ensureStyles("fixes");
    }
    autoRun() {
      return clickFirstSelector(["#btn_trigger", '[class*="btn-start-wrap"] [data-report-click]']);
    }
  };
  var kitten = new KittenAdapter();

  // src/adapters/kittenPlayer.js
  var KittenPlayerAdapter = class extends KittenAdapter {
    hasBlockEditor() {
      return false;
    }
    onExtInstalled() {
      try {
        const runMgr = (heart.runtime_manager || heart.get_runtime_manager?.())?.run_mgr;
        runMgr?.orf?.program_cache?.clear?.();
      } catch (e) {
      }
    }
    async reloadToolbox() {
    }
    async addMenuButton(text) {
      return void 0;
    }
    applyFix() {
    }
    autoRun() {
      return tapFirstSelector([".CUI-player-cover-play-btn", "#playerStart"]);
    }
  };
  var kittenPlayer = new KittenPlayerAdapter();

  // src/adapters/kitten4.js
  var Kitten4Adapter = class extends KittenAdapter {
    async reloadToolbox() {
      const workspace = await getWorkspace();
      Object.keys(exts).forEach((id) => {
        workspace.toolbox_.children_.find((e) => e.name_ == "ext_" + id)?.dispose();
        if (!exts[id]?._toolboxXmls) return;
        const iconSize = "24px";
        const blocks = exts[id]?._toolboxXmls;
        const node = {
          text: exts[id]?.title,
          name: "ext_" + id,
          blocks
        };
        if (!isTurboWarpExt(id)) {
          node.icon = { html: `<img src="${exts[id]?.icon?.normal}" draggable="false" style="height:${iconSize};width:${iconSize};">` };
        }
        workspace.toolbox_.add(workspace.toolbox_.new_node(node));
      });
    }
    async addMenuButton(text) {
      const menu = await getElement("#header-setting-btn > div.CUI-menu-menu");
      const button = document.createElement("div");
      button.className = "CUI-menu-menu-item CUI-menu-bg-hover";
      button.innerHTML = `<div class="CUI-menu-menu-item-wrap cuel-menu-item-wrap">${text}</div>`;
      menu.appendChild(button);
      return button;
    }
    applyFix() {
      super.applyFix();
      (async () => {
        const targetNode = await getElement("div.blocklyWidgetDiv");
        const config = { attributes: true, childList: false, subtree: false };
        const callback = function(mutationsList, observer2) {
          for (let mutation of mutationsList) {
            if (targetNode.style.height === "0px") {
              targetNode.style.height = "";
            }
          }
        };
        const observer = new MutationObserver(callback);
        observer.observe(targetNode, config);
      })();
    }
  };
  var kitten4 = new Kitten4Adapter();

  // src/adapters/kitten4Player.js
  var Kitten4PlayerAdapter = class extends Kitten4Adapter {
    hasBlockEditor() {
      return false;
    }
    onExtInstalled() {
      try {
        const runMgr = (heart.runtime_manager || heart.get_runtime_manager?.())?.run_mgr;
        runMgr?.orf?.program_cache?.clear?.();
      } catch (e) {
      }
    }
    async reloadToolbox() {
    }
    async addMenuButton(text) {
      return void 0;
    }
    applyFix() {
    }
    autoRun() {
      return tapFirstSelector([".CUI-player-cover-play-btn", "#playerStart"]);
    }
  };
  var kitten4Player = new Kitten4PlayerAdapter();

  // src/core/probe.js
  function getCache(req) {
    try {
      return req && typeof req.c === "object" && req.c ? req.c : null;
    } catch (e) {
      return null;
    }
  }
  function scanCachedModules(req, visit) {
    const cache = getCache(req);
    if (!cache || typeof visit !== "function") return void 0;
    for (const id of Object.keys(cache)) {
      const exportsValue = cache[id] ? cache[id].exports : void 0;
      if (exportsValue === void 0 || exportsValue === null) continue;
      let result;
      try {
        result = visit(exportsValue, id);
      } catch (e) {
      }
      if (result) return result;
    }
    return void 0;
  }
  function probeFactories(req, { sourceMatch, visit } = {}) {
    let factories;
    try {
      factories = req && req.m;
    } catch (e) {
      factories = null;
    }
    if (!factories || typeof visit !== "function") return void 0;
    const cache = getCache(req);
    let probed = 0;
    try {
      for (const id of Object.keys(factories)) {
        if (cache && cache[id]) continue;
        const factory = factories[id];
        let source;
        try {
          source = typeof factory === "function" ? factory.toString() : "";
        } catch (e) {
          source = "";
        }
        if (sourceMatch && !sourceMatch(source, id)) continue;
        probed++;
        let exportsValue;
        try {
          exportsValue = req(id);
        } catch (e) {
          continue;
        }
        let result;
        try {
          result = visit(exportsValue, id);
        } catch (e) {
        }
        if (result) return result;
      }
    } finally {
      if (probed) log(`兜底探测了 ${probed} 个模块工厂`);
    }
    return void 0;
  }

  // src/adapters/kn.js
  var HEART_PROBE_DELAY = 600;
  var HEART_PROBE_INTERVAL = 500;
  var firstHeartMiss = 0;
  var lastHeartProbe = 0;
  var KnAdapter = class extends Adapter {
    async getWebpackReq() {
      if (window.__req && typeof window.__req.c === "object") {
        setWebpackReq(window.__req);
        log("复用已有 window.__req");
        return true;
      }
      const reqGetter2 = (__webpack_require__) => {
        window.__req = __webpack_require__;
        setWebpackReq(__webpack_require__);
        log("已捕获 __webpack_require__");
      };
      while (!window.webpackChunkneko) await new Promise((resolve) => requestAnimationFrame(resolve));
      window.webpackChunkneko.push([["__require_getter__"], {}, reqGetter2]);
      while (!webpackReq) await new Promise((resolve) => requestAnimationFrame(resolve));
      return true;
    }
    async getHeart() {
      const pickHeart = (exportsValue) => {
        const isModuleExports2 = (value) => value !== null && (typeof value === "object" || typeof value === "function");
        if (!isModuleExports2(exportsValue)) return void 0;
        const candidates = [exportsValue.cG, exportsValue.heart, exportsValue, exportsValue.default];
        for (const candidate of candidates) {
          try {
            const core2 = candidate?.instance?.heart?.core || candidate?.heart?.core;
            if (core2) return core2;
          } catch (e) {
          }
        }
        return void 0;
      };
      let core = scanCachedModules(webpackReq, pickHeart);
      if (!core) {
        const now = Date.now();
        if (!firstHeartMiss) firstHeartMiss = now;
        if (now - firstHeartMiss >= HEART_PROBE_DELAY && now - lastHeartProbe >= HEART_PROBE_INTERVAL) {
          lastHeartProbe = now;
          core = probeFactories(webpackReq, {
            sourceMatch: (source) => source.includes("heart.core") || source.includes("heart:"),
            visit: pickHeart
          });
        }
      }
      if (!core) return false;
      log("heart 已获取");
      setHeart(core);
      return true;
    }
    async reloadToolbox() {
      const workspace = await getWorkspace();
      (await getElement(".ToolboxManagerButton_toolboxManagerBtn__9DvYr")).style.height = "0";
      Object.keys(exts).forEach((id) => {
        workspace.toolbox_.children_.find((e) => e.name_ == "ext_" + id)?.dispose();
        if (!exts[id]?._toolboxXmls) return;
        const iconSize = "36px";
        const blocks = exts[id]?._toolboxXmls;
        const node = {
          name: "ext_" + id,
          color: exts[id]?.color,
          blocks
        };
        if (isTurboWarpExt(id)) {
          node.text = exts[id]?.title;
        } else {
          node.icon = { html: `<img src="${exts[id]?.icon?.normal}" draggable="false" style="height:${iconSize};width:${iconSize};">` };
        }
        workspace.toolbox_.add(workspace.toolbox_.new_node(node));
      });
    }
    async addMenuButton(text) {
      const headerBar = await getElement("#HEADER_BAR");
      let menu;
      for (const m of headerBar.querySelectorAll("#HEADER_BAR > div > div > div > ul")) {
        if (m.innerText.includes("关于KittenN")) {
          menu = m;
          break;
        }
      }
      if (!menu) return void 0;
      menu.style.maxHeight = "none";
      const button = document.createElement("li");
      button.className = "ant-menu-item Menu_icon__ur9Tk cuel-ext-import-btn";
      button.innerHTML = `<i class="IconFont_wrapper__FPeRA ant-menu-item-icon"><svg version="1.1" width="19" height="19" viewBox="0.00 0.00 1024 1024"><path d="M661.504 873.408h127.168a37.376 37.376 0 0 0 37.376-37.44V561.792c-79.104 0-131.264-33.216-164.48-99.584C628.224 528.64 578.368 561.792 512 561.792c-66.432 0-116.288-33.216-149.504-99.584-33.28 66.368-91.136 99.584-170.56 99.584v274.176c0 20.672 16.768 37.44 37.376 37.44h133.12V711.04c0-41.216 33.536-74.688 74.816-74.688h149.504c41.28 0 74.752 33.472 74.752 74.688v162.304z m-74.752 0v-124.928a37.376 37.376 0 0 0-37.376-37.376H474.624a37.376 37.376 0 0 0-37.376 37.376v124.928h149.504zM812.032 64c49.6 0 91.648 36.416 98.688 85.44l48.256 237.632c2.56 17.792 0.256 35.904-6.656 52.48-12.352 29.44-26.304 53.632-42.048 72.448h0.448v348.416A99.52 99.52 0 0 1 811.072 960H212.928c-55.04 0-99.648-44.544-99.648-99.584V512h0.448c-15.744-18.816-29.696-42.944-42.048-72.448a99.456 99.456 0 0 1-6.656-52.48l49.28-237.632A99.648 99.648 0 0 1 212.864 64h599.104z m-39.04 101.12H253.696c-24.512 0-45.44 17.92-49.216 42.112l-28.096 181.056c-3.392 21.632 4.48 43.52 20.8 58.112a53.44 53.44 0 0 0 58.048 8.768l1.6-0.768c21.888-10.112 40.512-26.24 53.632-46.464l17.92-27.584a41.728 41.728 0 0 1 69.632-0.64l8.64 12.8c17.6 26.112 40 48.64 65.984 66.56 23.936 16.384 55.232 17.088 79.872 1.728l2.752-1.792a212.032 212.032 0 0 0 69.568-70.72l5.12-8.576a37.184 37.184 0 0 1 63.488-0.448l20.928 33.728c13.824 22.4 35.584 38.72 60.928 45.824 23.04 6.4 47.36-4.032 58.496-25.152l2.112-3.968c13.76-25.984 18.176-55.936 12.672-84.8l-26.688-139.392a49.792 49.792 0 0 0-48.896-40.384z" fill-rule="evenodd" fill="#51628C" fill-opacity="1.00"></path></svg></i><span class="ant-menu-title-content">${text}</span>`;
      menu.appendChild(button);
      return button;
    }
    /**
     * 处理 KN 特有的 XHR 拦截：保存 .bcmkn、加载解密 .bcmkn。
     * 通过 ctx 注入共享的 work-data 函数，避免与 features 产生循环依赖。
     * @returns {"handled"|undefined} "handled" 表示已接管发送，调用方应跳过默认 send
     */
    interceptXhr({ url, body, originalSend, thisArg, xhr, modifyWorkData: modifyWorkData2, processResponseText: processResponseText2, error: error2, knNewToast: knNewToast2 }) {
      if (url === "https://upload.qiniup.com" && body instanceof FormData && body.has("file")) {
        const file = body.get("file");
        if (file && file.type === "bcmkn" || file.name.endsWith(".bcmkn")) {
          const reader = new FileReader();
          reader.onload = (e) => {
            try {
              const oldJson = modifyWorkData2(JSON.parse(e.target.result));
              const newContent = JSON.stringify(oldJson);
              const newFile = new File([newContent], file.name, {
                type: file.type || "bcmkn",
                lastModified: Date.now()
              });
              const newFormData = new FormData();
              for (const [key, value] of body.entries()) {
                if (key === "file") newFormData.append(key, newFile);
                else newFormData.append(key, value);
              }
              originalSend.call(thisArg, newFormData);
            } catch (err) {
              error2("修改作品数据失败：", err);
              originalSend.call(thisArg, body);
            }
          };
          reader.readAsText(file);
          return "handled";
        }
      }
      if (url && typeof url === "string" && url.startsWith("https://creation.bcmcdn.com/") && url.endsWith(".bcmkn")) {
        log("拦截加密作品", url, xhr);
        xhr.addEventListener("load", async () => {
          try {
            const workObject = JSON.parse(xhr.responseText);
            processResponseText2(JSON.stringify(workObject));
          } catch (_) {
            const BCMKN_SALT = new Uint8Array(Array.from({ length: 31 }, (_2, i2) => i2));
            async function deriveAesKey() {
              const hashBuffer = await crypto.subtle.digest("SHA-256", BCMKN_SALT);
              return crypto.subtle.importKey("raw", hashBuffer, "AES-GCM", false, ["decrypt"]);
            }
            async function decryptBCMKN(encryptedContent) {
              const content = encryptedContent.trim();
              const reversed = content.split("").reverse().join("");
              const fullData = function(string) {
                const binary = Base64.atob(string);
                const bytes = new Uint8Array(binary.length);
                for (let i2 = 0; i2 < binary.length; i2++) bytes[i2] = binary.charCodeAt(i2);
                return bytes;
              }(reversed);
              if (fullData.length < 13) throw new Error(`数据太短 (${fullData.length} 字节)`);
              const iv = fullData.slice(0, 12);
              const ciphertext = fullData.slice(12);
              const key = await deriveAesKey();
              const decrypted = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, ciphertext);
              return new TextDecoder().decode(decrypted).trim();
            }
            try {
              const decryptedJsonText = await decryptBCMKN(xhr.responseText);
              log("Player 解密成功");
              processResponseText2(decryptedJsonText);
              knNewToast2("作品数据解码成功", "icn_success");
            } catch (e) {
              knNewToast2("作品数据解码失败", "icn_error");
              String(e).split("\n").forEach((text) => knNewToast2(text, "icn_error"));
              error2("Player 作品数据解码失败", e);
            }
          }
        });
      }
      return void 0;
    }
    applyFix() {
      ensureStyles("fixes");
      setInterval(() => {
        document.querySelectorAll('g.blocklyDraggable > g.text > path.blocklyPath[fill="rgba(0, 0, 0, 1)"],g.blocklyDraggable > g.math_number > path.blocklyPath[fill="rgba(0, 0, 0, 1)"]').forEach((ele) => ele.setAttribute("fill", ele.getAttribute("stroke")));
      }, 1e3);
    }
    getStageTarget(entityId) {
      return kn.stageUtils.getStageTarget(entityId);
    }
    autoRun() {
      const pickRunner = (exportsValue) => {
        if (!exportsValue || typeof exportsValue !== "object" && typeof exportsValue !== "function") return void 0;
        return typeof exportsValue.handleRunnerClick === "function" ? exportsValue.handleRunnerClick : void 0;
      };
      if (webpackReq) {
        const cached = scanCachedModules(webpackReq, pickRunner);
        if (cached) {
          cached(true);
          return true;
        }
        const probed = probeFactories(webpackReq, {
          sourceMatch: (source) => source.includes("handleRunnerClick"),
          visit: pickRunner
        });
        if (probed) {
          probed(true);
          return true;
        }
      }
      return clickFirstSelector(["#btn_trigger", "#playerStart", ".CUI-player-cover-play-btn"]);
    }
  };
  var kn2 = new KnAdapter();

  // src/adapters/knPlayer.js
  var KnPlayerAdapter = class extends KnAdapter {
    async addMenuButton(text) {
      return void 0;
    }
    autoRun() {
      return tapFirstSelector(["#playerStart", ".CUI-player-cover-play-btn"]);
    }
  };
  var knPlayer = new KnPlayerAdapter();

  // src/adapters/knn.js
  var CUE_EXT_KEY = "cueloader";
  var INSTALL_WAIT_MS = 3e3;
  var wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  var heartReadyPromise = null;
  var originalRegister = null;
  var originalRegisterActionType = null;
  var dummyHeart = null;
  var dummyRegistry = null;
  var dummyRuntimeManager = null;
  var dummyEventBus = null;
  var latestRegistry = null;
  var latestRuntimeManager = null;
  var latestRuntimeData = null;
  var pendingDomains = /* @__PURE__ */ new Map();
  var pendingActions = /* @__PURE__ */ new Map();
  var registryStates = /* @__PURE__ */ new WeakMap();
  function defineHidden(obj, key, value) {
    try {
      Object.defineProperty(obj, key, { value, writable: true, configurable: true });
    } catch (e) {
    }
  }
  function installLegacyBlinkExtensions() {
    try {
      const extensions = window.Blockly?.extensions;
      if (!extensions || typeof extensions.register !== "function") return;
      if (extensions.extensions && extensions.extensions.text_quotes) return;
      extensions.register("text_quotes", function() {
      });
    } catch (e) {
    }
  }
  function findLoadedChunkUrl(prefix) {
    const re = new RegExp(`/assets/${prefix}-[A-Za-z0-9_-]+\\.js`);
    const candidates = [];
    try {
      for (const entry of performance.getEntriesByType("resource")) candidates.push(entry.name);
    } catch (e) {
    }
    try {
      for (const el of document.querySelectorAll("script[src],link[href]")) {
        const url = el.src || el.href || "";
        if (url) candidates.push(url);
      }
    } catch (e) {
    }
    for (const url of candidates) {
      const test = new RegExp(`/assets/${prefix}-[A-Za-z0-9_-]+\\.js(?:[?#]|$)`);
      if (test.test(url)) return url.split(/[?#]/)[0];
    }
    return "";
  }
  var sourceTextCache = /* @__PURE__ */ new Map();
  async function fetchSourceText(url) {
    if (sourceTextCache.has(url)) return sourceTextCache.get(url);
    const promise = (async () => {
      try {
        const res = await window.fetch(url);
        if (!res.ok) return "";
        return await res.text();
      } catch (e) {
        return "";
      }
    })();
    sourceTextCache.set(url, promise);
    return promise;
  }
  async function discoverChunkUrl(prefix) {
    const direct = findLoadedChunkUrl(prefix);
    if (direct) return direct;
    const re = new RegExp(`/assets/${prefix}-[A-Za-z0-9_-]+\\.js`);
    const sources = [];
    try {
      for (const entry2 of performance.getEntriesByType("resource")) {
        if (/\/assets\/(?:index|kn-main|kn-catalog|EditorApp)-[A-Za-z0-9_-]+\.js(?:[?#]|$)/.test(entry2.name)) sources.push(entry2.name);
      }
    } catch (e) {
    }
    try {
      for (const el of document.querySelectorAll('script[type="module"][src]')) sources.push(el.src);
    } catch (e) {
    }
    for (const src of sources) {
      const text = await fetchSourceText(src);
      if (!text) continue;
      const match = text.match(re);
      if (match) return new URL(match[0], location.origin).href;
    }
    const html = await fetchSourceText(location.origin + "/");
    const entry = html && html.match(/\/assets\/index-[A-Za-z0-9_-]+\.js/);
    if (entry) {
      const text = await fetchSourceText(new URL(entry[0], location.origin).href);
      const match = text && text.match(re);
      if (match) return new URL(match[0], location.origin).href;
    }
    return "";
  }
  async function waitForChunkUrl(prefix, timeout = 2e4) {
    const started = Date.now();
    let nextDiscover = 0;
    while (Date.now() - started < timeout) {
      if (Date.now() >= nextDiscover) {
        nextDiscover = Date.now() + 400;
        const direct = findLoadedChunkUrl(prefix);
        if (direct) return direct;
        const url = await discoverChunkUrl(prefix);
        if (url) return url;
      }
      await wait(100);
    }
    return "";
  }
  var blinkLoadPromise = null;
  function ensureBlinkLoaded() {
    if (window.Blockly) {
      installLegacyBlinkExtensions();
      return Promise.resolve(true);
    }
    if (blinkLoadPromise) return blinkLoadPromise;
    blinkLoadPromise = (async () => {
      try {
        const url = await waitForChunkUrl("blink-native-fields", 12e3);
        if (!url) return false;
        await import(url);
        for (let i2 = 0; i2 < 100 && !window.Blockly; i2++) await wait(20);
        if (window.Blockly) installLegacyBlinkExtensions();
        return !!window.Blockly;
      } catch (e) {
        error("预加载 KN Next Blink 失败", e);
        return false;
      }
    })().then((result) => {
      if (!result) blinkLoadPromise = null;
      return result;
    });
    return blinkLoadPromise;
  }
  var catalogModulePromise = null;
  async function getCatalogModule() {
    if (!catalogModulePromise) {
      catalogModulePromise = (async () => {
        const url = await waitForChunkUrl("kn-catalog", 15e3);
        if (!url) return null;
        try {
          return await import(url);
        } catch (e) {
          error("读取 KN Next 积木目录 chunk 失败", e);
          return null;
        }
      })();
    }
    return catalogModulePromise;
  }
  function findContentHashFunction(namespace) {
    if (!namespace) return null;
    for (const value of Object.values(namespace)) {
      if (typeof value !== "function") continue;
      let source = "";
      try {
        source = Function.prototype.toString.call(value);
      } catch (e) {
        continue;
      }
      if (source.includes("contentHash") && source.includes("candidate") && source.includes("canonical")) return value;
    }
    return null;
  }
  async function computeContentHash(document2) {
    const namespace = await getCatalogModule();
    const fn = findContentHashFunction(namespace);
    if (!fn) return "";
    try {
      const result = fn(document2);
      if (typeof result === "string") return result;
      return result && result.contentHash || "";
    } catch (e) {
      error("KN Next 重算 contentHash 失败", e);
      return "";
    }
  }
  function buildResponder(id, triggerFunction) {
    return {
      namespace: "",
      id,
      respond: {
        to_action: { namespace: "", id },
        type: "action",
        async: false,
        entity_specific: false,
        trigger_function: triggerFunction
      }
    };
  }
  function rememberRegistry(registry2) {
    if (registry2) latestRegistry = registry2;
  }
  function applyPendingToRegistry(registry2) {
    if (!registry2 || !originalRegister) return;
    let state = registryStates.get(registry2);
    if (!state) {
      state = { domains: /* @__PURE__ */ new Map(), actions: /* @__PURE__ */ new Map() };
      registryStates.set(registry2, state);
    }
    for (const [id, func] of pendingDomains) {
      if (state.domains.get(id) === func) continue;
      try {
        originalRegister.call(registry2, { namespace: "", id, domain_function: func });
        state.domains.set(id, func);
      } catch (e) {
        error("KN Next 注册扩展积木失败", id, e);
      }
    }
    for (const [id, triggerFunction] of pendingActions) {
      if (state.actions.get(id) === triggerFunction) continue;
      try {
        if (!state.actions.has(id) && typeof originalRegisterActionType === "function") {
          originalRegisterActionType.call(registry2, { namespace: "", id });
        }
        originalRegister.call(registry2, buildResponder(id, triggerFunction));
        state.actions.set(id, triggerFunction);
      } catch (e) {
        error("KN Next 注册扩展事件失败", id, e);
      }
    }
  }
  function patchRegistryPrototype(registryProto) {
    if (!registryProto) return;
    originalRegister = registryProto.__cuelKnnOriginalRegister || registryProto.register;
    originalRegisterActionType = registryProto.__cuelKnnOriginalAction || registryProto.register_action_type;
    if (registryProto.__cuelKnnPatched) return;
    registryProto.register = function(entry) {
      rememberRegistry(this);
      applyPendingToRegistry(this);
      return originalRegister.call(this, entry);
    };
    registryProto.register_action_type = function(entry) {
      rememberRegistry(this);
      applyPendingToRegistry(this);
      return originalRegisterActionType.call(this, entry);
    };
    defineHidden(registryProto, "__cuelKnnOriginalRegister", originalRegister);
    defineHidden(registryProto, "__cuelKnnOriginalAction", originalRegisterActionType);
    defineHidden(registryProto, "__cuelKnnPatched", true);
  }
  function patchRuntimeManagerPrototype(rmProto) {
    if (!rmProto) return;
    for (const key of Object.getOwnPropertyNames(rmProto)) {
      if (key === "constructor") continue;
      const desc = Object.getOwnPropertyDescriptor(rmProto, key);
      if (!desc || typeof desc.value !== "function") continue;
      const orig = desc.value;
      if (orig.__cuelKnnWrapped) continue;
      const wrapped = function(...args) {
        if (this && this !== dummyRuntimeManager) {
          latestRuntimeManager = this;
          if (this.data) latestRuntimeData = this.data;
        }
        return orig.apply(this, args);
      };
      defineHidden(wrapped, "__cuelKnnWrapped", true);
      try {
        Object.defineProperty(rmProto, key, { value: wrapped, writable: true, configurable: true });
      } catch (e) {
      }
    }
  }
  function createHeartFacade() {
    const registryView = {
      domain_function: {},
      domain_function_list: [],
      domain_function_types: [],
      domain_function_index: {}
    };
    return {
      get registry() {
        return registryView;
      },
      get runtime_manager() {
        return latestRuntimeManager || dummyRuntimeManager;
      },
      get_runtime_manager() {
        return latestRuntimeManager || dummyRuntimeManager;
      },
      get runtime_data() {
        return latestRuntimeData || latestRuntimeManager?.data || dummyRuntimeManager?.data || null;
      },
      get_runtime_data() {
        return this.runtime_data;
      },
      get_event_bus() {
        return latestRuntimeManager?.events || latestRuntimeManager?.event_bus || dummyEventBus;
      },
      get_registry() {
        return latestRegistry || dummyRegistry;
      },
      get_statistics() {
        return dummyHeart?.get_statistics?.();
      }
    };
  }
  async function setupHeartRuntime() {
    if (heartReadyPromise) return heartReadyPromise;
    heartReadyPromise = (async () => {
      const stageUrl = await waitForChunkUrl("kn-stage-shared", 2e4);
      if (!stageUrl) throw new Error("等待 kn-stage-shared chunk 超时");
      const namespace = await import(stageUrl);
      let factoryWrapper;
      for (const value of Object.values(namespace)) {
        if (value && typeof value.new_heart === "function") {
          factoryWrapper = value;
          break;
        }
      }
      if (!factoryWrapper) throw new Error("kn-stage-shared 中未找到 new_heart");
      dummyHeart = factoryWrapper.new_heart({ version: 1 });
      dummyRegistry = dummyHeart.get_registry();
      dummyRuntimeManager = dummyHeart.get_runtime_manager();
      dummyEventBus = dummyHeart.get_event_bus?.();
      latestRuntimeData = dummyRuntimeManager?.data || dummyHeart.get_runtime_data?.() || null;
      patchRegistryPrototype(Object.getPrototypeOf(dummyRegistry));
      patchRuntimeManagerPrototype(Object.getPrototypeOf(dummyRuntimeManager));
      setHeart(createHeartFacade());
      log("KN Next heart 运行时已接入");
      return true;
    })();
    try {
      return await heartReadyPromise;
    } catch (e) {
      heartReadyPromise = null;
      throw e;
    }
  }
  var hostBlockEntries = /* @__PURE__ */ new Map();
  var hostOpDescriptors = /* @__PURE__ */ new Map();
  var modernBlockShapes = /* @__PURE__ */ new Map();
  var mapGetPatched = false;
  var hostBlockMaps = /* @__PURE__ */ new WeakSet();
  var paletteNodeMaps = /* @__PURE__ */ new WeakSet();
  var opTableMaps = /* @__PURE__ */ new WeakSet();
  var callsMaps = /* @__PURE__ */ new WeakSet();
  var originalMapGet = null;
  var originalMapHas = null;
  var originalMapEntries = null;
  var originalMapIterator = null;
  var originalMapForEach = null;
  function isHostBlockMap(map) {
    if (!map || typeof map.values !== "function") return false;
    if (hostBlockMaps.has(map)) return true;
    let inspected = 0;
    for (const value of map.values()) {
      if (value && typeof value === "object" && value.definition && typeof value.opcode === "string" && value.definition.type === value.opcode) {
        hostBlockMaps.add(map);
        return true;
      }
      if (++inspected >= 16) break;
    }
    return false;
  }
  function isPaletteNodeMap(map) {
    if (!map || typeof map.values !== "function") return false;
    if (paletteNodeMaps.has(map)) return true;
    let inspected = 0;
    for (const value of map.values()) {
      if (value && typeof value === "object" && typeof value.op === "string" && Array.isArray(value.editable) && Array.isArray(value.inputs) && Array.isArray(value.statements)) {
        paletteNodeMaps.add(map);
        return true;
      }
      if (++inspected >= 12) break;
    }
    return false;
  }
  function isCallsMap(map) {
    if (!map || typeof map.values !== "function") return false;
    if (callsMaps.has(map)) return true;
    let inspected = 0;
    for (const value of map.values()) {
      if (value && typeof value === "object" && typeof value.opcode === "string" && value.signature && ("menus" in value || "operation" in value || "statementBody" in value)) {
        callsMaps.add(map);
        return true;
      }
      if (++inspected >= 8) break;
    }
    return false;
  }
  function isOpTableMap(map) {
    if (!map || typeof map.get !== "function") return false;
    if (opTableMaps.has(map)) return true;
    try {
      const probe = originalMapGet ? originalMapGet.call(map, "on.start") : void 0;
      if (probe && typeof probe === "object" && probe.opcode === "on_running_group_activated") {
        opTableMaps.add(map);
        return true;
      }
    } catch (e) {
    }
    return false;
  }
  function* extraOpTableEntries(map) {
    if (!hostOpDescriptors.size) return;
    for (const [key, value] of originalMapEntries.call(hostOpDescriptors)) {
      if (originalMapGet && originalMapGet.call(map, key) !== void 0) continue;
      yield [key, value];
    }
  }
  function makeOpTableIterator(map, baseIterator) {
    return {
      next() {
        const step = baseIterator.next();
        if (!step.done) return step;
        if (!this._extra) this._extra = extraOpTableEntries(map);
        const extra = this._extra.next();
        return extra.done ? { done: true, value: void 0 } : extra;
      },
      [Symbol.iterator]() {
        return this;
      }
    };
  }
  function installHostBlockPatch() {
    if (mapGetPatched) return;
    mapGetPatched = true;
    originalMapGet = Map.prototype.get;
    originalMapHas = Map.prototype.has;
    originalMapEntries = Map.prototype.entries;
    originalMapIterator = Map.prototype[Symbol.iterator];
    originalMapForEach = Map.prototype.forEach;
    Map.prototype.get = function(key) {
      const value = originalMapGet.call(this, key);
      if (value !== void 0 || typeof key !== "string") return value;
      if (originalMapHas.call(hostBlockEntries, key) && isHostBlockMap(this)) return originalMapGet.call(hostBlockEntries, key);
      if (originalMapHas.call(hostOpDescriptors, key) && isOpTableMap(this)) return originalMapGet.call(hostOpDescriptors, key);
      if (originalMapHas.call(modernBlockShapes, key) && isPaletteNodeMap(this)) return originalMapGet.call(modernBlockShapes, key);
      return value;
    };
    Map.prototype.has = function(key) {
      if (originalMapHas.call(this, key)) return true;
      if (typeof key !== "string") return false;
      if (originalMapHas.call(hostBlockEntries, key) && isHostBlockMap(this)) return true;
      if (originalMapHas.call(hostOpDescriptors, key) && (isOpTableMap(this) || isCallsMap(this))) return true;
      if (originalMapHas.call(modernBlockShapes, key) && isPaletteNodeMap(this)) return true;
      return false;
    };
    Map.prototype[Symbol.iterator] = function() {
      if (!hostOpDescriptors.size || !isOpTableMap(this)) return originalMapIterator.call(this);
      return makeOpTableIterator(this, originalMapIterator.call(this));
    };
    Map.prototype.entries = function() {
      if (!hostOpDescriptors.size || !isOpTableMap(this)) return originalMapEntries.call(this);
      return makeOpTableIterator(this, originalMapEntries.call(this));
    };
    Map.prototype.forEach = function(callback, thisArg) {
      if (hostOpDescriptors.size && isOpTableMap(this)) {
        for (const [key, value] of originalMapEntries.call(hostOpDescriptors)) {
          if (originalMapGet.call(this, key) === void 0) callback.call(thisArg, value, key, this);
        }
      }
      return originalMapForEach.call(this, callback, thisArg);
    };
  }
  function sanitizeBlockDefinition(definition) {
    try {
      return JSON.parse(
        JSON.stringify(definition, (key, value) => {
          if (typeof value === "function") return void 0;
          if (typeof key === "string" && key.startsWith("_")) return void 0;
          return value;
        })
      );
    } catch (e) {
      const copy = {};
      for (const key of Object.keys(definition || {})) {
        if (typeof definition[key] === "function" || key.startsWith("_")) continue;
        copy[key] = definition[key];
      }
      return copy;
    }
  }
  function makeHostBlockEntry(type, definition, label, extType) {
    return Object.freeze({
      opcode: type,
      definition,
      execution: "handler",
      moduleId: "cueloader",
      moduleVersion: "1.0.0",
      label: label || definition.message0 || type,
      extType,
      target: () => ({ supported: true }),
      reference: () => void 0
    });
  }
  function modernBlockType(legacyType) {
    return legacyType.startsWith("kn2_") ? legacyType : "kn2_" + String(legacyType).replaceAll(".", "_");
  }
  function normalizeChecks(check) {
    if (check === void 0 || check === null || check === true) return [];
    return (Array.isArray(check) ? check : [check]).map((item) => String(item).toLowerCase());
  }
  function mapValueType(check, fallback = "unknown") {
    const checks = normalizeChecks(check);
    if (!checks.length) return fallback;
    if (checks.includes("any") || checks.includes("undefined")) return "unknown";
    if (checks.includes("array")) return checks.length === 1 ? "list" : "unknown";
    if (checks.length === 1) {
      if (checks[0] === "number") return "number";
      if (checks[0] === "string") return "string";
      if (checks[0] === "boolean") return "boolean";
      if (checks[0] === "function") return "unknown";
    }
    if (checks.every((item) => ["number", "string", "boolean"].includes(item))) return "scalar";
    return "unknown";
  }
  function mapOutputType(output) {
    if (output === void 0 || output === null || output === true) return "unknown";
    return mapValueType(output, "unknown");
  }
  function makeOperationDescriptor(type, definition, isEvent) {
    const ports = [];
    const bodies = [];
    const seen = /* @__PURE__ */ new Set();
    const pushPort = (name, portType) => {
      if (!name || seen.has(name)) return;
      seen.add(name);
      ports.push([name, portType]);
    };
    let argIndex = 0;
    while (Array.isArray(definition[`args${argIndex}`])) {
      for (const arg of definition[`args${argIndex}`]) {
        if (!arg || typeof arg !== "object" || !arg.name) continue;
        switch (arg.type) {
          case "input_value":
            pushPort(arg.name, mapValueType(arg.check, "unknown"));
            break;
          case "input_statement":
            if (!bodies.includes(arg.name)) bodies.push(arg.name);
            break;
          case "field_dropdown":
          case "field_neko_dropdown": {
            const options = arg.options?.menu_generator_advanced ?? arg.options?.menu_generator ?? arg.options;
            pushPort(arg.name, Array.isArray(options) ? "menu" : "eventName");
            break;
          }
          case "field_colour":
            pushPort(arg.name, "colour");
            break;
          case "field_input":
            pushPort(arg.name, "string");
            break;
          case "field_number":
            pushPort(arg.name, "number");
            break;
          default:
            break;
        }
      }
      argIndex++;
    }
    const kind = isEvent ? "event" : definition.output !== void 0 ? "value" : "command";
    const descriptor = {
      opcode: type,
      kind,
      ports
    };
    if (kind === "value") descriptor.result = mapOutputType(definition.output);
    if (bodies.length) descriptor.bodies = bodies;
    return descriptor;
  }
  function makeModernDefinition(type, definition) {
    const modern = sanitizeBlockDefinition(definition);
    modern.type = modernBlockType(type);
    let argIndex = 0;
    while (Array.isArray(modern[`args${argIndex}`])) {
      modern[`args${argIndex}`] = modern[`args${argIndex}`].map((arg) => {
        if (!arg || typeof arg !== "object") return arg;
        if (arg.type === "field_input") {
          const check = arg.check || "String";
          delete arg.check;
          return { ...arg, type: "input_value", check };
        }
        if (arg.type === "field_number") {
          return { ...arg, type: "input_value", check: "Number" };
        }
        return arg;
      });
      argIndex++;
    }
    return modern;
  }
  function firstDropdownValue(arg) {
    const options = arg && (arg.options?.menu_generator_advanced ?? arg.options);
    if (!Array.isArray(options)) return "";
    for (const option of options) {
      if (Array.isArray(option) && option.length > 1) return String(option[1]);
    }
    return "";
  }
  function buildModernShape(descriptor, definition) {
    const fields = {};
    const editable = [];
    const inputs = [];
    for (const [name, portType] of descriptor.ports) {
      if (["menu", "colour", "key", "eventName", "seconds"].includes(portType)) {
        editable.push(name);
        if (portType === "menu") {
          const arg = findDefinitionArg(definition, name);
          fields[name] = firstDropdownValue(arg);
        } else if (portType === "colour") {
          const arg = findDefinitionArg(definition, name);
          fields[name] = String(arg?.value || "#ff9f43");
        } else if (portType === "seconds") fields[name] = 1;
        else fields[name] = "";
      } else {
        inputs.push(name);
      }
    }
    const shape = {
      op: descriptor.opcode,
      fields,
      editable,
      inputs,
      statements: descriptor.bodies ? [...descriptor.bodies] : [],
      root: descriptor.kind === "event"
    };
    if (descriptor.kind === "value") shape.output = descriptor.result || "unknown";
    return shape;
  }
  function findDefinitionArg(definition, name) {
    let argIndex = 0;
    while (Array.isArray(definition[`args${argIndex}`])) {
      const found = definition[`args${argIndex}`].find((arg) => arg && arg.name === name);
      if (found) return found;
      argIndex++;
    }
    return void 0;
  }
  var EXT_CACHE_PREFIX = "cuel:knn:ext-meta:";
  function currentProjectId() {
    try {
      return new URLSearchParams(location.search).get("project") || "";
    } catch (e) {
      return "";
    }
  }
  function saveExtMetaCache(ext) {
    try {
      if (!ext || !ext.type || !ext._toolboxXmls) return;
      const projectId = currentProjectId();
      if (!projectId) return;
      const key = EXT_CACHE_PREFIX + projectId;
      let cache = {};
      try {
        cache = JSON.parse(localStorage.getItem(key) || "{}") || {};
      } catch (e) {
        cache = {};
      }
      cache[ext.type] = {
        type: ext.type,
        title: ext.title,
        color: ext.color,
        icon: ext.icon?.normal ? { normal: ext.icon.normal } : void 0,
        toolbox: ext.toolbox,
        events: ext.events,
        _blocks: (ext._blocks || []).map((block) => sanitizeBlockDefinition(block))
      };
      localStorage.setItem(key, JSON.stringify(cache));
    } catch (e) {
    }
  }
  function readExtMetaCache() {
    try {
      const projectId = currentProjectId();
      if (!projectId) return [];
      const cache = JSON.parse(localStorage.getItem(EXT_CACHE_PREFIX + projectId) || "{}") || {};
      return Object.values(cache).filter((ext) => ext && typeof ext.type === "string" && ext.type);
    } catch (e) {
      return [];
    }
  }
  var earlyRestorePromise = null;
  function earlyRestoreHostBlocks() {
    if (earlyRestorePromise) return earlyRestorePromise;
    const cached = readExtMetaCache();
    if (!cached.length) return earlyRestorePromise = Promise.resolve(false);
    earlyRestorePromise = (async () => {
      const ok = await ensureBlinkLoaded();
      if (!ok) return false;
      for (const ext of cached) registerExtHostBlocks(ext);
      log("KN Next 预登记扩展积木", cached.map((ext) => ext.type).join(","));
      return true;
    })().catch(() => false);
    return earlyRestorePromise;
  }
  function registerExtHostBlocks(ext) {
    if (!ext || typeof ext !== "object") return;
    installHostBlockPatch();
    installLegacyBlinkExtensions();
    for (const [type, entry] of [...hostBlockEntries]) {
      if (entry.extType === ext.type) hostBlockEntries.delete(type);
    }
    for (const [opName, descriptor] of [...hostOpDescriptors]) {
      if (descriptor.extType === ext.type) {
        hostOpDescriptors.delete(opName);
        modernBlockShapes.delete(modernBlockType(opName));
        try {
          delete window.Blockly?.Blocks?.[modernBlockType(opName)];
        } catch (e) {
        }
      }
    }
    const eventTypes = new Set((ext.events || []).map((event) => `ext_${ext.type}_${event.type}`));
    for (const block of ext._blocks || []) {
      if (!block || typeof block.type !== "string" || !block.type) continue;
      const definition = sanitizeBlockDefinition(block);
      definition.type = block.type;
      if (definition.message0 === void 0) definition.message0 = block.type;
      hostBlockEntries.set(block.type, makeHostBlockEntry(block.type, definition, block.type, ext.type));
      const isEvent = eventTypes.has(block.type);
      const descriptor = makeOperationDescriptor(block.type, definition, isEvent);
      descriptor.extType = ext.type;
      hostOpDescriptors.set(block.type, descriptor);
      const modernType = modernBlockType(block.type);
      const modernDefinition = makeModernDefinition(block.type, definition);
      modernBlockShapes.set(modernType, buildModernShape(descriptor, modernDefinition));
      try {
        if (window.Blockly?.Blocks) {
          window.Blockly.Blocks[modernType] = {
            init: function() {
              this.jsonInit(modernDefinition);
            }
          };
        }
      } catch (e) {
      }
    }
    for (const event of ext.events || []) {
      for (const param of event.params || []) {
        const paramType = `ext_${ext.type}_${event.type}__event_param__${param.type}`;
        const cloneType = `__clone__${paramType}`;
        const definition = {
          type: cloneType,
          message0: param.text || "",
          args0: [],
          inputsInline: true,
          output: param.check || true
        };
        hostBlockEntries.set(cloneType, makeHostBlockEntry(cloneType, definition, param.text || cloneType, ext.type));
      }
    }
    saveExtMetaCache(ext);
    log("KN Next 积木目录已登记扩展积木", ext.type);
  }
  function unregisterExtHostBlocks(extType) {
    for (const [type, entry] of [...hostBlockEntries]) {
      if (entry.extType === extType) hostBlockEntries.delete(type);
    }
    for (const [opName, descriptor] of [...hostOpDescriptors]) {
      if (descriptor.extType !== extType) continue;
      hostOpDescriptors.delete(opName);
      modernBlockShapes.delete(modernBlockType(opName));
      try {
        delete window.Blockly?.Blocks?.[modernBlockType(opName)];
      } catch (e) {
      }
    }
  }
  function escapeXml(value) {
    return String(value ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
  }
  function modernEmptyArrayType() {
    const Blocks = window.Blockly?.Blocks;
    if (!Blocks) return "";
    const expected = "kn2_array_9078c9cd848b021d6b424be69a6f26a65a9d35da7988a9720cd10caf00b6d89a";
    if (Blocks[expected]) return expected;
    for (const key of Object.keys(Blocks)) {
      if (/^kn2_array_[0-9a-f]{32,}$/.test(key)) return key;
    }
    return "";
  }
  function modernEmptyArrayShadow() {
    const type = modernEmptyArrayType();
    if (type) return `<shadow type="${type}"></shadow>`;
    if (window.Blockly?.Blocks?.kn2_pure_list_get) return `<shadow type="kn2_pure_list_get"><field name="list">?</field></shadow>`;
    return "";
  }
  function modernShadowXml(check, value) {
    const type = mapValueType(check || "String", "string");
    if (type === "number") return `<shadow type="kn2_number"><field name="value">${escapeXml(value === void 0 || value === "" ? 0 : value)}</field></shadow>`;
    if (type === "boolean") return `<shadow type="kn2_boolean"><field name="value">${value === false || value === "false" ? "false" : "true"}</field></shadow>`;
    if (type === "list") return modernEmptyArrayShadow();
    return `<shadow type="kn2_string"><field name="value">${escapeXml(value ?? "")}</field></shadow>`;
  }
  function buildModernBlockXml(legacyType, definition) {
    if (!definition) return "";
    const parts = [];
    let argIndex = 0;
    while (Array.isArray(definition[`args${argIndex}`])) {
      for (const arg of definition[`args${argIndex}`]) {
        if (!arg || typeof arg !== "object" || !arg.name) continue;
        if (arg.type === "input_value") {
          const shadow = modernShadowXml(arg.check, arg.value);
          if (shadow) parts.push(`<value name="${escapeXml(arg.name)}">${shadow}</value>`);
        } else if (arg.type === "field_dropdown" || arg.type === "field_neko_dropdown") {
          parts.push(`<field name="${escapeXml(arg.name)}">${escapeXml(firstDropdownValue(arg))}</field>`);
        } else if (arg.type === "field_input") {
          parts.push(`<value name="${escapeXml(arg.name)}">${modernShadowXml("String", arg.value ?? "")}</value>`);
        } else if (arg.type === "field_number") {
          parts.push(`<value name="${escapeXml(arg.name)}">${modernShadowXml("Number", arg.value ?? 0)}</value>`);
        } else if (arg.type === "field_colour") {
          parts.push(`<field name="${escapeXml(arg.name)}">${escapeXml(arg.value || "#ff9f43")}</field>`);
        }
      }
      argIndex++;
    }
    return `<block type="${escapeXml(modernBlockType(legacyType))}">${parts.join("")}</block>`;
  }
  function parseXmlElement(text) {
    const doc = new DOMParser().parseFromString(text, "text/xml");
    return doc.documentElement;
  }
  function transformLegacyToolboxElement(node) {
    const clone = node.cloneNode(true);
    const renameField = (el, from, to) => {
      for (const field of el.children) {
        if (field.tagName === "field" && field.getAttribute("name") === from) field.setAttribute("name", to);
      }
    };
    const walk = (el) => {
      if (!el || el.nodeType !== 1) return;
      const tag = el.tagName.toLowerCase();
      const type = el.getAttribute("type");
      if (type) {
        if (tag === "block" && (type.startsWith("ext_") || type.startsWith("__clone__ext_"))) {
          el.setAttribute("type", modernBlockType(type));
        } else if (tag === "shadow") {
          if (type === "text") {
            el.setAttribute("type", "kn2_string");
            renameField(el, "TEXT", "value");
          } else if (type === "math_number") {
            el.setAttribute("type", "kn2_number");
            renameField(el, "NUM", "value");
          } else if (type === "logic_boolean") {
            el.setAttribute("type", "kn2_boolean");
            renameField(el, "BOOL", "value");
          } else if (type === "pure_list_get") {
            const arrayType = modernEmptyArrayType();
            if (arrayType) {
              el.setAttribute("type", arrayType);
              for (const field of [...el.children]) field.remove?.();
            } else el.setAttribute("type", "kn2_pure_list_get");
          } else if (type.startsWith("ext_") || type.startsWith("__clone__ext_")) {
            el.setAttribute("type", modernBlockType(type));
          }
        } else if (tag === "empty" && type === "logic_empty") {
          el.setAttribute("type", "kn2_empty");
        }
      }
      for (const child of [...el.children]) walk(child);
    };
    walk(clone);
    return clone;
  }
  var modernToolboxCache = /* @__PURE__ */ new WeakMap();
  function buildModernToolboxNodes(ext) {
    const cached = modernToolboxCache.get(ext);
    if (cached && cached.ref === ext._toolboxXmls) return cached.nodes;
    const nodes = [];
    for (const item of ext.toolbox || []) {
      try {
        if (item.type === "method") {
          const legacyType = `ext_${ext.type}_${item.block}`;
          const def = (ext._blocks || []).find((block) => block.type === legacyType);
          if (def) nodes.push(parseXmlElement(buildModernBlockXml(legacyType, def)));
        } else if (item.type === "event") {
          const legacyType = `ext_${ext.type}_${item.block}`;
          const def = (ext._blocks || []).find((block) => block.type === legacyType);
          if (!def) continue;
          const params = (ext.events || []).find((event) => event.type === item.block)?.params || [];
          const values = params.map((param) => {
            const paramType = `ext_${ext.type}_${item.block}__event_param__${param.type}`;
            return `<value name="${escapeXml(param.text)}"><block type="${escapeXml(modernBlockType(paramType))}"></block></value>`;
          }).join("");
          nodes.push(parseXmlElement(`<block type="${escapeXml(modernBlockType(legacyType))}">${values}</block>`));
        } else if (item.type === "xml" && typeof item.text === "string") {
          nodes.push(transformLegacyToolboxElement(parseXmlElement(item.text)));
        }
      } catch (e) {
        error("构建 KN Next 扩展积木 XML 失败", ext.type, e);
      }
    }
    modernToolboxCache.set(ext, { ref: ext._toolboxXmls, nodes });
    return nodes;
  }
  function removeToolboxChild(toolbox, child) {
    try {
      if (typeof toolbox?.remove_child === "function" && child?.get_tree?.() === toolbox) {
        toolbox.remove_child(child);
        return;
      }
      const list = toolbox?.children_;
      if (Array.isArray(list)) {
        const index = list.indexOf(child);
        if (index >= 0) list.splice(index, 1);
      }
      child?.dispose?.();
      child?.get_element?.()?.remove?.();
    } catch (e) {
      error("KN Next 移除扩展积木分类失败", e);
    }
  }
  function isModernWorkspace() {
    try {
      const Blocks = window.Blockly?.Blocks;
      if (!Blocks) return false;
      return Object.keys(Blocks).some((key) => key.startsWith("kn2_") && !key.startsWith("kn2_ext_") && !key.startsWith("kn2___clone__"));
    } catch (e) {
      return false;
    }
  }
  var knMenuItems = [];
  var knMenuHost = null;
  var knMenuListenersBound = false;
  var KNN_TRIGGER_ICON = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 4.5a1.8 1.8 0 1 1 3.6 0V6h3.4A1.5 1.5 0 0 1 18.5 7.5v3.4h1.5a1.8 1.8 0 1 1 0 3.6h-1.5v3.4a1.5 1.5 0 0 1-1.5 1.5h-3.4v-1.5a1.8 1.8 0 1 0-3.6 0v1.5H6.5A1.5 1.5 0 0 1 5 17.9v-3.3H3.5a1.8 1.8 0 1 1 0-3.6H5V7.5A1.5 1.5 0 0 1 6.5 6H10V4.5Z"/></svg>';
  var KNN_MENU_ICONS = {
    导入扩展: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V4"/><path d="m8 8 4-4 4 4"/><path d="M5 13v5a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 18v-5"/></svg>',
    扩展商城: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5 5.6 5h12.8L20 9.5"/><path d="M4 9.5h16V19a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V9.5Z"/><path d="M9 20v-5.5h6V20"/></svg>',
    作品配置: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h10"/><path d="M18 7h2"/><circle cx="16" cy="7" r="2"/><path d="M4 17h4"/><path d="M12 17h8"/><circle cx="10" cy="17" r="2"/><path d="M4 12h6"/><path d="M14 12h6"/><circle cx="12" cy="12" r="2"/></svg>'
  };
  var KNN_MENU_DEFAULT_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/></svg>';
  function setKnMenuOpen(host, open) {
    if (!host) return;
    host.classList.toggle("is-open", open);
    const trigger = host.querySelector(".cuel-knn-menu__trigger");
    if (trigger) trigger.setAttribute("aria-expanded", open ? "true" : "false");
  }
  function renderKnMenu(host) {
    const list = host?.querySelector(".kn-menu__list");
    if (!list) return;
    list.textContent = "";
    for (const item of knMenuItems) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "kn-menu__item cuel-knn-menu__item";
      button.setAttribute("role", "menuitem");
      button.setAttribute("aria-label", item.text);
      const main2 = document.createElement("span");
      main2.className = "kn-menu__item-main";
      const icon = document.createElement("span");
      icon.className = "cuel-knn-menu__icon";
      icon.innerHTML = KNN_MENU_ICONS[item.text] || KNN_MENU_DEFAULT_ICON;
      const label = document.createElement("span");
      label.textContent = item.text;
      main2.appendChild(icon);
      main2.appendChild(label);
      button.appendChild(main2);
      button.addEventListener("click", (event) => {
        event.stopPropagation();
        setKnMenuOpen(host, false);
        item.proxy.click();
      });
      list.appendChild(button);
    }
  }
  function mountKnMenu() {
    if (knMenuHost && knMenuHost.isConnected) return knMenuHost;
    const anchor = document.querySelector('button[aria-label="文件"],button[aria-label="File"]');
    if (!anchor || !anchor.parentNode) return null;
    ensureStyles("knn");
    const host = document.createElement("div");
    host.className = "cuel-knn-menu";
    host.innerHTML = `<button type="button" class="kn-btn kn-btn--header-slot cuel-knn-menu__trigger" aria-label="扩展" title="扩展" aria-haspopup="menu" aria-expanded="false">${KNN_TRIGGER_ICON}</button><div class="kn-menu cuel-knn-menu__dropdown" role="menu" tabindex="-1"><div class="kn-menu__list" role="none"></div></div>`;
    const trigger = host.querySelector(".cuel-knn-menu__trigger");
    trigger.addEventListener("click", (event) => {
      event.stopPropagation();
      setKnMenuOpen(host, !host.classList.contains("is-open"));
    });
    if (!knMenuListenersBound) {
      knMenuListenersBound = true;
      document.addEventListener("click", (event) => {
        if (knMenuHost && !knMenuHost.contains(event.target)) setKnMenuOpen(knMenuHost, false);
      });
      document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && knMenuHost) setKnMenuOpen(knMenuHost, false);
      });
    }
    for (const item of knMenuItems) host.appendChild(item.proxy);
    renderKnMenu(host);
    anchor.parentNode.insertBefore(host, anchor.nextSibling);
    knMenuHost = host;
    return host;
  }
  var lastLoadedSignature = "";
  function parseUrl(url) {
    try {
      return new URL(url, location.href);
    } catch (e) {
      return null;
    }
  }
  function isSaveDocumentUrl(pathname) {
    return /^\/api\/v1\/projects$/.test(pathname) || /^\/api\/v1\/projects\/[^/]+\/revisions$/.test(pathname);
  }
  function isProjectSnapshotUrl(pathname) {
    return /^\/api\/v1\/projects\/[^/]+$/.test(pathname);
  }
  function buildExtensionRecord(payload) {
    const data = {};
    if (payload?.CUE && typeof payload.CUE === "object" && Object.keys(payload.CUE).length) data.CUE = payload.CUE;
    if (payload?.CUE_CONFIG && typeof payload.CUE_CONFIG === "object" && Object.keys(payload.CUE_CONFIG).length) data.CUE_CONFIG = payload.CUE_CONFIG;
    if (!Object.keys(data).length) return null;
    return { dataVersion: 1, assetIds: [], data };
  }
  var KnnAdapter = class extends Adapter {
    // ---------- 宿主运行时 ----------
    async getWebpackReq() {
      log("KN Next 无 webpack require，跳过");
      return true;
    }
    async getHeart() {
      installHostBlockPatch();
      installLegacyBlinkExtensions();
      try {
        await setupHeartRuntime();
        installLegacyBlinkExtensions();
        return !!heart;
      } catch (e) {
        log("等待 KN Next heart 运行时：", e && e.message ? e.message : e);
        return false;
      }
    }
    registerHostBlocks(ext) {
      registerExtHostBlocks(ext);
    }
    unregisterHostBlocks(extType) {
      unregisterExtHostBlocks(extType);
    }
    needsCompilerInjection() {
      return false;
    }
    supportsRunManager() {
      return false;
    }
    registerDomainFunction(stillHeart, name, func) {
      pendingDomains.set(name, func);
      if (latestRegistry) applyPendingToRegistry(latestRegistry);
    }
    registerAction(stillHeart, id, triggerFunction) {
      pendingActions.set(id, triggerFunction);
      if (latestRegistry) applyPendingToRegistry(latestRegistry);
    }
    // ---------- 编辑器 UI ----------
    async reloadToolbox() {
      mountKnMenu();
      installLegacyBlinkExtensions();
      const workspace = await getWorkspace();
      const toolbox = workspace.toolbox_;
      if (!toolbox) return;
      const children = [...toolbox.children_ || []];
      const seenExtIds = /* @__PURE__ */ new Set();
      for (const child of children) {
        if (!child || typeof child !== "object" || !("__cuelExtId" in child)) continue;
        const id = child.__cuelExtId;
        const ext = exts[id];
        if (!ext || !ext._toolboxXmls || seenExtIds.has(id)) {
          removeToolboxChild(toolbox, child);
        } else seenExtIds.add(id);
      }
      const modern = isModernWorkspace();
      Object.keys(exts).forEach((id) => {
        const ext = exts[id];
        if (!ext?._toolboxXmls) return;
        const existing = toolbox.children_?.find((e) => e.name_ == "ext_" + id);
        if (existing && existing.__cuelToolboxRef === ext._toolboxXmls && existing.__cuelToolboxModern === modern) return;
        if (existing) removeToolboxChild(toolbox, existing);
        const iconSize = "36px";
        const nodeConfig = {
          name: "ext_" + id,
          color: ext.color,
          blocks: modern ? buildModernToolboxNodes(ext) : ext._toolboxXmls
        };
        if (isTurboWarpExt(id)) {
          nodeConfig.text = ext.title;
        } else {
          nodeConfig.icon = { html: `<img src="${ext.icon?.normal}" draggable="false" style="height:${iconSize};width:${iconSize};">` };
        }
        const node = toolbox.new_node(nodeConfig);
        node.__cuelExtId = id;
        node.__cuelToolboxRef = ext._toolboxXmls;
        node.__cuelToolboxModern = modern;
        toolbox.add(node);
      });
    }
    async addMenuButton(text) {
      let anchor = document.querySelector('button[aria-label="文件"]');
      const started = Date.now();
      while (!anchor && Date.now() - started < 3e4) {
        await wait(200);
        anchor = document.querySelector('button[aria-label="文件"]');
      }
      const proxy = document.createElement("button");
      proxy.type = "button";
      proxy.className = "cuel-knn-menu__proxy";
      proxy.dataset.cuelMenuText = text;
      knMenuItems.push({ text, proxy });
      const host = mountKnMenu();
      if (host && !host.contains(proxy)) host.appendChild(proxy);
      if (host) renderKnMenu(host);
      return proxy;
    }
    applyFix() {
      ensureStyles("fixes");
    }
    autoRun() {
      return clickFirstSelector([
        'button[aria-label="运行作品"]',
        '[aria-label="运行作品"]',
        "#btn_trigger",
        "#playerStart"
      ]);
    }
    // ---------- 作品数据持久化 ----------
    async prepareFetchRequest({ url, method, bodyText, getWorkExtPayload: getWorkExtPayload2, error: logError }) {
      if (method !== "POST" || typeof bodyText !== "string") return void 0;
      const parsed = parseUrl(url);
      if (!parsed || !isSaveDocumentUrl(parsed.pathname)) return void 0;
      let payload;
      try {
        payload = JSON.parse(bodyText);
      } catch (e) {
        return void 0;
      }
      const doc = payload && payload.document;
      if (!doc || typeof doc !== "object") return void 0;
      const record = buildExtensionRecord(getWorkExtPayload2());
      const existing = doc.extensions && doc.extensions[CUE_EXT_KEY];
      if (!record && !existing) return void 0;
      const nextDoc = { ...doc };
      if (record) nextDoc.extensions = { ...doc.extensions || {}, [CUE_EXT_KEY]: record };
      else {
        const extensions = { ...doc.extensions || {} };
        delete extensions[CUE_EXT_KEY];
        nextDoc.extensions = extensions;
      }
      const contentHash = await computeContentHash(nextDoc);
      if (!contentHash) {
        logError("KN Next 无法重算 contentHash，跳过扩展数据写入");
        return void 0;
      }
      const originalContentHash = typeof payload.contentHash === "string" ? payload.contentHash : "";
      payload.document = nextDoc;
      payload.contentHash = contentHash;
      log("KN Next 保存时写入扩展数据");
      return {
        body: JSON.stringify(payload),
        meta: { originalContentHash: originalContentHash && originalContentHash !== contentHash ? originalContentHash : "" }
      };
    }
    async handleFetchResponse({ url, method, response, requestMeta, installWorkExtData: installWorkExtData2, error: logError }) {
      if (method === "POST" && requestMeta?.originalContentHash && response && response.ok) {
        const parsedSave = parseUrl(url);
        if (parsedSave && isSaveDocumentUrl(parsedSave.pathname)) {
          try {
            const json2 = await response.clone().json();
            if (json2 && typeof json2 === "object" && typeof json2.contentHash === "string" && json2.contentHash !== requestMeta.originalContentHash) {
              json2.contentHash = requestMeta.originalContentHash;
              return new Response(JSON.stringify(json2), {
                status: response.status,
                statusText: response.statusText,
                headers: { "Content-Type": response.headers.get("Content-Type") || "application/json" }
              });
            }
          } catch (e) {
            logError("KN Next 还原保存回执 contentHash 失败", e);
          }
        }
      }
      if (method !== "GET" || !response || !response.ok) return void 0;
      const parsed = parseUrl(url);
      if (!parsed || !isProjectSnapshotUrl(parsed.pathname)) return void 0;
      let json;
      try {
        json = await response.clone().json();
      } catch (e) {
        return void 0;
      }
      const candidates = [json?.document, json?.body?.document, json?.data?.document];
      let data = null;
      for (const doc of candidates) {
        const record = doc && doc.extensions && doc.extensions[CUE_EXT_KEY];
        if (record && record.dataVersion === 1 && record.data && typeof record.data === "object") {
          data = record.data;
          break;
        }
      }
      if (!data) return void 0;
      const signature = `${parsed.pathname}:${json?.contentHash || ""}:${JSON.stringify(data).length}`;
      if (signature === lastLoadedSignature) return void 0;
      lastLoadedSignature = signature;
      log("KN Next 打开作品，恢复扩展数据");
      const task = (async () => {
        await ensureBlinkLoaded();
        await installWorkExtData2(data);
      })().catch((e) => logError("KN Next 安装作品扩展失败", e));
      await Promise.race([task, wait(INSTALL_WAIT_MS)]);
      return void 0;
    }
  };
  earlyRestoreHostBlocks();
  var knn2 = new KnnAdapter();

  // src/adapters/bn.js
  var BnAdapter = class extends Adapter {
    async getWebpackReq() {
      return true;
    }
    async getHeart() {
      while (!window.HookRuntime) await new Promise((resolve) => requestAnimationFrame(resolve));
      setHeart(HookRuntime.exports.get_webview_runtime().heart.heart);
      log("bn heart", heart);
      return true;
    }
    async reloadToolbox() {
      const workspace = await getWorkspace();
      Object.keys(exts).forEach((id) => {
        workspace.toolbox_.children_.find((e) => e.name_ == "ext_" + id)?.dispose();
        const iconSize = "36px";
        const node = {
          name: "ext_" + id,
          color: exts[id]?.color,
          blocks: exts[id]?._toolboxXmls
        };
        if (isTurboWarpExt(id)) {
          node.text = exts[id]?.title;
        } else {
          node.icon = { html: `<img src="${exts[id]?.icon?.normal}" draggable="false" style="height:${iconSize};width:${iconSize};">` };
        }
        workspace.toolbox_.add(workspace.toolbox_.new_node(node));
      });
    }
    async addMenuButton(text) {
      return void 0;
    }
    autoRun() {
      if (tapFirstSelector([".CUI-player-cover-play-btn", "#playerStart"])) return true;
      try {
        const dsf = window._dsf;
        if (dsf && typeof dsf.postMessage === "function") {
          dsf.postMessage("SET_RUN_STATE", "true");
          return true;
        }
      } catch (e) {
      }
      return false;
    }
  };
  var bn = new BnAdapter();

  // src/adapters/bnPlayer.js
  var lastHeartProbe2 = 0;
  var nativeResponseTextGetter;
  function pickHeartCore(exportsValue) {
    if (exportsValue === null || typeof exportsValue !== "object" && typeof exportsValue !== "function") return void 0;
    for (const key of Object.keys(exportsValue)) {
      let getter;
      try {
        getter = exportsValue[key];
      } catch (e) {
        continue;
      }
      if (typeof getter !== "function") continue;
      let source = "";
      try {
        source = Function.prototype.toString.call(getter);
      } catch (e) {
      }
      if (!source.includes("get_instance")) continue;
      let instance;
      try {
        instance = getter();
      } catch (e) {
        continue;
      }
      if (!instance || typeof instance.get_heart !== "function") continue;
      let core;
      try {
        core = instance.get_heart();
      } catch (e) {
        continue;
      }
      if (core && typeof core.get_registry === "function") return core;
    }
    return void 0;
  }
  function getNativeResponseTextGetter() {
    if (nativeResponseTextGetter) return nativeResponseTextGetter;
    let proto = typeof XMLHttpRequest !== "undefined" ? XMLHttpRequest.prototype : null;
    while (proto) {
      const desc = Object.getOwnPropertyDescriptor(proto, "responseText");
      if (desc && typeof desc.get === "function") {
        nativeResponseTextGetter = desc.get;
        return nativeResponseTextGetter;
      }
      proto = Object.getPrototypeOf(proto);
    }
    return null;
  }
  var BnPlayerAdapter = class extends Adapter {
    hasBlockEditor() {
      return false;
    }
    async getWebpackReq() {
      if (window.__req && typeof window.__req.m === "object") {
        setWebpackReq(window.__req);
        log("复用已有 window.__req");
        return true;
      }
      const reqGetter = (__webpack_require__) => {
        window.__req = __webpack_require__;
        setWebpackReq(__webpack_require__);
        log("已捕获 __webpack_require__（Nemo）");
      };
      if (!window.webpackChunknemo) window.webpackChunknemo = [];
      window.webpackChunknemo.push([["__cue_require_getter__"], {}, reqGetter]);
      while (!window.__req) await new Promise((resolve) => requestAnimationFrame(resolve));
      return true;
    }
    async getHeart() {
      if (heart) return true;
      if (!window.__req) return false;
      const now = Date.now();
      if (now - lastHeartProbe2 < 250) return false;
      lastHeartProbe2 = now;
      const core = probeFactories(window.__req, {
        sourceMatch: (source) => source.includes("get_instance=function") && source.includes("this.instance||"),
        visit: pickHeartCore
      });
      if (!core) return false;
      try {
        if (!core.registry && typeof core.get_registry === "function") core.get_registry();
      } catch (e) {
      }
      setHeart(core);
      log("Nemo heart 已获取");
      return true;
    }
    async reloadToolbox() {
    }
    async addMenuButton(text) {
      return void 0;
    }
    /**
     * Nemo 的作品数据 .bcm 里，扩展数据以 <BN_WORK_EXT_DATA>{json}</BN_WORK_EXT_DATA>
     * 追加在某个实体的 blocksXML 末尾（与原生存档一致）。宿主解析前要把这段剥离掉，
     * 并转换成顶层 CUE 字段交给通用的扩展信任弹窗 / 安装流程。
     */
    interceptXhr({ url, xhr, isWorkDataUrl: isWorkDataUrl2, transformBnWorkData: transformBnWorkData2 }) {
      if (!isWorkDataUrl2(url)) return void 0;
      if (xhr.responseType && xhr.responseType !== "text") return void 0;
      const nativeGet = getNativeResponseTextGetter();
      if (!nativeGet) return void 0;
      try {
        let cached = null;
        Object.defineProperty(xhr, "responseText", {
          configurable: true,
          enumerable: true,
          get() {
            let raw;
            try {
              raw = nativeGet.call(this);
            } catch (e) {
              return "";
            }
            if (!raw || this.readyState !== 4) return raw;
            if (cached === null) cached = transformBnWorkData2 ? transformBnWorkData2(raw) : raw;
            return cached;
          }
        });
      } catch (e) {
      }
      return void 0;
    }
    onExtInstalled() {
      try {
        const runtimeManager = heart?.runtime_manager || heart?.get_runtime_manager?.();
        runtimeManager?.run_mgr?.orf?.program_cache?.clear?.();
      } catch (e) {
      }
    }
    applyFix() {
    }
    autoRun() {
      if (tapFirstSelector([".CUI-player-cover-play-btn", "#playerStart"])) return true;
      try {
        const dsf = window._dsf;
        if (dsf && typeof dsf.postMessage === "function") {
          dsf.postMessage("SET_RUN_STATE", "true");
          return true;
        }
      } catch (e) {
      }
      return false;
    }
  };
  var bnPlayer = new BnPlayerAdapter();

  // src/adapters/index.js
  var REGISTRY = {
    kitten,
    "kitten-p": kittenPlayer,
    kitten4,
    "kitten4-p": kitten4Player,
    kn: kn2,
    "kn-p": knPlayer,
    knn: knn2,
    bn,
    "bn-p": bnPlayer
  };
  var adapter = REGISTRY[env];

  // src/features/toolbox.js
  async function reloadToolbox() {
    await adapter.reloadToolbox();
  }

  // src/features/kn/block-text.js
  var PROBE_KEY = "__cuel_block___";
  var RETRY_INTERVAL = 500;
  var RETRY_LIMIT = 60;
  var TEXT_FIELD_TYPES = /* @__PURE__ */ new Set(["field_input", "field_textinput", "field_number", "field_angle", "field_multiline_input"]);
  var registry = null;
  var hostApi = null;
  var configs = null;
  var pending = /* @__PURE__ */ new Set();
  var retryTimer = 0;
  var retries = 0;
  function isRegistry(value) {
    if (!value || typeof value !== "object" && typeof value !== "function") return false;
    if (typeof value.NX !== "function" || typeof value.i !== "function" || typeof value.s8 !== "function") return false;
    try {
      if (value.NX(PROBE_KEY)) return true;
    } catch (e) {
    }
    try {
      value.s8(PROBE_KEY);
      return false;
    } catch (e) {
      if (!String(e && e.message).includes("No instance of type")) return false;
    }
    try {
      value.i(PROBE_KEY, PROBE_KEY);
      return value.NX(PROBE_KEY) && value.s8(PROBE_KEY) === PROBE_KEY;
    } catch (e) {
      return false;
    }
  }
  function getRegistry() {
    if (registry) return registry;
    if (!webpackReq) return null;
    const pick = (value) => isRegistry(value) ? value : void 0;
    let found = scanCachedModules(webpackReq, pick);
    if (!found) found = probeFactories(webpackReq, { sourceMatch: (source) => source.includes("No instance of type"), visit: pick });
    if (found) {
      registry = found;
      log("文本互转：已找到宿主单例注册表");
    }
    return registry || null;
  }
  var pickHostApi = (value) => value && typeof value.initBcmTranslatorBlockOptions === "function" && typeof value.getBcmTranslatorConfigOptions === "function" ? value : void 0;
  function getHostApi() {
    if (hostApi) return hostApi;
    if (!webpackReq) return null;
    const found = scanCachedModules(webpackReq, pickHostApi);
    if (found) hostApi = found;
    return hostApi || null;
  }
  var locatedLoader;
  function findTextApiLoader() {
    if (locatedLoader !== void 0) return locatedLoader;
    locatedLoader = null;
    const factories = webpackReq && webpackReq.m;
    if (!factories) return null;
    for (const id of Object.keys(factories)) {
      let source;
      try {
        source = typeof factories[id] === "function" ? factories[id].toString() : "";
      } catch (e) {
        continue;
      }
      if (!source.includes("blockGenerater") || !source.includes("Promise.all(")) continue;
      const bind = source.match(/\.bind\(\s*[\w$]+\s*,\s*(\d+)\s*\)/);
      if (!bind) continue;
      const chunks = [...source.matchAll(/\.e\((\d+)\)/g)].map((match) => match[1]);
      locatedLoader = { moduleId: bind[1], chunks: [...new Set(chunks)] };
      break;
    }
    return locatedLoader;
  }
  var hostApiTask = null;
  function loadHostApi() {
    if (hostApi) return Promise.resolve(hostApi);
    if (hostApiTask) return hostApiTask;
    hostApiTask = (async () => {
      const located = findTextApiLoader();
      if (!located) return null;
      const req = webpackReq;
      if (typeof req.e === "function" && located.chunks.length) {
        try {
          await Promise.all(located.chunks.map((id) => req.e(Number(id))));
        } catch (e) {
          log("文本互转：宿主依赖 chunk 加载失败", e && e.message);
        }
      }
      try {
        const api = req(Number(located.moduleId));
        if (pickHostApi(api)) {
          hostApi = api;
          log("文本互转：已拉起宿主翻译器模块");
        }
      } catch (e) {
        log("文本互转：翻译器模块实例化失败", e && e.message);
      }
      return hostApi || null;
    })().finally(() => {
      hostApiTask = null;
    });
    return hostApiTask;
  }
  function useSingletons(table) {
    try {
      const generater = table.s8("blockGenerater");
      const parser = table.s8("blockParser");
      if (!generater || !generater.configOptions || !parser || !parser.configOptions) return null;
      configs = [generater.configOptions, parser.configOptions];
      hookReadPoint(generater, parser);
      log("文本互转：已接入宿主配置");
      return configs;
    } catch (e) {
      return null;
    }
  }
  function hookReadPoint(generater, parser) {
    const hook = (target, key) => {
      const original = target[key];
      if (typeof original !== "function" || original.__cuelHooked) return;
      const wrapped = function(...args) {
        try {
          runSweep();
        } catch (e) {
          log("文本互转：读取前补登记失败", e && e.message);
        }
        return original.apply(this, args);
      };
      wrapped.__cuelHooked = true;
      target[key] = wrapped;
    };
    hook(parser, "parse");
    hook(generater, "generateBlockJsons");
  }
  function initWithHostApi(table, api) {
    if (!table.NX("blockGenerater") || !table.NX("blockParser")) {
      try {
        api.initBcmTranslatorBlockOptions();
      } catch (e) {
        log("文本互转：宿主单例暂时建不起来", e && e.message);
        return null;
      }
    }
    return useSingletons(table);
  }
  function ensureConfigs() {
    if (configs) return configs;
    const table = getRegistry();
    if (!table) return null;
    if (table.NX("blockGenerater") && table.NX("blockParser")) return useSingletons(table);
    const api = getHostApi();
    return api ? initWithHostApi(table, api) : null;
  }
  var ensureTask = null;
  function ensureConfigsAsync() {
    if (configs) return Promise.resolve(configs);
    if (ensureTask) return ensureTask;
    ensureTask = (async () => {
      const table = getRegistry();
      if (!table) return null;
      if (table.NX("blockGenerater") && table.NX("blockParser")) return useSingletons(table);
      const api = getHostApi() || await loadHostApi();
      return api ? initWithHostApi(table, api) : null;
    })().finally(() => {
      ensureTask = null;
    });
    return ensureTask;
  }
  var escapeChar = (ch) => `_${ch.charCodeAt(0).toString(16).toUpperCase()}_`;
  var sanitize = (text) => String(text).replace(/[^a-zA-Z0-9_$\u4e00-\u9fa5]/g, escapeChar);
  var staticText = (message) => String(message || "").replace(/%\{[^}]*\}/g, "").replace(/%\d+/g, "").replace(/\s+/g, "");
  function readArgs(raw) {
    if (typeof raw === "function") {
      try {
        raw = raw();
      } catch (e) {
        return [];
      }
    }
    return Array.isArray(raw) ? raw : [];
  }
  function readMessage(def) {
    const texts = [];
    const args = [];
    for (let index = 0; index < 8; index++) {
      const message = def[`message${index}`];
      const raw = def[`args${index}`];
      if (message === void 0 && raw === void 0) {
        if (index === 0) continue;
        break;
      }
      if (typeof message === "string") texts.push(message);
      if (raw !== void 0) args.push(...readArgs(raw));
    }
    return { text: texts.join(""), args };
  }
  function readOptions(arg) {
    let list = arg.options;
    if (!list) return null;
    if (typeof list === "function") {
      try {
        list = list();
      } catch (e) {
        return null;
      }
    }
    if (list && typeof list === "object" && !Array.isArray(list) && list.menu_generator_advanced) {
      list = list.menu_generator_advanced;
      if (typeof list === "function") {
        try {
          list = list();
        } catch (e) {
          return null;
        }
      }
    }
    if (!Array.isArray(list)) {
      if (list && typeof list === "object") {
        const map2 = {};
        for (const key of Object.keys(list)) {
          if (typeof list[key] === "string") map2[key] = list[key];
        }
        return Object.keys(map2).length ? map2 : null;
      }
      return null;
    }
    const map = {};
    const collect = (items) => {
      for (const item of items) {
        if (Array.isArray(item)) {
          if (item.length >= 2) map[String(item[1])] = String(item[0]);
        } else if (item && typeof item === "object") {
          if (item.type === "group" && Array.isArray(item.options)) collect(item.options);
          else if (item.value !== void 0) map[String(item.value)] = String(item.text ?? item.value);
        }
      }
    };
    collect(list);
    return Object.keys(map).length ? map : null;
  }
  function normalizeCheck(check) {
    const list = Array.isArray(check) ? check : check === void 0 || check === null ? [] : [check];
    if (list.includes("Boolean")) return "Boolean";
    if (list.includes("String") || list.includes("Array")) return "String";
    if (!list.length) return "String";
    return "Number";
  }
  function toArgSpec(arg) {
    if (!arg || typeof arg !== "object") return null;
    if (arg.type === "input_statement") return { type: "input_statement", name: arg.name || "DO" };
    if (arg.type === "input_value") {
      if (arg.check === "undefined") return null;
      const check = normalizeCheck(arg.check);
      const spec = { type: "input_value", name: arg.name || "VALUE", check };
      if (arg.value !== void 0 && arg.value !== null && arg.value !== "" && check !== "Boolean") {
        spec.defaultValue = check === "Number" ? { type: "math_number", is_shadow: true, fields: { NUM: String(arg.value) }, is_output: true } : { type: "text", is_shadow: true, fields: { TEXT: String(arg.value) }, is_output: true };
      }
      return spec;
    }
    if (arg.type === "field_colour") return { type: "input_field", name: arg.name || "colour" };
    const options = readOptions(arg);
    if (options) return { type: "input_field", name: arg.name || "NAME", options };
    if (TEXT_FIELD_TYPES.has(arg.type)) {
      const fallback = arg.type === "field_number" || arg.type === "field_angle" ? "NUM" : "TEXT";
      return { type: "input_field", name: arg.name || fallback };
    }
    return null;
  }
  function dedupeNames(args) {
    const used = /* @__PURE__ */ new Set();
    for (const spec of args) {
      let name = spec.name;
      let index = 2;
      while (used.has(name)) name = `${spec.name}${index++}`;
      used.add(name);
      spec.name = name;
    }
    return args;
  }
  function blockTemplate(def, message) {
    return typeof def.knText === "string" && def.knText.trim() ? def.knText : message.text;
  }
  function pickArgs(template, args) {
    const picked = [];
    const used = /* @__PURE__ */ new Set();
    for (const match of template.matchAll(/%(\d+)/g)) {
      const index = Number(match[1]);
      if (used.has(index)) continue;
      const arg = args[index - 1];
      if (!arg) continue;
      used.add(index);
      picked.push(arg);
    }
    return picked;
  }
  function knTextPrefixOf(ext) {
    const prefix = typeof ext.knTextPrefix === "string" ? ext.knTextPrefix : ext.type;
    return sanitize(prefix);
  }
  function buildExtEntries(ext, exists = () => false) {
    const entries = {};
    const chineseNameDict = {};
    const returnValues = [];
    const names = [];
    const types = [];
    const prefix = knTextPrefixOf(ext);
    const defs = ext && Array.isArray(ext._blocks) ? ext._blocks : [];
    for (const def of defs) {
      if (!def || typeof def.type !== "string" || !def.type) continue;
      let keyword;
      let args;
      try {
        const message = readMessage(def);
        const template = blockTemplate(def, message);
        const name = staticText(template) || def.type;
        const base2 = sanitize(prefix ? `${prefix}_${name}` : name) || sanitize(def.type);
        keyword = base2;
        if (/^\d/.test(keyword)) keyword = `_${keyword}`;
        let index = 2;
        while (exists(keyword) || entries[keyword]) keyword = `${base2}_${index++}`;
        const rawArgs = typeof def.knText === "string" && def.knText.trim() ? pickArgs(template, message.args) : message.args;
        args = dedupeNames(rawArgs.map(toArgSpec).filter(Boolean));
      } catch (e) {
        log("文本互转：跳过无法转换的积木", def.type, e);
        continue;
      }
      entries[keyword] = { type: def.type, args };
      chineseNameDict[keyword] = def.type;
      if (def.output !== void 0) returnValues.push(def.type);
      names.push(keyword);
      types.push(def.type);
    }
    return { entries, chineseNameDict, returnValues, names, types };
  }
  var ORPHAN_KEY = "__orphan__";
  var records = /* @__PURE__ */ new Map();
  function dropEntries(config, record) {
    if (!record) return;
    for (const name of record.names) {
      delete config.blocksOptions[name];
      delete config.chineseNameDict[name];
    }
    for (const type of record.types) delete config.extensionDict[type];
    if (Array.isArray(config.returnValues)) config.returnValues = config.returnValues.filter((type) => !record.types.includes(type));
    if (Array.isArray(config.topBlocks)) config.topBlocks = config.topBlocks.filter((type) => !record.types.includes(type));
  }
  function mergeEntries(config, built, ownerKey, displayName) {
    if (!built.types.length) return;
    Object.assign(config.blocksOptions, built.entries);
    Object.assign(config.chineseNameDict, built.chineseNameDict);
    for (const type of built.returnValues) {
      if (Array.isArray(config.returnValues) && !config.returnValues.includes(type)) config.returnValues.push(type);
    }
    for (const type of built.types) config.extensionDict[type] = displayName;
    const record = records.get(ownerKey) || { names: [], types: [] };
    for (const name of built.names) if (!record.names.includes(name)) record.names.push(name);
    for (const type of built.types) if (!record.types.includes(type)) record.types.push(type);
    records.set(ownerKey, record);
  }
  function applyExt(config, ext) {
    dropEntries(config, records.get(ext.type));
    records.delete(ext.type);
    const built = buildExtEntries(ext, (name) => !!config.blocksOptions[name]);
    mergeEntries(config, built, ext.type, ext.type);
    if (built.types.length) log("文本互转：扩展积木已接入", ext.type, built.types.length);
  }
  function ownerOfBlockType(type) {
    for (const key of Object.keys(exts)) {
      if (type.startsWith(`ext_${key}_`)) return key;
    }
    return null;
  }
  function fallbackText(owner, type) {
    const prefix = owner ? `ext_${owner}_` : "ext_";
    return type.startsWith(prefix) ? type.slice(prefix.length) : type;
  }
  function sweepExtBlocks(config) {
    const registered = window.Blockly && window.Blockly.Blocks;
    const workspace = window.Blockly && window.Blockly.mainWorkspace;
    const groups = /* @__PURE__ */ new Map();
    const add = (type, def) => {
      const key = ownerOfBlockType(type) || ORPHAN_KEY;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(def);
    };
    for (const type of Object.keys(registered || {})) {
      if (!type.startsWith("ext_") || config.extensionDict[type]) continue;
      const owner = ownerOfBlockType(type);
      let def;
      try {
        def = getBlockDefine(type);
      } catch (e) {
        def = void 0;
      }
      if (!def || def.type !== type) def = { type, message0: fallbackText(owner, type) };
      add(type, def);
    }
    let blocks = [];
    try {
      blocks = workspace && typeof workspace.get_all_blocks === "function" ? workspace.get_all_blocks() : [];
    } catch (e) {
      blocks = [];
    }
    for (const block of blocks) {
      const type = block && block.type;
      if (typeof type !== "string" || !type.startsWith("ext_") || config.extensionDict[type]) continue;
      add(type, { type, message0: fallbackText(ownerOfBlockType(type), type) });
    }
    for (const [key, defs] of groups) {
      const displayName = key === ORPHAN_KEY ? "ext" : key;
      const built = buildExtEntries({ type: displayName, _blocks: defs }, (name) => !!config.blocksOptions[name]);
      mergeEntries(config, built, key, displayName);
      log("文本互转：补登记画布/注册表里的扩展积木", key, built.types.length);
    }
  }
  function runSweep() {
    if (!configs) return;
    for (const config of configs) {
      try {
        sweepExtBlocks(config);
      } catch (e) {
        log("文本互转：补登记失败", e && e.message);
      }
    }
  }
  function applyPending() {
    if (!isEnv(ENV.KN, ENV.KN_PLAYER)) return true;
    if (!pending.size) return true;
    const target = ensureConfigs();
    if (!target) return false;
    for (const extType of [...pending]) {
      const ext = exts[extType];
      if (!ext) {
        pending.delete(extType);
        continue;
      }
      try {
        for (const config of target) applyExt(config, ext);
      } catch (e) {
        error("文本互转：注入失败", extType, e);
      }
      pending.delete(extType);
    }
    runSweep();
    return true;
  }
  function scheduleRetry() {
    if (retryTimer || retries >= RETRY_LIMIT) return;
    retryTimer = setTimeout(() => {
      retryTimer = 0;
      retries++;
      if (applyPending()) return;
      ensureConfigsAsync().then((ready) => {
        if (ready && applyPending()) return;
        scheduleRetry();
      });
    }, RETRY_INTERVAL);
  }
  function registerExtBlockText(ext) {
    if (!isEnv(ENV.KN, ENV.KN_PLAYER)) return;
    if (!ext || typeof ext.type !== "string" || !Array.isArray(ext._blocks)) return;
    pending.add(ext.type);
    retries = 0;
    if (applyPending()) return;
    log("文本互转：宿主尚未就绪，按需拉起翻译器模块");
    ensureConfigsAsync().then((ready) => {
      if (ready && applyPending()) return;
      scheduleRetry();
    });
  }
  function unregisterExtBlockText(extType) {
    if (!isEnv(ENV.KN, ENV.KN_PLAYER)) return;
    pending.delete(extType);
    const record = records.get(extType);
    if (!record) return;
    if (configs) for (const config of configs) dropEntries(config, record);
    records.delete(extType);
    log("文本互转：扩展积木已撤出", extType);
  }

  // src/features/compiler.js
  var statementInputs = /* @__PURE__ */ new Map();
  function collectStatementInputNames(block) {
    const names = [];
    if (!block) return names;
    for (let i2 = 0; block[`args${i2}`]; i2++) {
      const args = block[`args${i2}`];
      if (!Array.isArray(args)) continue;
      for (const arg of args) {
        if (arg && arg.type === "input_statement") names.push(arg.name || "DO");
      }
    }
    return names;
  }
  function registerExtensionStatements(ext) {
    if (!ext || !Array.isArray(ext._blocks)) return;
    unregisterExtensionStatements(ext.type);
    for (const block of ext._blocks) {
      const names = collectStatementInputNames(block);
      if (names.length) statementInputs.set(block.type, { owner: ext.type, names });
    }
  }
  function unregisterExtensionStatements(extType) {
    for (const [blockType, meta] of statementInputs) {
      if (meta.owner === extType) statementInputs.delete(blockType);
    }
  }
  function getStatementInputNames(blockType) {
    return statementInputs.get(blockType)?.names;
  }
  function findOptiCompiler(runMgr) {
    if (!runMgr) return null;
    const factories = [];
    try {
      if (runMgr.interpreter_factory) factories.push(runMgr.interpreter_factory);
    } catch {
    }
    try {
      if (runMgr.orf) factories.push(runMgr.orf);
    } catch {
    }
    try {
      if (runMgr.drf) factories.push(runMgr.drf);
    } catch {
    }
    for (const factory of factories) {
      const compiler = factory?.program_cache?.opti_compiler || factory?.opti_compiler;
      if (compiler) return compiler;
    }
    return null;
  }
  function statementNamesForAst(ast) {
    if (!ast || typeof ast.type !== "string") return null;
    const declared = getStatementInputNames(ast.type);
    if (declared && declared.length) return declared;
    if (ast.type.startsWith("ext_") && Array.isArray(ast.child_block) && ast.child_block.some(Boolean)) {
      return ["DO"];
    }
    return null;
  }
  function injectStatementCallbacks(paramsResult, ast, names) {
    const paramsExpr = this.opt_params(paramsResult.dynamic_data_id);
    const children = Array.isArray(ast.child_block) ? ast.child_block : [];
    const extra = [];
    const runtimeManagerExpr = this.keyword && this.keyword.runtime_manager;
    names.forEach((name, index) => {
      const key = JSON.stringify(String(name));
      const child = children[index];
      if (!child) {
        extra.push([paramsExpr, "[", key, "] = function () {};"]);
        return;
      }
      const open = this.state.push_yield_level(child);
      const body = this.compile_statement(child);
      const reset = this.state.create_yield_reset_point();
      const close = this.state.pop_yield_level(child);
      const inner = [open, body ? body.statements : "", reset, close];
      if (runtimeManagerExpr) {
        extra.push([
          paramsExpr,
          "[",
          key,
          "] = function () {",
          "var _rm = ",
          runtimeManagerExpr,
          ";",
          "var _wasBlocked = _rm && _rm.running_interpreter_was_blocked;",
          "if (_wasBlocked) _rm.running_interpreter_was_blocked = false;",
          "try {",
          inner,
          "} finally {",
          "if (_wasBlocked) _rm.running_interpreter_was_blocked = true;",
          "}",
          "};"
        ]);
      } else {
        extra.push([paramsExpr, "[", key, "] = function () {", inner, "};"]);
      }
    });
    if (extra.length) {
      if (!Array.isArray(paramsResult.statements)) paramsResult.statements = [];
      paramsResult.statements.push(extra);
    }
  }
  function runDebugChild(runner, parentBlock, childBlock, baseFrame) {
    if (!runner || !childBlock || typeof runner.step_eval_dispatch !== "function") return false;
    const frame = baseFrame || runner.current_frame;
    const state = runner.program_state;
    if (!frame || !state || !frame.dynamic_data) return false;
    const savedFrame = runner.current_frame;
    const savedBlock = runner.current_block;
    const savedFrameBlock = frame.current_block;
    const savedState = {
      procStackChanged: state.proc_stack_changed,
      hasExpression: state.has_expression_return_value,
      expression: state.expression_return_value,
      procHasReturn: state.proc_has_return_value,
      procReturn: state.proc_return_value
    };
    const savedNProcCalls = runner.n_procedure_calls;
    const savedNWarp = runner.n_warp_iterations;
    const baseStackLen = Array.isArray(state.proc_stack) ? state.proc_stack.length : 0;
    const runMgr = runner.run_mgr;
    const wasBlocked = !!(runMgr && runMgr.running_interpreter_was_blocked);
    try {
      if (wasBlocked) runMgr.running_interpreter_was_blocked = false;
      if (typeof runner.reset_subtree_state === "function") {
        try {
          runner.reset_subtree_state(childBlock);
        } catch (_) {
        }
      }
      runner.current_frame = frame;
      runner.current_block = childBlock;
      frame.current_block = childBlock;
      state.proc_stack_changed = false;
      state.has_expression_return_value = false;
      state.expression_return_value = void 0;
      let completed = false;
      let yielded = false;
      let guard = 0;
      while (!yielded) {
        if (++guard > 1e6) break;
        if (state.proc_stack_changed) {
          state.proc_stack_changed = false;
          const topFrame = runner.get_stack_frame();
          runner.current_frame = topFrame;
          runner.current_block = topFrame.current_block;
          if (topFrame === frame && runner.current_block === parentBlock) {
            completed = true;
            break;
          }
          const maxCalls = runner.max_procedure_calls_per_interpreter_step;
          if (maxCalls != void 0 && runner.n_procedure_calls > maxCalls) {
            yielded = true;
            break;
          }
        }
        if (runner.current_frame === frame && runner.current_block === parentBlock) {
          completed = true;
          break;
        }
        const block = runner.current_block;
        if (!block) break;
        const res = runner.step_eval_dispatch();
        if (res === 2 || res === 3) {
          yielded = true;
          break;
        }
        if (res === 0) {
          const util = runner.util || {};
          const loopBlock = util.block?.get_first_ancestor_satisfying?.(
            block,
            util.block?.is?.loop_block
          );
          if (!loopBlock) break;
          const cache = runner.current_frame.dynamic_data?.[loopBlock.id]?.break_cache;
          if (cache) {
            runner.current_frame.n_warp_parents = cache.n_warp_parents;
            runner.current_frame.target_entity_id = cache.target_entity_id;
          }
          runner.reset_subtree_state(loopBlock);
          runner.current_block = loopBlock;
          runner.current_frame.current_block = loopBlock;
          continue;
        }
        if (!res || typeof res !== "object") break;
        switch (res.kind) {
          case 4:
          // EvalArg
          case 5:
          // EvalChild
          case 6:
          // EvalWarp
          case 7:
            runner.current_frame.current_block = res.block;
            runner.current_block = res.block;
            break;
          case 8:
            runner.push_onto_proc_stack(
              res.proc_id,
              res.parameters,
              runner.current_frame.target_entity_id,
              runner.current_block.id
            );
            break;
          case 9:
            if (runner.current_frame === frame || state.proc_stack.length <= baseStackLen) {
              yielded = true;
              break;
            }
            state.proc_stack.pop();
            if (res.has_return_value) {
              state.proc_has_return_value = true;
              state.proc_return_value = res.return_value;
            } else {
              state.proc_has_return_value = false;
              state.proc_return_value = void 0;
            }
            state.proc_stack_changed = true;
            break;
          case 1: {
            const current = runner.current_block;
            if (res.has_value) {
              state.expression_return_value = res.value;
              state.has_expression_return_value = true;
            }
            runner.current_frame.dynamic_data[current.id] = {};
            const mustYield = !res.never_needs_to_yield && runner.must_yield();
            const next = runner.next_block();
            if (!next) {
              if (runner.current_frame !== frame && state.proc_stack.length > baseStackLen) {
                state.proc_stack.pop();
                state.proc_stack_changed = true;
                break;
              }
              completed = true;
              yielded = true;
              break;
            }
            runner.current_frame.current_block = next;
            runner.current_block = next;
            if (mustYield) yielded = true;
            break;
          }
          default:
            yielded = true;
            break;
        }
      }
      return completed;
    } finally {
      if (wasBlocked && runMgr) runMgr.running_interpreter_was_blocked = true;
      if (Array.isArray(state.proc_stack) && state.proc_stack.length > baseStackLen) {
        state.proc_stack.length = baseStackLen;
      }
      state.proc_stack_changed = savedState.procStackChanged;
      state.has_expression_return_value = savedState.hasExpression;
      state.expression_return_value = savedState.expression;
      state.proc_has_return_value = savedState.procHasReturn;
      state.proc_return_value = savedState.procReturn;
      runner.n_procedure_calls = savedNProcCalls;
      runner.n_warp_iterations = savedNWarp;
      runner.current_frame = savedFrame;
      runner.current_block = savedBlock;
      frame.current_block = savedFrameBlock;
    }
  }
  function wrapDebugRunner(runner) {
    if (!runner || runner.__cueExtStatementDebugWrapped) return runner;
    runner.__cueExtStatementDebugWrapped = true;
    const raw = runner.domain_functions;
    if (!raw || typeof raw !== "object") return runner;
    const wrapped = {};
    for (const type of Object.keys(raw)) {
      const fn = raw[type];
      if (typeof fn !== "function") {
        wrapped[type] = fn;
        continue;
      }
      wrapped[type] = function(params, ...rest) {
        const block = runner.current_block;
        if (params && typeof params === "object" && block) {
          const names = statementNamesForAst(block);
          if (names && names.length) {
            const children = Array.isArray(block.child_block) ? block.child_block : [];
            const frame = runner.current_frame;
            names.forEach((name, index) => {
              const child = children[index];
              if (!child) {
                params[name] = function() {
                };
                return;
              }
              params[name] = function() {
                return runDebugChild(runner, block, child, frame);
              };
            });
          }
        }
        return fn.apply(raw, [params, ...rest]);
      };
    }
    runner.domain_functions = wrapped;
    return runner;
  }
  function installDebugRunnerInjection(runMgr) {
    const drf = runMgr && runMgr.drf;
    if (!drf || typeof drf.create !== "function") return false;
    if (drf.__cueExtStatementDebugInjected) return true;
    const origCreate = drf.create;
    drf.create = function(...args) {
      const runner = origCreate.apply(this, args);
      try {
        wrapDebugRunner(runner);
      } catch (e) {
        error("扩展语句槽调试解释器注入失败", e);
      }
      return runner;
    };
    drf.__cueExtStatementDebugInjected = true;
    log("扩展语句槽调试解释器注入完成");
    return true;
  }
  function installCompilerInjection(runMgr) {
    const compiler = findOptiCompiler(runMgr);
    if (!compiler) return false;
    installDebugRunnerInjection(runMgr);
    if (compiler.__cueExtStatementCompilerInjected) return true;
    if (typeof compiler.compile_domain_functions !== "function" || typeof compiler.compile_params !== "function") {
      error("扩展语句槽注入失败：宿主编译器接口不匹配（缺少 compile_domain_functions / compile_params）");
      compiler.__cueExtStatementCompilerInjected = true;
      return true;
    }
    if (typeof window !== "undefined" && !window.__cue_func) {
      window.__cue_func = {
        ext_DEBUG_func: (codeBlock) => setTimeout(codeBlock, 10)
      };
    }
    const origCompileDomainFunctions = compiler.compile_domain_functions;
    const origCompileParams = compiler.compile_params;
    const domainStack = [];
    compiler.compile_domain_functions = function(ast) {
      domainStack.push({ ast, injected: false });
      try {
        return origCompileDomainFunctions.call(this, ast);
      } finally {
        domainStack.pop();
      }
    };
    compiler.compile_params = function(name, params) {
      const result = origCompileParams.call(this, name, params);
      const frame = domainStack[domainStack.length - 1];
      if (!frame || frame.injected || !frame.ast) return result;
      const expectedName = "__domain_block_" + frame.ast.type + "_" + frame.ast.id + "__";
      if (name !== expectedName) return result;
      const names = statementNamesForAst(frame.ast);
      if (!names || !names.length) return result;
      frame.injected = true;
      injectStatementCallbacks.call(this, result, frame.ast, names);
      return result;
    };
    compiler.__cueExtStatementCompilerInjected = true;
    log("扩展语句槽编译器注入完成");
    return true;
  }

  // src/features/turbowarp.js
  var DEFAULT_COLOR = "#4C97FF";
  var DEFAULT_ICON = "https://creation.codemao.cn/coconut/web/1.22.0-0/static/media/tab.906ad81b.svg";
  var BLOCK_TYPE = {
    COMMAND: "command",
    REPORTER: "reporter",
    BOOLEAN: "Boolean",
    HAT: "hat",
    EVENT: "event",
    DATA: "data",
    BUTTON: "button",
    LABEL: "label",
    NOTE: "note",
    LOOP: "loop"
  };
  var ARGUMENT_TYPE = {
    STRING: "string",
    NUMBER: "number",
    BOOLEAN: "Boolean",
    COLOR: "color",
    ANGLE: "angle",
    MATRIX: "matrix",
    NOTE: "note",
    IMAGE: "image",
    COSTUME: "costume",
    SOUND: "sound"
  };
  var TARGET_TYPE = {
    SPRITE: "sprite",
    STAGE: "stage"
  };
  function normalizeColor(color) {
    if (typeof color !== "string") return null;
    let s = color.trim();
    if (/^#[0-9a-fA-F]{3}$/.test(s)) {
      s = "#" + s.slice(1).split("").map((c) => c + c).join("");
    }
    if (/^#[0-9a-fA-F]{6}$/.test(s)) return s.toUpperCase();
    return null;
  }
  function sanitizeIdent(raw, fallback = "x") {
    let s = String(raw ?? "").replace(/[^A-Za-z0-9_]/g, "_");
    if (!s) s = fallback;
    if (/^[0-9]/.test(s)) s = "_" + s;
    return s;
  }
  function uniqueName(name, used) {
    let candidate = name;
    let n = 2;
    while (used.has(candidate)) candidate = `${name}_${n++}`;
    used.add(candidate);
    return candidate;
  }
  function makeLooseStub() {
    let stub;
    const target = function() {
    };
    stub = new Proxy(target, {
      get(t, prop) {
        if (prop === "then") return void 0;
        if (prop === "toJSON") return () => void 0;
        if (prop === "toString") return () => "";
        if (prop === "valueOf") return () => 0;
        if (prop === Symbol.toPrimitive) return (hint) => hint === "string" ? "" : 0;
        if (prop === Symbol.iterator) return function* () {
        };
        if (prop === Symbol.asyncIterator) return void 0;
        if (prop === "length") return 0;
        if (prop === "prototype") return t.prototype;
        return stub;
      },
      apply() {
        return stub;
      },
      construct() {
        return stub;
      },
      has() {
        return false;
      }
    });
    return stub;
  }
  function withLooseFallback(target) {
    const fallback = makeLooseStub();
    return new Proxy(target, {
      get(t, prop, receiver) {
        if (prop in t) return Reflect.get(t, prop, receiver);
        if (typeof prop === "symbol") return void 0;
        return fallback;
      }
    });
  }
  function argTypeOf(argDef) {
    const raw = argDef && argDef.type !== void 0 ? argDef.type : ARGUMENT_TYPE.STRING;
    return String(raw).toLowerCase();
  }
  function checkOf(argDef) {
    const t = argTypeOf(argDef);
    if (t === "boolean") return "Boolean";
    if (t === "number" || t === "angle") return "Number";
    return "String";
  }
  function defaultArgValue(argDef) {
    if (!argDef || typeof argDef !== "object") return "";
    const t = argTypeOf(argDef);
    const hasDefault = argDef.defaultValue !== void 0 && argDef.defaultValue !== null;
    if (t === "boolean") {
      if (!hasDefault) return false;
      return !(argDef.defaultValue === false || argDef.defaultValue === 0 || argDef.defaultValue === "" || argDef.defaultValue === "0" || argDef.defaultValue === "false");
    }
    if (t === "number" || t === "angle") {
      if (hasDefault && Number.isFinite(Number(argDef.defaultValue))) return Number(argDef.defaultValue);
      return t === "angle" ? 90 : 0;
    }
    if (t === "color") return hasDefault ? String(argDef.defaultValue) : "#000000";
    return hasDefault ? String(argDef.defaultValue) : "";
  }
  function createScratchBridge() {
    const listeners = /* @__PURE__ */ new Map();
    const translations = /* @__PURE__ */ new Map();
    let startHatsHandler = null;
    const addListener = (event, cb, once = false) => {
      if (typeof cb !== "function") return;
      if (!listeners.has(event)) listeners.set(event, []);
      listeners.get(event).push({ cb, once });
    };
    const removeListener = (event, cb) => {
      const list = listeners.get(event);
      if (!list) return;
      const index = list.findIndex((item) => item.cb === cb);
      if (index !== -1) list.splice(index, 1);
    };
    const dispatch = (event, ...args) => {
      const list = listeners.get(event);
      if (!list) return;
      for (const item of [...list]) {
        if (item.once) removeListener(event, item.cb);
        try {
          item.cb(...args);
        } catch (e) {
          error(`TurboWarp 运行时事件 ${event} 回调出错`, e);
        }
      }
    };
    const emitter = {
      on(event, cb) {
        addListener(event, cb, false);
      },
      addListener(event, cb) {
        addListener(event, cb, false);
      },
      off(event, cb) {
        removeListener(event, cb);
      },
      removeListener(event, cb) {
        removeListener(event, cb);
      },
      once(event, cb) {
        addListener(event, cb, true);
      },
      emit(event, ...args) {
        dispatch(event, ...args);
      }
    };
    const canvas = withLooseFallback({
      width: 480,
      height: 360,
      getBoundingClientRect() {
        return { left: 0, top: 0, width: 480, height: 360, right: 480, bottom: 360 };
      },
      addEventListener() {
      },
      removeEventListener() {
      },
      requestPointerLock() {
      },
      exitPointerLock() {
      }
    });
    const renderer = withLooseFallback({
      canvas,
      requestRedraw() {
      },
      draw() {
      }
    });
    const mouse = withLooseFallback({
      _scratchX: 0,
      _scratchY: 0,
      _clientX: 0,
      _clientY: 0,
      getScratchX: () => 0,
      getScratchY: () => 0,
      getIsDown: () => false
    });
    const keyboard = withLooseFallback({ getKeyIsDown: () => false });
    const clock = withLooseFallback({
      projectTimer: () => 0,
      projectTimerWithTimestamp: () => 0,
      resetProjectTimer() {
      }
    });
    const ioDevices = withLooseFallback({
      mouse,
      keyboard,
      clock,
      video: makeLooseStub()
    });
    const extensionManager = {
      isExtensionLoaded: () => false,
      getExtensionIdForOpcode: () => null
    };
    const runtime = withLooseFallback({
      ...emitter,
      targets: [],
      startHats(opcode, fields) {
        if (typeof startHatsHandler === "function") return startHatsHandler(opcode, fields);
      },
      getEditingTarget: () => null,
      getTargetForStage: () => null,
      getSpriteTargetByName: () => null,
      getAllTargets: () => [],
      requestRedraw() {
      },
      stopAll() {
      },
      extensionManager,
      renderer,
      ioDevices,
      audioEngine: makeLooseStub()
    });
    const vm = withLooseFallback({
      ...emitter,
      runtime,
      editingTarget: null
    });
    const Cast = {
      toNumber(value) {
        const n = Number(value);
        return Number.isNaN(n) ? 0 : n;
      },
      toString(value) {
        return String(value);
      },
      toBoolean(value) {
        return !(value === false || value === 0 || value === "" || value === "0" || value === "false" || value === null || value === void 0);
      },
      compare(a, b) {
        const na = Number(a);
        const nb = Number(b);
        if (a !== "" && b !== "" && !Number.isNaN(na) && !Number.isNaN(nb)) return na - nb;
        const sa = String(a).toLowerCase();
        const sb = String(b).toLowerCase();
        return sa < sb ? -1 : sa > sb ? 1 : 0;
      }
    };
    const translate = (msg, vars) => {
      if (msg && typeof msg === "object") msg = msg.default ?? msg.id ?? "";
      const key = String(msg ?? "");
      let out;
      for (const locale of ["zh-cn", "zh"]) {
        const dict = translations.get(locale);
        if (!dict) continue;
        const val = dict[key] ?? dict["_" + key];
        if (typeof val === "string") {
          out = val;
          break;
        }
      }
      if (out === void 0) out = key;
      if (vars && typeof vars === "object") {
        out = out.replace(/\{([A-Za-z0-9_]+)\}/g, (m, k) => k in vars ? String(vars[k]) : m);
      }
      return out;
    };
    translate.setup = (dict) => {
      if (!dict || typeof dict !== "object") return;
      for (const locale of Object.keys(dict)) {
        const entries = dict[locale];
        if (!entries || typeof entries !== "object") continue;
        const merged = translations.get(locale) || {};
        Object.assign(merged, entries);
        translations.set(locale, merged);
      }
    };
    const canFetch = (url) => typeof url === "string" && /^https?:\/\//i.test(url);
    const Scratch = {
      ArgumentType: { ...ARGUMENT_TYPE },
      BlockType: { ...BLOCK_TYPE },
      TargetType: { ...TARGET_TYPE },
      Cast,
      extensions: {
        unsandboxed: true,
        register() {
        }
      },
      vm,
      renderer,
      translate,
      canFetch,
      fetch(url, options) {
        if (!canFetch(url)) return Promise.reject(new Error("Fetch is not allowed"));
        return fetch(url, options);
      },
      canOpen: canFetch,
      open(url) {
        const openFn = typeof globalThis !== "undefined" ? globalThis.open : void 0;
        if (typeof openFn === "function") openFn(url);
      }
    };
    return {
      Scratch,
      setStartHatsHandler(fn) {
        startHatsHandler = fn;
      },
      hasListeners() {
        return listeners.size > 0;
      },
      dispatch(event, payload) {
        dispatch(event, payload);
      }
    };
  }
  function isTurboWarpSource(code) {
    if (typeof code !== "string") return false;
    if (/exports\s*\.\s*extension\s*=/.test(code)) return false;
    if (/\bScratch\s*\.\s*extensions\s*\.\s*register\b/.test(code)) return true;
    return /\bScratch\s*\./.test(code) && /getInfo\s*\(/.test(code) && /BlockType|ArgumentType/.test(code);
  }
  function stripArgTokens(text, pairs) {
    const names = new Set(pairs.map((p) => p.twName));
    return text.replace(/\[([^\]]+)\]/g, (m, name) => names.has(name) ? "" : m).replace(/\s+/g, " ").trim();
  }
  async function resolveMenuOptions(menuRef, menus, instance) {
    try {
      let menuDef = menuRef;
      if (typeof menuRef === "string") {
        menuDef = Object.prototype.hasOwnProperty.call(menus, menuRef) ? menus[menuRef] : [];
      }
      let items = Array.isArray(menuDef) ? menuDef : menuDef && typeof menuDef === "object" ? menuDef.items : void 0;
      if (typeof items === "string") {
        const fn = instance ? instance[items] : void 0;
        items = typeof fn === "function" ? await fn.call(instance) : [];
      } else if (typeof items === "function") {
        items = await items.call(instance);
      }
      if (items && typeof items.then === "function") items = await items;
      if (!Array.isArray(items)) items = [];
      const options = [];
      for (const item of items) {
        if (item === null || item === void 0) continue;
        if (typeof item === "object") {
          const value = item.value !== void 0 ? String(item.value) : String(item.text ?? "");
          const text = String(item.text ?? item.value ?? "");
          options.push([text, value]);
        } else {
          const s = String(item);
          options.push([s, s]);
        }
      }
      return options.length ? options : [["-", ""]];
    } catch (e) {
      error("TurboWarp 菜单解析失败", menuRef, e);
      return [["-", ""]];
    }
  }
  function isProjectRunning() {
    const status = heart && heart.runtime_data ? heart.runtime_data.run_status : void 0;
    if (status === void 0) return true;
    return status === 0;
  }
  function startTicker({ isAlive, onFrame }) {
    let stopped = false;
    const schedule = () => {
      if (stopped) return;
      if (typeof requestAnimationFrame === "function") {
        requestAnimationFrame(tick);
      } else {
        const timer = setTimeout(tick, 50);
        if (timer && typeof timer.unref === "function") timer.unref();
      }
    };
    const tick = () => {
      if (stopped) return;
      try {
        if (!isAlive()) {
          stopped = true;
          return;
        }
        if (isProjectRunning()) onFrame();
      } catch (e) {
        error("TurboWarp 运行循环出错", e);
      }
      schedule();
    };
    schedule();
  }
  async function translateTurboWarp(code, options = {}) {
    const fileName = String(options.fileName || "extension.js").replace(/[\\/:*?"<>|]/g, "_");
    const bridge = createScratchBridge();
    const { Scratch } = bridge;
    let instance = null;
    Scratch.extensions.register = (ext) => {
      instance = ext;
    };
    try {
      const runner = new Function(
        "Scratch",
        `${code}
//# sourceURL=${SCRIPT_NAME}/turbowarp/${fileName}.js`
      );
      runner(Scratch);
    } catch (e) {
      const err = new Error(`TurboWarp 扩展执行失败：${e && e.message ? e.message : e}`);
      err.cause = e;
      throw err;
    }
    if (!instance) throw new Error("TurboWarp 扩展未调用 Scratch.extensions.register(...)");
    let info;
    try {
      info = typeof instance.getInfo === "function" ? instance.getInfo() : null;
      if (info && typeof info.then === "function") info = await info;
    } catch (e) {
      const err = new Error(`TurboWarp 扩展 getInfo() 执行失败：${e && e.message ? e.message : e}`);
      err.cause = e;
      throw err;
    }
    if (!info || typeof info !== "object") {
      throw new Error("TurboWarp 扩展 getInfo() 未返回有效对象");
    }
    return buildCueExtension({ instance, info, bridge });
  }
  async function buildCueExtension({ instance, info, bridge }) {
    const rawId = String(info.id ?? "turbowarp");
    const extType = "TW_" + sanitizeIdent(rawId, "ext").slice(0, 48);
    const colorHex = normalizeColor(info.color1) || DEFAULT_COLOR;
    const iconUrl = typeof info.menuIconURI === "string" && info.menuIconURI ? info.menuIconURI : typeof info.blockIconURI === "string" && info.blockIconURI ? info.blockIconURI : DEFAULT_ICON;
    const title = String(info.name ?? info.id ?? "TurboWarp 扩展");
    const blockList = Array.isArray(info.blocks) ? info.blocks : [];
    const menus = info.menus && typeof info.menus === "object" ? info.menus : {};
    const methods = [];
    const events = [];
    const toolbox = [];
    const usedNames = /* @__PURE__ */ new Set();
    const hats = [];
    const hatByOpcode = /* @__PURE__ */ new Map();
    const emitEvent = (eventType, params) => {
      try {
        const runtimeManager = heart && heart.runtime_manager;
        if (!runtimeManager || typeof runtimeManager.send_action !== "function") return;
        runtimeManager.send_action({
          id: `ext_${extType}_${eventType}`,
          namespace: "",
          parameters: params || {}
        });
      } catch (e) {
        error("TurboWarp 事件触发失败", eventType, e);
      }
    };
    const getBlockFn = (block, opcode) => {
      const target = instance || {};
      if (typeof block.func === "function") return block.func;
      const name = typeof block.func === "string" ? block.func : opcode;
      const fn = target[name];
      return typeof fn === "function" ? fn : null;
    };
    const makeTwUtils = (cueUtils, branches = []) => {
      const target = cueUtils && cueUtils.actor !== void 0 && cueUtils.actor !== null ? cueUtils.actor : makeLooseStub();
      return {
        target,
        thread: null,
        stackFrame: null,
        startHats: (opcode, fields) => triggerHats(opcode, fields),
        startBranch: (branchNum = 1) => {
          const num = Number(branchNum);
          const index = Number.isFinite(num) && num >= 1 ? num - 1 : 0;
          const cb = branches[index] || branches[0];
          if (typeof cb === "function") return cb();
        }
      };
    };
    const buildArgs = (pairs, source) => {
      const args = {};
      const src = source && typeof source === "object" ? source : {};
      for (const pair of pairs) {
        let value = src[pair.cueName];
        if (value === void 0 && pair.cueName !== pair.twName) value = src[pair.twName];
        if (value === void 0 || value === null) value = pair.defaultValue;
        args[pair.twName] = value;
      }
      return args;
    };
    const toEventParams = (handler, args) => {
      const params = {};
      for (const pair of handler.pairs) params[pair.cueName] = args[pair.twName];
      return params;
    };
    const invokeBlock = (handler, args, cueUtils, branches) => {
      const fn = getBlockFn(handler.block, handler.opcode);
      if (typeof fn !== "function") {
        throw new Error(`TurboWarp 扩展「${title}」缺少积木函数：${handler.opcode}`);
      }
      return fn.call(instance, args, makeTwUtils(cueUtils, branches));
    };
    const evaluateHat = (handler, fields, forkEvent) => {
      const args = buildArgs(handler.pairs, fields || {});
      if (forkEvent) {
        emitEvent(handler.eventType, toEventParams(handler, args));
        return;
      }
      const fn = getBlockFn(handler.block, handler.opcode);
      if (typeof fn !== "function") {
        emitEvent(handler.eventType, toEventParams(handler, args));
        return;
      }
      let result;
      try {
        result = fn.call(instance, args, makeTwUtils(null, []));
      } catch (e) {
        error(`TurboWarp 帽子积木 ${handler.opcode} 执行失败`, e);
        return;
      }
      const done = (ok) => {
        if (ok) emitEvent(handler.eventType, toEventParams(handler, args));
      };
      if (result && typeof result.then === "function") {
        result.then(done).catch((e) => error(`TurboWarp 帽子积木 ${handler.opcode} 执行失败`, e));
      } else {
        done(result);
      }
    };
    function triggerHats(fullOpcode, fields) {
      if (typeof fullOpcode !== "string") return;
      let handler = hatByOpcode.get(fullOpcode);
      if (!handler) {
        const prefix = rawId + "_";
        if (fullOpcode.startsWith(prefix)) {
          handler = hatByOpcode.get(fullOpcode.slice(prefix.length));
        }
      }
      if (!handler) {
        log("TurboWarp startHats 未匹配到已翻译的帽子积木:", fullOpcode);
        return;
      }
      evaluateHat(handler, fields, handler.kind === "event");
    }
    bridge.setStartHatsHandler((opcode, fields) => triggerHats(opcode, fields));
    const buildArgPairs = async (block) => {
      const rawArgs = block.arguments && typeof block.arguments === "object" ? block.arguments : {};
      const pairs = [];
      const cueUsed = /* @__PURE__ */ new Set();
      for (const twName of Object.keys(rawArgs)) {
        const argDef = rawArgs[twName] || {};
        const cueName = uniqueName(sanitizeIdent(twName, "arg"), cueUsed);
        let spec;
        let defaultValue;
        if (argDef.menu !== void 0) {
          const options = await resolveMenuOptions(argDef.menu, menus, instance);
          defaultValue = pickMenuDefault(argDef, options);
          spec = {
            type: "field_dropdown",
            name: cueName,
            value: defaultValue,
            options
          };
        } else {
          spec = makeInputSpec(cueName, argDef);
          defaultValue = spec.value !== void 0 ? spec.value : defaultArgValue(argDef);
        }
        pairs.push({ twName, cueName, argDef, spec, defaultValue });
      }
      return pairs;
    };
    const resolveBlockText = async (block, pairs) => {
      let text = block.text;
      if (typeof text === "function") {
        const defaults = {};
        for (const p of pairs) defaults[p.twName] = p.defaultValue;
        try {
          text = await text.call(instance, defaults);
        } catch (e) {
          text = "";
        }
      } else if (text && typeof text.then === "function") {
        text = await text;
      }
      return String(text ?? "");
    };
    const parseMessage = (rawText, pairs) => {
      const pairByTw = new Map(pairs.map((p) => [p.twName, p]));
      const usedTw = /* @__PURE__ */ new Set();
      const ordered = [];
      const args0 = [];
      let message0 = "";
      let i2 = 0;
      while (i2 < rawText.length) {
        if (rawText[i2] === "[") {
          const close = rawText.indexOf("]", i2 + 1);
          if (close > i2 + 1) {
            const name = rawText.slice(i2 + 1, close);
            const pair = pairByTw.get(name);
            if (pair && !usedTw.has(name)) {
              usedTw.add(name);
              ordered.push(pair);
              args0.push(pair.spec);
              message0 += "%" + args0.length;
              i2 = close + 1;
              continue;
            }
          }
        }
        message0 += rawText[i2++];
      }
      for (const pair of pairs) {
        if (usedTw.has(pair.twName)) continue;
        usedTw.add(pair.twName);
        ordered.push(pair);
        args0.push(pair.spec);
        message0 += (message0 === "" || message0.endsWith(" ") ? "" : " ") + "%" + args0.length;
      }
      return { message0, args0, ordered };
    };
    for (let index = 0; index < blockList.length; index++) {
      const block = blockList[index];
      if (typeof block === "string") {
        if (/^-{3,}$/.test(block.trim())) {
          toolbox.push({ type: "label", text: "————————" });
        }
        continue;
      }
      if (!block || typeof block !== "object") continue;
      const kind = normalizeBlockKind(block.blockType);
      if (kind === "button") continue;
      if (kind === "label") {
        const text = String(block.text ?? "").trim();
        if (text) toolbox.push({ type: "label", text });
        continue;
      }
      const opcode = String(block.opcode ?? `block_${index}`);
      const name = uniqueName(sanitizeIdent(opcode, "block"), usedNames);
      const pairs = await buildArgPairs(block);
      const rawText = await resolveBlockText(block, pairs);
      if (kind === "hat" || kind === "event") {
        const eventText = stripArgTokens(rawText, pairs) || opcode;
        const paramDefs = pairs.map((p) => ({
          type: p.cueName,
          text: p.cueName,
          check: checkOf(p.argDef)
        }));
        events.push({
          type: name,
          text: eventText,
          icon: iconUrl,
          color: colorHex,
          params: paramDefs
        });
        const handler2 = {
          kind,
          eventType: name,
          block,
          opcode,
          pairs,
          isEdge: kind === "hat" && block.isEdgeActivated !== false,
          wasTrue: false,
          busy: false,
          loggedError: false
        };
        hats.push(handler2);
        hatByOpcode.set(opcode, handler2);
        hatByOpcode.set(`${rawId}_${opcode}`, handler2);
        hatByOpcode.set(`${extType}_${name}`, handler2);
        if (!block.hideFromPalette) toolbox.push({ type: "event", block: name });
        continue;
      }
      let { message0, args0 } = parseMessage(rawText, pairs);
      const branchNames = [];
      const branchCount = Number(block.branchCount);
      if (Number.isFinite(branchCount) && branchCount > 0) {
        for (let b = 0; b < Math.floor(branchCount); b++) {
          const slotName = b === 0 ? "SUBSTACK" : `SUBSTACK${b + 1}`;
          branchNames.push(slotName);
          const placeholder = `%${args0.length + 1}`;
          args0.push({ type: "input_statement", name: slotName });
          message0 += (message0 === "" || message0.endsWith(" ") ? "" : " ") + placeholder;
        }
      }
      const handler = { block, opcode, pairs };
      const method = {
        type: name,
        message0: message0 || " ",
        args0,
        inputsInline: true,
        function(params, cueUtils) {
          const args = buildArgs(pairs, params);
          const branches = branchNames.map((slot) => params ? params[slot] : void 0);
          return invokeBlock(handler, args, cueUtils, branches);
        }
      };
      if (kind === "boolean") {
        method.output = "Boolean";
      } else if (kind === "reporter") {
        method.output = ["String", "Number", "Boolean"];
      }
      methods.push(method);
      if (!block.hideFromPalette) toolbox.push({ type: "method", block: name });
    }
    const evaluateEdgeHats = () => {
      for (const handler of hats) {
        if (!handler.isEdge || handler.busy) continue;
        const fn = getBlockFn(handler.block, handler.opcode);
        if (typeof fn !== "function") continue;
        const args = buildArgs(handler.pairs, {});
        let result;
        try {
          result = fn.call(instance, args, makeTwUtils(null, []));
        } catch (e) {
          if (!handler.loggedError) {
            handler.loggedError = true;
            error(`TurboWarp 帽子积木 ${handler.opcode} 轮询失败`, e);
          }
          continue;
        }
        if (result && typeof result.then === "function") {
          handler.busy = true;
          result.then((ok) => finishEdgeHat(handler, args, ok)).catch((e) => error(`TurboWarp 帽子积木 ${handler.opcode} 轮询失败`, e)).finally(() => {
            handler.busy = false;
          });
        } else {
          finishEdgeHat(handler, args, result);
        }
      }
    };
    const finishEdgeHat = (handler, args, ok) => {
      const truthy = !!ok;
      if (truthy && !handler.wasTrue) {
        emitEvent(handler.eventType, toEventParams(handler, args));
      }
      handler.wasTrue = truthy;
    };
    const ext = {
      type: extType,
      title,
      icon: iconUrl,
      color: colorHex,
      methods,
      events,
      toolbox,
      // 标记来源：积木盒对 TW 扩展不使用图标，改用文字
      _turbowarp: true
    };
    const hasEdgeHats = hats.some((h) => h.isEdge);
    if (hasEdgeHats || bridge.hasListeners()) {
      startTicker({
        isAlive: () => exts[extType] === ext,
        onFrame: () => {
          bridge.dispatch("BEFORE_EXECUTE", {});
          evaluateEdgeHats();
        }
      });
    }
    return ext;
  }
  function makeInputSpec(cueName, argDef) {
    const t = argTypeOf(argDef);
    if (t === "boolean") {
      const spec = { type: "input_value", name: cueName, check: "Boolean" };
      if (argDef.defaultValue !== void 0 && argDef.defaultValue !== null) {
        spec.value = defaultArgValue(argDef);
      }
      return spec;
    }
    if (t === "number" || t === "angle") {
      const value2 = defaultArgValue(argDef);
      return { type: "input_value", name: cueName, value: value2, check: "Number" };
    }
    const value = defaultArgValue(argDef);
    return { type: "input_value", name: cueName, value, check: "String" };
  }
  function pickMenuDefault(argDef, options) {
    const first = options.length ? options[0][1] : "";
    if (!argDef || argDef.defaultValue === void 0 || argDef.defaultValue === null) return first;
    const dv = String(argDef.defaultValue);
    if (options.some((o) => o[1] === dv)) return dv;
    const byText = options.find((o) => o[0] === dv);
    return byText ? byText[1] : first;
  }
  function normalizeBlockKind(blockType) {
    const raw = String(blockType ?? "").toLowerCase();
    switch (raw) {
      case "reporter":
        return "reporter";
      case "boolean":
        return "boolean";
      case "hat":
        return "hat";
      case "event":
        return "event";
      case "label":
        return "label";
      case "button":
        return "button";
      default:
        return "command";
    }
  }

  // src/features/install.js
  var utils = {
    isPlayer,
    getEnv: () => env,
    /**
     * 注册程序启动时的回调
     * @param {Function} callback - 回调函数
     * @returns {Function} 取消注册的函数
     */
    onStart: (callback) => {
      const readStatus = () => {
        const data = heart.runtime_data;
        if (!data) return void 0;
        if (typeof data.is_running === "function") return data.is_running();
        if (typeof data.run_status === "number") return data.run_status === 0;
        if (typeof data.run_status === "boolean") return data.run_status;
        if (typeof data.running === "boolean") return data.running;
        return void 0;
      };
      let lastValue = readStatus();
      const timer = setInterval(() => {
        const current = readStatus();
        if (current === true && lastValue !== true) {
          callback(current);
        }
        lastValue = current;
      }, 100);
      return () => clearInterval(timer);
    },
    /**
     * 注册程序停止时的回调
     * @param {Function} callback - 回调函数
     * @returns {Function} 取消注册的函数
     */
    onStop: (callback) => {
      const readStatus = () => {
        const data = heart.runtime_data;
        if (!data) return void 0;
        if (typeof data.is_running === "function") return data.is_running();
        if (typeof data.run_status === "number") return data.run_status === 0;
        if (typeof data.run_status === "boolean") return data.run_status;
        if (typeof data.running === "boolean") return data.running;
        return void 0;
      };
      let lastValue = readStatus();
      const timer = setInterval(() => {
        const current = readStatus();
        if (current === false && lastValue === true) {
          callback(current);
        }
        lastValue = current;
      }, 100);
      return () => clearInterval(timer);
    }
  };
  var i = 1;
  async function installExt(extCode, rewrite = true, fileName = `TMP_${i}`) {
    try {
      let customHexColor = function(color) {
        if (!Blockly2) return color;
        const colorId = "EXT_" + color.replace("#", "");
        Blockly2.theme.block_color[colorId] = {
          fill: color,
          border: darkenColor(color),
          layer: darkenColor(color)
        };
        return `%{BKY_${colorId}}`;
      }, defineEventParamClone = function(blockId, text, color) {
        if (!Blockly2) return;
        Blockly2.Blocks["__clone__" + blockId] = {
          init: function() {
            const __IS_PC__ = env !== ENV.BN;
            let thisBlock = this;
            this.append_dummy_input().append_field(text);
            this.set_output(true);
            this.set_inputs_inline(true);
            this.set_colour(color, darkenColor(color));
            this.on_mouse_down = function(event) {
              let eventGroup = Blockly2.events.get_group();
              if (Blockly2.events.set_group(eventGroup || true), __IS_PC__ && 0 !== event.button) return event.preventDefault(), void event.stopPropagation();
              let gesture = thisBlock.workspace.get_gesture(event);
              log("on_mouse_down", event, gesture);
              if (gesture) {
                let o = gesture.handle_move.bind(gesture), s = gesture.handle_up.bind(gesture), aaaa = 0, u = false;
                gesture.handle_move = function(i2) {
                  if (u) o(i2);
                  else if (aaaa < 10) aaaa++;
                  else if (gesture.is_dragging_block = true, true) {
                    let s2 = function() {
                      Blockly2.events.disable();
                      const newBlock = thisBlock.workspace.new_block(blockId), thisBlockPos = thisBlock.get_relative_to_surface_xy();
                      return newBlock.move_by(thisBlockPos), newBlock.init_svg(), newBlock.render(), Blockly2.events.enable(), Blockly2.events.is_enabled(), newBlock;
                    }();
                    s2.select();
                    gesture.handle_block_start(event, s2);
                    gesture.target_block = s2;
                    u = true;
                  } else gesture.cancel();
                };
                gesture.handle_up = function(t) {
                  s(t);
                  Blockly2.events.set_group(eventGroup);
                };
              }
            };
          }
        };
      }, generateValueXml = function(name, value, check) {
        if (!Array.isArray(check)) check = [check];
        if (check[0] === "Array" && check.length === 1) return `<value name="${name}"><shadow type="pure_list_get"/></value>`;
        if (check[0] === "Boolean" && check.length === 1 && value !== void 0) return `<value name="${name}"><shadow type="logic_boolean"><field name="BOOL">${value ? "true" : "false"}</field></shadow></value>`;
        if (check[0] === "Boolean" && check.length === 1 && value === void 0) return `<value name="${name}"><empty type="logic_empty"><field name="BOOL"></field></empty></value>`;
        if (check[0] === "Number" && check.length === 1) return `<value name="${name}"><shadow type="math_number"><field name="NUM">${value || 0}</field></shadow></value>`;
        if (check.includes("String")) return `<value name="${name}"><shadow type="text" visible="visible"><field name="TEXT">${value || ""}</field></shadow></value>`;
        return "";
      }, generateBlockXml = function(blockType, gap) {
        const blockDef = ext._blocks.find((b) => b.type === blockType);
        if (!blockDef) {
          error(`未找到block定义: ${blockType}`);
          return `<block type="${blockType}"${gap ? ` gap="${gap}"` : ""}></block>`;
        }
        let valuesXml = "";
        for (let i2 = 0; blockDef[`args${i2}`]; i2++) {
          if (Array.isArray(blockDef[`args${i2}`])) {
            blockDef[`args${i2}`].forEach((arg, index) => {
              switch (arg.type) {
                case "input_value":
                  valuesXml += generateValueXml(arg.name, arg.value, arg.check || "String");
                  break;
                case "field_dropdown":
                  valuesXml += `<field name="${arg.name}">${arg.value}</field>`;
                  break;
              }
            });
          }
        }
        return `<block type="${blockType}"${gap ? ` gap="${gap}"` : ""}>${valuesXml}</block>`;
      }, regDomainFunction = function(name, func) {
        adapter.registerDomainFunction(heart, name, func);
      }, regAction = function(id) {
        adapter.registerAction(heart, id, (...args) => {
          log(id, "trigger", ...args);
        });
      };
      const exports = { extension: {} };
      const extUtils = Object.create(utils);
      extUtils.emitEvent = (eventId, params) => {
        const runtimeManager = heart.runtime_manager || heart.get_runtime_manager?.();
        runtimeManager?.send_action?.({
          id: "ext_" + ext.type + "_" + eventId,
          namespace: "",
          parameters: params
        });
      };
      let ext;
      if (isTurboWarpSource(extCode)) {
        ext = await translateTurboWarp(extCode, { fileName });
      } else {
        new Function(
          "require",
          "exports",
          `${extCode}//# sourceURL=${SCRIPT_NAME}/${fileName}.cue.js`
        )((module) => {
          switch (module) {
            case "utils":
              return extUtils;
          }
        }, exports);
        ext = exports.extension;
      }
      i++;
      if (exts[ext.type]) {
        if (!rewrite) return;
        if (!confirm(`${ext.title}(${ext.type})已存在，是否覆盖？`)) return;
      }
      ext._sourceCode = extCode;
      if (!ext.icon) ext.icon = "";
      if (typeof ext.icon === "string")
        ext.icon = {
          normal: ext.icon,
          selected: ext.icon
        };
      const hasBlockEditor = adapter.hasBlockEditor();
      const Blockly2 = hasBlockEditor ? await getBlockly() : null;
      ext._blocks = ext.methods.map((method) => {
        const block = { ...method, type: "ext_" + ext.type + "_" + method.type };
        if (!block.color) block.color = ext.color;
        block.colour = block.color;
        if (typeof block.output === "undefined") {
          if (typeof block.previousStatement === "undefined") block.previousStatement = true;
          if (typeof block.nextStatement === "undefined") block.nextStatement = true;
          if (typeof block.inputsInline === "undefined") block.inputsInline = true;
        }
        if (env !== ENV.KITTEN3) block.colour = customHexColor(block.colour);
        return block;
      });
      ext.events.forEach((event) => {
        event.color = event.color || "#608FEE";
        let messageIndex = 2;
        const block = {
          type: "ext_" + ext.type + "_" + event.type,
          message0: "%1" + event.text,
          args0: [{ type: "field_icon", is_head: true, src: event.icon, width: 38, height: 38, alt: "*" }],
          nextStatement: true,
          inputsInline: true,
          colour: event.color
        };
        if (env !== ENV.KITTEN3) block.colour = customHexColor(block.colour);
        if (event.params)
          event.params.forEach((param) => {
            block.message0 += `%${messageIndex}`;
            messageIndex++;
            block.args0.push({
              type: "input_value",
              name: param.text,
              check: "undefined"
            });
            const paramBlockType = `ext_${ext.type}_${event.type}__event_param__${param.type}`;
            ext._blocks.push({
              type: paramBlockType,
              message0: param.text,
              args0: [],
              inputsInline: true,
              colour: env !== ENV.KITTEN3 ? customHexColor(event.color) : event.color,
              output: param.check
            });
            defineEventParamClone(paramBlockType, param.text, event.color);
          });
        ext._blocks.push(block);
      });
      if (Blockly2)
        ext._blocks.forEach((block) => {
          Blockly2.Blocks[block.type] = {
            init: function() {
              this.jsonInit(block);
            }
          };
        });
      adapter.registerHostBlocks(ext);
      if (env === ENV.KN && Blockly2?.mainWorkspace) {
        let createSvg = function(name, attrs) {
          let d = "xlink:";
          void 0 === attrs && (attrs = {});
          let svg = document.createElementNS("http://www.w3.org/2000/svg", name);
          for (let attr in attrs)
            if (0 === attr.indexOf(d)) {
              let s = attr.slice(d.length);
              svg.setAttributeNS("http://www.w3.org/1999/xlink", s, attrs[attr]);
            } else svg.setAttribute(attr, attrs[attr]);
          return svg;
        };
        Blockly2.mainWorkspace.register_flyout_button(ext.type, function() {
          let btn = createSvg("foreignObject", { height: "64px", width: "calc(100% - 30px)" });
          btn.appendChild(
            textToHtml(`
                    <div id="${ext.type}" class="TitleButton_titleWrapper__sCPDn">
                        <div class="TitleButton_title__wIGFc">
                            <span>${ext.title}</span>
                            <span class="cuel-ext-title__sep">·</span>
                            <span class="cuel-ext-title__type">${ext.type}</span>
                        </div>
                    </div>
                `)
          );
          return {
            svg_group: btn,
            update_callback: function(btn2) {
              return void 0;
            }
          };
        });
        Blockly2.mainWorkspace.register_flyout_button(ext.type + "_remove_button", function() {
          let btn = createSvg("foreignObject", { height: "24px", width: "24px" });
          btn.appendChild(
            textToHtml(`
                    <div class="HardwareRemoveButton_button__isJ0s">
                        <i class="IconFont_wrapper__FPeRA">
                            <svg width="1em" height="1em" fill="currentColor" aria-hidden="true" focusable="false">
                                <use xlink:href="#ic_trash"></use>
                            </svg>
                        </i>
                    </div>
                `)
          );
          btn.addEventListener("click", function() {
            Blockly2.mainWorkspace.toolbox_.clear_selection();
            exts[ext.type] = void 0;
            unregisterExtBlockText(ext.type);
            unregisterExtensionStatements(ext.type);
            reloadToolbox();
            knNewToast(`已卸载「${ext.title}」(${ext.type})`, "icn_success", 5e3);
          });
          return {
            svg_group: btn,
            update_callback: function(btn2) {
              return void 0;
            }
          };
        });
      }
      const keepKnButtons = hasBlockEditor && env !== ENV.KNN;
      ext._toolboxXmls = hasBlockEditor ? [
        ...keepKnButtons ? [
          textToXml(`<button type="${ext.type}" callbackkey="${ext.type}" position="fixed" top="0" height="64px" width="calc(100% - 30px)">`),
          textToXml(`<button type="blank_title" callbackkey="blank_title" height="40px" width="100%"/>`),
          textToXml(`<button type="${ext.type}_remove_button" callbackkey="flyout_remove_button" position="fixed" height="24px" width="24px" top="20" right="8"/>`)
        ] : [],
        ...ext.toolbox.map((item) => {
          switch (item.type) {
            case "xml":
              return item.text;
            case "method":
              return generateBlockXml("ext_" + ext.type + "_" + item.block, item.gap);
            case "event":
              const params = ext.events.find((e) => e.type === item.block)?.params || [];
              return `<block type="${"ext_" + ext.type + "_" + item.block}">${params.map(({ text, type }) => `<value name="${text}"><block type="__clone__ext_${ext.type}_${item.block}__event_param__${type}"></block></value>`).join("")}</block>`;
            case "label":
              return `<label type="flyout_line" width="234" height="17" text="${item.text}" web-class="${SCRIPT_NAME}_extLabel"/>`;
            default:
              return `<label type="flyout_line" width="234" height="17" text="未知类型工具箱项：${item.type}" web-class="${SCRIPT_NAME}_extLabel"/>`;
          }
        }).map(textToXml)
      ] : [];
      if (hasBlockEditor && env === ENV.KITTEN3 && !ext._turbowarp) injectStyle(kitten3CategoryStyle(ext));
      exts[ext.type] = ext;
      registerExtensionStatements(ext);
      while (!heart?.registry?.domain_function) await new Promise((resolve) => requestAnimationFrame(resolve));
      ext._blocks.forEach((block) => {
        const func = function(params, interpreterId, entityId, utils2, blockId, currentFrame) {
          function console_(type, msgs) {
            if (env === ENV.KN)
              kn.ErrorCollector.addError({
                id: blockId,
                visible: true,
                color: "",
                entityId,
                entityName: "",
                entityUlr: "",
                screenId: "",
                screenName: "",
                currentFrame,
                blinkErrorTitle: block.type,
                type: type === "warn" ? "warning" : type,
                blinkErrorText: msgs.join(" "),
                description: msgs.join(" ")
              });
            console[type](...msgs);
          }
          try {
            const utils3 = {
              ...extUtils,
              interpreterId,
              entityId,
              blockId,
              currentFrame,
              console: {
                log: (...msgs) => {
                  console_("log", msgs);
                },
                warn: (...msgs) => {
                  console_("warn", msgs);
                },
                error: (...msgs) => {
                  console_("error", msgs);
                }
              },
              actor: (() => adapter.getStageTarget(entityId))()
            };
            return block.function(params, utils3, utils3);
          } catch (e) {
            console_("error", [e.stack]);
          }
        };
        extBlockFunc[block.type] = func;
        regDomainFunction(block.type, func);
      });
      ext.events.forEach((event) => {
        regAction(`ext_${ext.type}_${event.type}`);
        if (event.params)
          event.params.forEach((param) => {
            const paramBlockType = `ext_${ext.type}_${event.type}__event_param__${param.type}`;
            regDomainFunction(paramBlockType, async (_, __, ___, utils2) => {
              if (typeof utils2?.get_action_parameter === "function") {
                const value = await utils2.get_action_parameter(param.type);
                if (value !== void 0) return value;
                while (utils2.get_action_parameter(param.type) === void 0) {
                  await new Promise((resolve) => requestAnimationFrame(resolve));
                }
                return utils2.get_action_parameter(param.type);
              }
              log(utils2.runtime_manager);
              const getActionParam = () => utils2.runtime_manager.interpreters[Object.keys(utils2.runtime_manager.interpreters).find((key) => key.startsWith("__action_responder_interpreter__"))].action_parameters;
              while (!getActionParam()) await new Promise((resolve) => requestAnimationFrame(resolve));
              return getActionParam()[param.type];
            });
          });
      });
      adapter.onExtInstalled?.();
      log(ext.type, "installed", ext);
      registerExtBlockText(ext);
      knNewToast(`已安装「${ext.title}」(${ext.type})`, "icn_success", 5e3);
    } catch (e) {
      error(`扩展安装失败：${fileName}`, e);
      if (env === ENV.KN && kn.DialogApi?.openMessage)
        kn.DialogApi.openMessage([
          {
            key: Blockly.utils.gen_uid(),
            message: "扩展安装时出错",
            description: e.stack
          }
        ]);
      else knNewToast("扩展安装时出错：" + e, "icn_error", 1e4);
    }
  }

  // src/features/expose.js
  window._t = {
    _testMethods: {},
    getBlockDefine,
    newBlock: (blockId) => {
      const newBlock = Blockly.mainWorkspace.new_block(blockId);
      newBlock.init_svg(), newBlock.render();
    },
    testMethod: (method) => {
      const testID = String(Math.floor(Math.random() * 899999) + 1e5);
      _t._testMethods[testID] = method;
      installExt(`
const utils = require("utils");
exports.extension = {
    type: "TEST_${testID}",
    title: "${testID}",
    icon: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADAAAAAwCAYAAABXAvmHAAADTklEQVR4AexYy1HcQBB90m4AdgaQAb6bNcrAKuw7ZAARGCIAR2B8dlGyIxC1y91kYGdg7gjk1z3gXX1Wms/uuig0Na3SdE+/ntejGUkT45mXgcD/nsBhBoYZCMzA8AgFJjDYfT0zkOVbuJweILs+U7mcHiHLXwWPtgVg9QSy6Rkw/oU4+gKURypxJLo/UFvLKAJUcYBv0zWb5UDEQWNJoS27JrElZg/16ghks0+Mv0fpqSUfLe3b08/OvDoCQEfmUSskUdP4Nu0JZPkOF2b7YhQb4LBIoy18y5uzJQtdF/+saUN7sSeAcc6FKYsxb+4oYxn8FUO4CLsvVBm8iSFrJFuwdN46EMANTNmBBNKARoF094qSOMnHRMgaAMViggBiQ8pTLLnvlLjTWjEWKZtPwAzEgBqY2pCqGMSqDF5jWaHaE0iTW6BIiLpAYvQTsnWGCIhRHTxnMmEsRrKo9gQErEGCixGQBRcgigEWJoYJ0hhsWVY3AgIqAYriWG77pfwNiKA/o4Ip2HAr7gTs8bmwJ9tIKQCzi7UUBwJriR8MOhAITmEgwAuYAfmGz2Yl9/u5jPXFE5i7mrtg1uNI7Fq3etNiBiLZ4+t+m2q/7wtkQaA4JMhJVaILtldco3MC1uLcJ9R11n4CaXLDj7TTiuDutBPVy3j3uRIj3WXMhC/CbrB+Au3+/W/Wdr8urRemHwF95esnQteAHGzEUkwHl8eufgTUOZ5/z2s75BJ/9/WOfR1R3H319m04lj8aKkuFP4Hx+J1ljL5ufPaL3sW6DMSPgJy0AbLlYQWF/9OjnP/ZWz5Y7gSy6YH5uddwtyiK5PGbXxX2Fy5clLL30yXi4P1IuBHQ4xM5JmRMU1Poz/n9GzZlRvg48K67Sp8T/U9IJ/JjJH708CNhT0AObOU04t/5T3nIF4/ZiWQLlBcPim08UI9IMmtsHBpniD801Ikt3X1Nv/mLUP3gTcKewP2IJxHg8wopksHm54QQ2Z9cIH17DDMw6Qtmm23qxGY01avpOyfxMNqrdljesifwYSJ79Ylm2ARcjupjEcyH0jxSy4i24NoTEGcJ4gAuLk6yPzmvzJyFsxsBC8BNd1kPgQ2yGAhsMNmtoYYZaE3LBpXPfgb+AgAA//9+2zY1AAAABklEQVQDAMAwNXAWcNNyAAAAAElFTkSuQmCC",
    color: "#00AFC3",
    methods: [{
        type: "test",
        message0: "test block ${testID}",
        args0: [],
        function: _t._testMethods["${testID}"],
    }],
    events: [],
    toolbox: [
        { type: "method", block: "test" },
    ],
};
`);
    }
  };

  // src/features/import.js
  async function openExtImport() {
    try {
      const [fileHandle] = await window.showOpenFilePicker({
        types: [
          {
            description: "扩展文件（.cue.js / TurboWarp .js）",
            accept: {
              "text/javascript": [".cue.js", ".js"]
            }
          }
        ],
        excludeAcceptAllOption: true,
        multiple: false
      });
      const file = await fileHandle.getFile();
      const extCode = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(reader.error);
        reader.readAsText(file);
      });
      installExt(extCode);
    } catch (e) {
      if (e && e.name === "AbortError") return;
      error("导入扩展失败", e);
    }
  }
  async function addExtImportBtn() {
    const btnText = "导入扩展";
    const extImportBtn = await adapter.addMenuButton(btnText);
    if (!extImportBtn) {
      error("无法添加扩展导入按钮");
      return void 0;
    }
    extImportBtn.onclick = () => openExtImport();
    return extImportBtn;
  }

  // src/features/work-config.js
  var WORK_CONFIG_KEY = "CUE_CONFIG";
  var WORK_CONFIG_SCHEMA = [
    {
      key: "share",
      title: "分享",
      items: [
        { key: "autoRun", type: "switch", label: "自动运行", default: false },
        { key: "hideUpdateLog", type: "switch", label: "隐藏CUEL更新日志", default: false }
      ]
    },
    {
      key: "runtime",
      title: "运行",
      items: [
        {
          key: "cloneLimit",
          type: "switch-number",
          label: "自定义角色克隆数量限制",
          default: false,
          value: 300,
          min: 1,
          max: 1e6,
          step: 1,
          runtimeKey: "per_entity_clone_limit"
        },
        {
          key: "clonePerFrameLimit",
          type: "switch-number",
          label: "自定义每帧克隆数量限制",
          default: false,
          value: 300,
          min: 1,
          max: 1e6,
          step: 1,
          runtimeKey: "entity_max_clones_per_frame"
        }
      ]
    }
  ];
  function getConfigItems() {
    const items = [];
    for (const section of WORK_CONFIG_SCHEMA) {
      for (const item of section.items || []) items.push(item);
    }
    return items;
  }
  function findConfigItem(key) {
    return getConfigItems().find((item) => item.key === key);
  }
  function clampNumber(raw, item) {
    let n = Number(raw);
    if (!Number.isFinite(n)) n = Number(item.value ?? 300);
    n = Math.round(n);
    if (typeof item.min === "number") n = Math.max(item.min, n);
    if (typeof item.max === "number") n = Math.min(item.max, n);
    return n;
  }
  function defaultItemValue(item) {
    if (item.type === "switch-number") {
      return {
        enabled: !!item.default,
        value: clampNumber(item.value ?? 300, item)
      };
    }
    return !!item.default;
  }
  function normalizeItemValue(item, raw) {
    if (item.type === "switch-number") {
      if (raw && typeof raw === "object") {
        return {
          enabled: !!raw.enabled,
          value: clampNumber(raw.value ?? item.value ?? 300, item)
        };
      }
      if (typeof raw === "number") return { enabled: true, value: clampNumber(raw, item) };
      if (typeof raw === "boolean") return { enabled: raw, value: clampNumber(item.value ?? 300, item) };
      return defaultItemValue(item);
    }
    if (typeof raw === "boolean") return raw;
    if (raw === 0 || raw === 1) return !!raw;
    return !!item.default;
  }
  function createDefaultWorkConfig() {
    const config = {};
    for (const item of getConfigItems()) config[item.key] = defaultItemValue(item);
    return config;
  }
  function normalizeWorkConfig(raw) {
    const config = createDefaultWorkConfig();
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return config;
    for (const key of Object.keys(raw)) {
      const item = findConfigItem(key);
      if (item) config[key] = normalizeItemValue(item, raw[key]);
      else config[key] = raw[key];
    }
    return config;
  }
  var currentConfig = createDefaultWorkConfig();
  function getWorkConfig() {
    return currentConfig;
  }
  function isWorkConfigEnabled(key) {
    const value = currentConfig[key];
    if (value && typeof value === "object") return !!value.enabled;
    return !!value;
  }
  function getSerializableWorkConfig() {
    const defaults = createDefaultWorkConfig();
    const items = getConfigItems();
    const out = {};
    let changed = false;
    for (const item of items) {
      const value = normalizeItemValue(item, currentConfig[item.key]);
      out[item.key] = value;
      if (JSON.stringify(value) !== JSON.stringify(defaults[item.key])) changed = true;
    }
    for (const key of Object.keys(currentConfig)) {
      if (items.some((item) => item.key === key)) continue;
      out[key] = currentConfig[key];
      changed = true;
    }
    return changed ? JSON.parse(JSON.stringify(out)) : null;
  }
  var runtimeOriginals = /* @__PURE__ */ new WeakMap();
  function getRuntimeManager() {
    try {
      if (!heart) return null;
      return heart.runtime_manager || heart.get_runtime_manager?.() || null;
    } catch (e) {
      return null;
    }
  }
  function applyRuntimeConfig() {
    const rm = getRuntimeManager();
    const runMgr = rm?.run_mgr;
    const configApi = runMgr?.config;
    const target = configApi?.config;
    if (!runMgr || !configApi || !target || typeof target !== "object") return false;
    let originals = runtimeOriginals.get(runMgr);
    if (!originals) {
      originals = /* @__PURE__ */ Object.create(null);
      runtimeOriginals.set(runMgr, originals);
    }
    const updates = {};
    let changed = false;
    for (const item of getConfigItems()) {
      if (item.type !== "switch-number" || !item.runtimeKey) continue;
      const key = item.runtimeKey;
      if (!(key in originals)) originals[key] = target[key];
      const value = currentConfig[item.key];
      const desired = value?.enabled ? clampNumber(value.value, item) : originals[key];
      if (desired === void 0) continue;
      if (target[key] !== desired) {
        updates[key] = desired;
        changed = true;
      }
    }
    if (!changed) return true;
    try {
      for (const key of Object.keys(updates)) target[key] = updates[key];
      if (typeof configApi.set === "function") {
        configApi.set(updates);
      } else {
        const eventBus = runMgr.event_bus || rm.event_bus || heart?.get_event_bus?.();
        eventBus?.system?.config_updated?.send?.();
      }
      log("应用作品运行配置", updates);
    } catch (e) {
      error("应用作品运行配置失败", e);
    }
    return true;
  }
  var runtimeWatchTimer = null;
  function initWorkConfig() {
    if (runtimeWatchTimer) return;
    runtimeWatchTimer = setInterval(() => {
      applyRuntimeConfig();
    }, 500);
    applyRuntimeConfig();
  }
  var autoRunPhase = "idle";
  var autoRunHeld = false;
  var autoRunTimer = null;
  function isWorkRunning() {
    try {
      if (!heart) return false;
      const data = heart.runtime_data || heart.get_runtime_data?.();
      if (!data) return false;
      if (typeof data.is_running === "function") return !!data.is_running();
      if (typeof data.run_status === "number") return data.run_status === 0;
      if (typeof data.run_status === "boolean") return data.run_status;
    } catch (e) {
    }
    return false;
  }
  function isPlayerMode() {
    if (isPlayer()) return true;
    try {
      if (typeof BetterNemoVersion !== "undefined" && new URLSearchParams(location.search).get("player")) return true;
    } catch (e) {
    }
    return false;
  }
  function cancelAutoRunTimer() {
    if (autoRunTimer) {
      clearTimeout(autoRunTimer);
      autoRunTimer = null;
    }
  }
  function resumeWorkAutoRun() {
    if (!autoRunHeld) return;
    autoRunHeld = false;
    scheduleAutoRun();
  }
  function scheduleAutoRun() {
    if (!isPlayerMode()) {
      cancelAutoRunTimer();
      if (autoRunPhase === "pending") autoRunPhase = "idle";
      return;
    }
    if (!isWorkConfigEnabled("autoRun") || autoRunHeld) {
      if (!isWorkConfigEnabled("autoRun")) {
        cancelAutoRunTimer();
        if (autoRunPhase === "pending") autoRunPhase = "idle";
      }
      return;
    }
    if (autoRunPhase === "pending" || autoRunPhase === "fired") return;
    if (isWorkRunning()) {
      autoRunPhase = "fired";
      return;
    }
    autoRunPhase = "pending";
    const startAt = Date.now();
    const deadline = Date.now() + 2e4;
    const tryOnce = () => {
      autoRunTimer = null;
      if (!isWorkConfigEnabled("autoRun") || autoRunHeld) {
        if (!autoRunHeld) autoRunPhase = "idle";
        else autoRunPhase = "idle";
        return;
      }
      if (isWorkRunning()) {
        autoRunPhase = "fired";
        return;
      }
      if (Date.now() < startAt) {
        autoRunTimer = setTimeout(tryOnce, 100);
        return;
      }
      let triggered = false;
      try {
        triggered = !!adapter.autoRun?.();
      } catch (e) {
        error("自动运行失败", e);
      }
      if (triggered) {
        autoRunPhase = "fired";
        return;
      }
      if (Date.now() > deadline) {
        autoRunPhase = "idle";
        return;
      }
      autoRunTimer = setTimeout(tryOnce, 200);
    };
    tryOnce();
  }
  function dismissUpdateDialogIfHidden() {
    if (!isWorkConfigEnabled("hideUpdateLog")) return;
    try {
      document.querySelectorAll(".cuel-update-dialog").forEach((el) => el.remove());
    } catch (e) {
    }
  }
  function applyWorkConfig() {
    initWorkConfig();
    applyRuntimeConfig();
    dismissUpdateDialogIfHidden();
    if (isWorkConfigEnabled("autoRun")) {
      scheduleAutoRun();
    } else if (autoRunPhase === "pending") {
      cancelAutoRunTimer();
      autoRunPhase = "idle";
    }
  }
  function loadWorkConfig(raw, options = {}) {
    currentConfig = normalizeWorkConfig(raw);
    autoRunPhase = "idle";
    cancelAutoRunTimer();
    autoRunHeld = !!options.holdAutoRun;
    log("作品配置已加载", currentConfig);
    applyWorkConfig();
  }
  function setWorkConfigItem(key, value) {
    const item = findConfigItem(key);
    if (!item) return;
    const next = normalizeItemValue(item, value);
    currentConfig = { ...currentConfig, [key]: next };
    applyWorkConfig();
  }
  function resetWorkConfig() {
    currentConfig = createDefaultWorkConfig();
    autoRunPhase = "idle";
    cancelAutoRunTimer();
    applyWorkConfig();
  }

  // src/features/workdata.js
  var extDataKey = "CUE";
  var TRUST_WARN = "您正在播放的作品使用了扩展，具有安全风险，请确认此作品和以下扩展是可信的，恶意的作品或扩展可以盗取您的账号，加载器开发团队不会承担扩展造成的任何损失。";
  var TRUST_DOT = '<i class="cuel-note__dot"><svg width="1em" height="1em" fill="currentColor" aria-hidden="true" focusable="false" viewBox="0 0 1024 1024"><path d="M512 512m-213.333333 0a213.333333 213.333333 0 1 0 426.666666 0 213.333333 213.333333 0 1 0-426.666666 0Z" fill="#D9D9D9"></path></svg></i>';
  function showWebPlayerTrustDialog(extData, installAllExt) {
    if (document.querySelector(`.${SCRIPT_NAME}ExtDialog`)) return;
    const items = Object.keys(extData).map((key) => `<div class="cuel-note">${TRUST_DOT}<div class="cuel-note__text">${extData[key].title} (${key})</div></div>`).join("");
    document.body.insertAdjacentHTML(
      "beforeend",
      `<div class="cuel-dialog ${EXT_DIALOG_CLS} ${SCRIPT_NAME}ExtDialog">
            <div class="cuel-dialog__close ${SCRIPT_NAME}ExtDialog__close">×</div>
            <div class="${EXT_DIALOG_CLS}__main">
                <div class="${EXT_DIALOG_CLS}__title">即将安装以下扩展</div>
                <div class="${EXT_DIALOG_CLS}__warn">${TRUST_WARN}</div>
                <div class="${EXT_DIALOG_CLS}__list">${items}</div>
                <div class="${EXT_DIALOG_CLS}__foot ${EXT_DIALOG_CLS}__foot--ok"><a class="${EXT_DIALOG_CLS}__link okBtn">是的，我信任</a></div>
                <div class="${EXT_DIALOG_CLS}__foot ${EXT_DIALOG_CLS}__foot--why"><a target="_blank" href="https://better-nemo.feishu.cn/wiki/OJRfwEtnSig3ezknuY9cshhPnpg" class="${EXT_DIALOG_CLS}__link">为什么总是出现此提示</a></div>
            </div>
        </div>`
    );
    const dialog = document.querySelector(`.${SCRIPT_NAME}ExtDialog`);
    if (!dialog) return;
    const closeButton = dialog.querySelector(`.${SCRIPT_NAME}ExtDialog__close`);
    const okButton = dialog.querySelector(".okBtn");
    closeButton.onclick = () => dialog.remove();
    okButton.onclick = () => {
      dialog.remove();
      installAllExt();
    };
  }
  function isWorkDataUrl(url) {
    if (typeof url !== "string") return false;
    if (url.startsWith("https://creation.bcmcdn.com/") || url.startsWith("https://creation.codemao.cn/")) {
      const path = url.split("?")[0];
      return path.endsWith(".bcm") || path.endsWith(".bcm4") || path.endsWith(".bcmkn") || path.endsWith(".json");
    }
    return false;
  }
  var BN_EXT_TAG = "<BN_WORK_EXT_DATA>";
  function forEachBlockEntity(json, visit) {
    const buckets = [json && json.actors && json.actors.actors_dict, json && json.scenes && json.scenes.scenes_dict, json && json.procedures && json.procedures.procedure_dict];
    for (const dict of buckets) {
      if (!dict || typeof dict !== "object") continue;
      for (const key of Object.keys(dict)) {
        const entity = dict[key];
        if (entity && typeof entity === "object") visit(entity);
      }
    }
  }
  function extractBnWorkData(json) {
    let extData = null;
    let config = null;
    forEachBlockEntity(json, (entity) => {
      const xml = entity.blocksXML;
      if (typeof xml !== "string" || !xml.includes(BN_EXT_TAG)) return;
      entity.blocksXML = xml.replace(/<BN_WORK_EXT_DATA>[\s\S]*?<\/BN_WORK_EXT_DATA>/g, "");
      const match = /<BN_WORK_EXT_DATA>([\s\S]*?)<\/BN_WORK_EXT_DATA>/.exec(xml);
      if (!match) return;
      try {
        const parsed = JSON.parse(match[1]);
        if (!parsed || typeof parsed !== "object") return;
        if (!extData) {
          const candidate = parsed[extDataKey] && typeof parsed[extDataKey] === "object" ? parsed[extDataKey] : parsed;
          if (candidate && typeof candidate === "object" && Object.keys(candidate).length) extData = candidate;
        }
        if (!config && parsed[WORK_CONFIG_KEY] && typeof parsed[WORK_CONFIG_KEY] === "object") config = parsed[WORK_CONFIG_KEY];
      } catch (e) {
        error("解析 BN 扩展数据失败", e);
      }
    });
    return { extData, config };
  }
  function transformBnWorkData(text) {
    if (typeof text !== "string" || !text.includes(BN_EXT_TAG)) return text;
    try {
      const json = JSON.parse(text);
      const { extData, config } = extractBnWorkData(json);
      if (extData) json[extDataKey] = Object.assign({}, json[extDataKey], extData);
      if (config) json[WORK_CONFIG_KEY] = Object.assign({}, json[WORK_CONFIG_KEY], config);
      return JSON.stringify(json);
    } catch (e) {
      error("处理 BN 作品扩展数据失败", e);
      return text;
    }
  }
  function modifyWorkData(json) {
    json[extDataKey] = {};
    Object.keys(exts).forEach((key) => {
      json[extDataKey][key] = exts[key];
    });
    const config = getSerializableWorkConfig();
    if (config) json[WORK_CONFIG_KEY] = config;
    else delete json[WORK_CONFIG_KEY];
    log("修改后作品数据", json);
    return json;
  }
  function processResponseText(text) {
    try {
      const json = JSON.parse(text);
      log("作品数据", json);
      if (!json[extDataKey] || json[WORK_CONFIG_KEY] === void 0) {
        const bnData = extractBnWorkData(json);
        if (!json[extDataKey] && bnData.extData) json[extDataKey] = bnData.extData;
        if (json[WORK_CONFIG_KEY] === void 0 && bnData.config) json[WORK_CONFIG_KEY] = bnData.config;
      }
      const extData = json[extDataKey];
      const hasExt = !!(extData && typeof extData === "object" && Object.keys(extData).length);
      loadWorkConfig(json[WORK_CONFIG_KEY] ?? null, { holdAutoRun: hasExt });
      if (hasExt) {
        let installAllExt = function() {
          const tasks = [];
          for (const key of Object.keys(extData)) {
            if (typeof extData[key] === "string") tasks.push(installExt(extData[key]));
            else tasks.push(installExt(extData[key]._sourceCode, true, key));
          }
          Promise.allSettled(tasks).then(() => resumeWorkAutoRun());
        };
        log("扩展数据", extData);
        if (isPlayer()) {
          let extItem = function(text2) {
            return `<div class="cuel-note"><i class="cuel-note__dot"><svg width="1em" height="1em" fill="currentColor" aria-hidden="true" focusable="false"><use xlink:href="#icn_version_point"></use></svg></i><div class="cuel-note__text KittenNVersion_textWrapper__9XIWE">${text2}</div></div>`;
          };
          if (isEnv(ENV.KITTEN3_PLAYER, ENV.KITTEN4_PLAYER, ENV.BN_PLAYER)) {
            showWebPlayerTrustDialog(extData, installAllExt);
            return;
          }
          if (!kn.stageUtils) knNewToast("角色对象不可用！", "icn_error", 1e5);
          const root = document.querySelector("#root");
          root.insertAdjacentHTML(
            "beforeend",
            `<div class="cuel-dialog ${EXT_DIALOG_CLS} ${SCRIPT_NAME}ExtDialog">
                        <div class="cuel-dialog__close ${SCRIPT_NAME}ExtDialog__close"><i class="IconFont_wrapper__FPeRA"><svg width="1em" height="1em" fill="currentColor" aria-hidden="true" focusable="false"><use xlink:href="#icn_close"></use></svg></i></div>
                        <div class="${EXT_DIALOG_CLS}__main">
                            <div class="${EXT_DIALOG_CLS}__title">即将安装以下扩展</div>
                            <div class="${EXT_DIALOG_CLS}__warn">${TRUST_WARN}</div>
                            <div class="${EXT_DIALOG_CLS}__list">${Object.keys(extData).map((key) => extItem(`${extData[key].title} (${key})`)).join("")}</div>
                            <div class="${EXT_DIALOG_CLS}__foot ${EXT_DIALOG_CLS}__foot--ok"><a class="${EXT_DIALOG_CLS}__link okBtn">是的，我信任<i class="IconFont_wrapper__FPeRA KittenNVersion_chevronRigth__mDmNl"><svg width="1em" height="1em" fill="currentColor" aria-hidden="true" focusable="false"><use xlink:href="#icn_version_chevron-right"></use></svg></i></a></div>
                            <div class="${EXT_DIALOG_CLS}__foot ${EXT_DIALOG_CLS}__foot--why"><a target="_blank" href="https://better-nemo.feishu.cn/wiki/OJRfwEtnSig3ezknuY9cshhPnpg" class="${EXT_DIALOG_CLS}__link">为什么总是出现此提示<i class="IconFont_wrapper__FPeRA KittenNVersion_chevronRigth__mDmNl"><svg width="1em" height="1em" fill="currentColor" aria-hidden="true" focusable="false"><use xlink:href="#icn_version_chevron-right"></use></svg></i></a></div>
                        </div>
                    </div>`
          );
          const dialog = root.querySelector(`.${SCRIPT_NAME}ExtDialog`);
          const closeButton = dialog.querySelector(`.${SCRIPT_NAME}ExtDialog__close`);
          const okButton = dialog.querySelector(".okBtn");
          closeButton.onclick = () => dialog.remove();
          okButton.onclick = () => {
            dialog.remove();
            installAllExt();
          };
        } else installAllExt();
      }
    } catch (e) {
    }
  }
  async function installWorkExtData(data) {
    if (!data || typeof data !== "object") return;
    const extData = data[extDataKey] && typeof data[extDataKey] === "object" ? data[extDataKey] : data;
    loadWorkConfig(data[WORK_CONFIG_KEY] ?? null, { holdAutoRun: false });
    const tasks = [];
    for (const key of Object.keys(extData)) {
      if (key === WORK_CONFIG_KEY) continue;
      const source = typeof extData[key] === "string" ? extData[key] : extData[key] && typeof extData[key] === "object" ? extData[key]._sourceCode : "";
      if (!source) continue;
      if (Object.values(exts).some((ext) => ext && ext._sourceCode === source)) continue;
      tasks.push(installExt(source, true, key));
    }
    await Promise.allSettled(tasks);
  }
  function getWorkExtPayload() {
    return JSON.parse(JSON.stringify(modifyWorkData({})));
  }
  var xhrHijacked = false;
  async function hijackXhrReq() {
    if (xhrHijacked) return;
    xhrHijacked = true;
    log("开始劫持XHR请求");
    const originalOpen = XMLHttpRequest.prototype.open;
    const originalSend = XMLHttpRequest.prototype.send;
    XMLHttpRequest.prototype.open = function(method, url) {
      this._interceptedUrl = url;
      return originalOpen.apply(this, arguments);
    };
    XMLHttpRequest.prototype.send = function(body) {
      const url = this._interceptedUrl;
      const ctx = {
        url,
        body,
        originalSend,
        thisArg: this,
        xhr: this,
        modifyWorkData,
        processResponseText,
        isWorkDataUrl,
        transformBnWorkData,
        error,
        knNewToast
      };
      const handled = adapter.interceptXhr(ctx);
      if (handled === "handled") return;
      if (url && typeof url === "string" && url.startsWith("https://upload.qiniup.com/putb64/-1/")) {
        if (typeof body === "string")
          try {
            const decodedString = Base64.decode(body);
            let jsonObject = JSON.parse(decodedString);
            const TARGET_KEYS = ["work_type", "project_name"];
            if (TARGET_KEYS.some((key) => key in jsonObject)) {
              jsonObject = modifyWorkData(jsonObject);
              return originalSend.call(this, Base64.encode(JSON.stringify(jsonObject)));
            }
          } catch (e) {
            error(e);
          }
      }
      if (isWorkDataUrl(url)) {
        log("请求", url, this);
        this.addEventListener("load", function() {
          const text = this.responseType === "json" ? this.response != null ? JSON.stringify(this.response) : "" : this.responseText;
          if (text) processResponseText(text);
        });
      }
      return originalSend.apply(this, arguments);
    };
  }
  var fetchHijacked = false;
  function hijackFetchReq() {
    if (fetchHijacked) return;
    if (typeof window === "undefined" || typeof window.fetch !== "function") return;
    fetchHijacked = true;
    const originalFetch = window.fetch;
    window.fetch = async function(input, init) {
      const url = typeof input === "string" ? input : input && typeof input.url === "string" ? input.url : "";
      const method = String(init && init.method || input && input.method || "GET").toUpperCase();
      const bodyText = init && typeof init.body === "string" ? init.body : null;
      let nextInit = init;
      let requestMeta = null;
      try {
        const modified = await adapter.prepareFetchRequest?.({
          url,
          method,
          bodyText,
          getWorkExtPayload,
          error
        });
        if (modified && typeof modified.body === "string") {
          nextInit = { ...init || {}, body: modified.body };
          requestMeta = modified.meta || null;
        }
      } catch (e) {
        error("改写 fetch 请求失败", e);
      }
      const response = await originalFetch.call(this, input, nextInit);
      try {
        const replaced = await adapter.handleFetchResponse?.({
          url,
          method,
          response,
          requestMeta,
          installWorkExtData,
          error
        });
        if (replaced) return replaced;
      } catch (e) {
        error("处理 fetch 响应失败", e);
      }
      return response;
    };
  }

  // src/ui/shop.js
  var openShopImpl = null;
  async function openExtShop() {
    if (openShopImpl) return openShopImpl();
  }
  async function extShop() {
    document.body.insertAdjacentHTML(
      "beforeend",
      `<mdui-dialog fullscreen class="cuel-shop extension-shop">
    <mdui-circular-progress class="cuel-shop__loading extension-shop-loading" max="1"></mdui-circular-progress>
    <mdui-top-app-bar slot="header" class="cuel-shop__bar" variant="small">
      <mdui-button-icon icon="extension" type="button" variant="standard"></mdui-button-icon>
      <mdui-top-app-bar-title>扩展商城</mdui-top-app-bar-title>
      <mdui-button-icon icon="close" class="extension-shop-close-btn" type="button" variant="standard"></mdui-button-icon>
    </mdui-top-app-bar>
    <mdui-navigation-rail class="cuel-shop__rail" value="local" placement="left" alignment="start">
      <mdui-navigation-rail-item icon="cloud_download" value="gitee">Gitee</mdui-navigation-rail-item>
      <mdui-navigation-rail-item icon="shopping_cart" value="knmk">KN插件市场</mdui-navigation-rail-item>
      <mdui-navigation-rail-item icon="language" value="turbowarp">TurboWarp</mdui-navigation-rail-item>
      <mdui-navigation-rail-item icon="insert_drive_file" value="local" active>本地</mdui-navigation-rail-item>
    </mdui-navigation-rail>
    <div class="cuel-shop__cards extension-shop-cards"></div>
    <mdui-button class="cuel-shop__ok extension-shop-ok-btn">下载</mdui-button>
  </mdui-dialog>
`
    );
    const dialog = document.querySelector(".extension-shop");
    const cards = document.querySelector(".extension-shop-cards");
    const closeButton = dialog.querySelector(".extension-shop-close-btn");
    const okButton = dialog.querySelector(".extension-shop-ok-btn");
    const nav = dialog.querySelector("mdui-navigation-rail");
    const disabled = [];
    const pageLoading = {
      gitee: false,
      knmk: false,
      turbowarp: false,
      local: false
    };
    let allCards = [];
    function createCard(cardData, disable = false) {
      const card = document.createElement("mdui-card");
      card.classList.add("extension-shop-card-" + cardData.id, "cuel-shop__card");
      card.setAttribute("data-page", cardData.page);
      card.setAttribute("clickable", "");
      if (disable) card.setAttribute("disabled", "");
      else
        card.addEventListener("click", function() {
          this.childNodes[3].click();
        });
      card.innerHTML = `<h3>${cardData.title}</h3><p>${cardData.content}</p>
        <mdui-checkbox class="cuel-shop__card-check" onclick="this.click()" ${disable ? "disabled checked" : ""}
        ${cardData.checked ? "checked" : ""}></mdui-checkbox>`;
      return card;
    }
    function initializeCards() {
      cards.innerHTML = "";
      const activePage = nav.value;
      allCards.forEach((cardData) => {
        const card = createCard(cardData, disabled.includes(cardData.id));
        if (activePage && cardData.page !== activePage) card.classList.add("is-hidden");
        cards.appendChild(card);
      });
    }
    async function loadGiteeExt() {
      pageLoading.gitee = true;
      const cloudExts = (await (await fetch("https://cue-p.pages.dev/gitee-proxy/gitee.com/oldsquaw/cue-ext-shop/raw/master/meta.json")).json()).exts;
      cloudExts.forEach((ext) => {
        allCards.push({
          id: `GITEE__${ext.type}`,
          title: htmlEncode(ext.name),
          content: `作者：${htmlEncode(ext.author)}<br>标签：${htmlEncode(ext.tags.join(","))}<br>${htmlEncode(ext.desc)}`,
          page: "gitee",
          url: ext.url || `https://cue-p.pages.dev/gitee-proxy/gitee.com/oldsquaw/cue-ext-shop/raw/master/exts/${ext.name}.cue.js`
        });
      });
      initializeCards();
      pageLoading.gitee = false;
    }
    loadGiteeExt();
    async function loadKnmkExt() {
      pageLoading.knmk = true;
      const data = await (await fetch("https://code.pgrm.run/app/api/knmk?page=1")).json();
      const ces = data.plugins;
      if (data.total_pages > 1)
        for (let i2 = 2; i2 <= data.total_pages; i2++) {
          const data2 = await (await fetch(`https://code.pgrm.run/app/api/knmk?page=${i2}`)).json();
          ces.concat(data2.plugins);
        }
      for (const ext of ces) {
        const desc = await (await fetch(`https://code.pgrm.run/app/api/knmk/dt?id=${ext.id}`)).text();
        allCards.push({
          id: `KNMK__${ext.id}`,
          title: htmlEncode(ext.name),
          content: `评分：${ext.rating}<br>作者：${htmlEncode(ext.author)}<br>标签：${htmlEncode(ext.tags.join(","))}<br>${htmlEncode(desc)}`,
          page: "knmk",
          url: ext.download_url.startsWith("http") ? ext.download_url : `https://code.pgrm.run/mk/kn/download/${ext.id}`
        });
      }
      initializeCards();
      pageLoading.knmk = false;
    }
    async function loadTurboWarpExt() {
      pageLoading.turbowarp = true;
      try {
        const res = await fetch(
          "https://extensions.turbowarp.org/generated-metadata/extensions-v0.json"
        );
        if (!res.ok) throw new Error("HTTP " + res.status);
        const data = await res.json();
        const list = Array.isArray(data?.extensions) ? data.extensions : [];
        list.forEach((ext) => {
          const slug = String(ext?.slug || "").replace(/^\/+/, "");
          if (!slug) return;
          const title = ext.nameTranslations?.["zh-cn"] || ext.name || ext.id || slug;
          const desc = ext.descriptionTranslations?.["zh-cn"] || ext.description || "";
          const author = (Array.isArray(ext.by) ? ext.by : []).map((item) => typeof item === "string" ? item : item?.name).filter(Boolean).join("、");
          const idPart = slug.replace(/[^A-Za-z0-9]+/g, "_");
          allCards.push({
            id: `TW__${idPart}`,
            title: htmlEncode(title),
            content: (author ? `作者：${htmlEncode(author)}<br>` : "") + htmlEncode(desc),
            page: "turbowarp",
            url: `https://extensions.turbowarp.org/${slug}.js`
          });
        });
        initializeCards();
      } catch (e) {
        error("加载 TurboWarp 扩展列表失败", e);
      } finally {
        pageLoading.turbowarp = false;
      }
    }
    loadTurboWarpExt();
    openShopImpl = async function() {
      const downloaded = storage.get("downloadedExts") || [];
      function getName(filename) {
        const match = filename.match(/\[([^\]]+)\]/);
        return match ? match[1] : "";
      }
      function setLoading(type) {
        document.querySelector(".extension-shop-loading").classList.toggle("is-loading", !!type);
      }
      function getCard(id) {
        return document.querySelector(".extension-shop-card-" + id);
      }
      function showPageCards(page) {
        setLoading(pageLoading[page]);
        const allCards2 = document.querySelectorAll('[class^="extension-shop-card-"]');
        allCards2.forEach((card) => card.classList.add("is-hidden"));
        const pageCards = document.querySelectorAll(`[data-page="${page}"]`);
        pageCards.forEach((card) => card.classList.remove("is-hidden"));
      }
      function reloadLocalExt() {
        allCards = allCards.filter((card) => card.page !== "local");
        allCards = allCards.concat(downloaded);
        initializeCards();
      }
      nav.value = "local";
      okButton.innerText = "安装";
      reloadLocalExt();
      const controller = new AbortController();
      const { signal } = controller;
      return new Promise((resolve) => {
        nav.addEventListener(
          "change",
          () => {
            showPageCards(nav.value);
            okButton.innerText = nav.value === "local" ? "安装" : "下载/更新";
          },
          { signal }
        );
        closeButton.addEventListener(
          "click",
          () => {
            cleanup();
            resolve(null);
          },
          { signal }
        );
        okButton.addEventListener(
          "click",
          () => {
            const selected = [];
            allCards.forEach(({ id }) => {
              const card = getCard(id);
              if (card && !card.disabled && card.childNodes[3].checked) {
                selected.push(id);
              }
            });
            if (nav.value === "gitee" || nav.value === "knmk" || nav.value === "turbowarp") {
              const sourceName = {
                gitee: "Gitee",
                knmk: "KN插件市场",
                turbowarp: "TurboWarp"
              };
              selected.forEach((type) => {
                const ext = Object.assign(
                  {},
                  allCards.find((card) => card.id === type && card.page === nav.value)
                );
                if (ext)
                  (async () => {
                    log(ext);
                    ext.content = `来源：${sourceName[nav.value]}<br>${ext.content}`;
                    mdui.snackbar({ message: `开始下载/更新[${ext.title}]...` });
                    try {
                      const res = await fetch(ext.url);
                      if (!res.ok) throw new Error("HTTP " + res.status);
                      const code = await res.text();
                      storage.set(`extFile_${ext.id}`, code);
                      const i2 = downloaded.findIndex((ext2) => ext2.id === type);
                      ext.page = "local";
                      ext.id = `LOCAL__${ext.id}`;
                      if (i2 === -1) downloaded.push(ext);
                      else downloaded[i2] = ext;
                      storage.set("downloadedExts", downloaded);
                      reloadLocalExt();
                      showPageCards(nav.value);
                      if (i2 === -1) mdui.snackbar({ message: `[${ext.title}]下载完成！` });
                      else mdui.snackbar({ message: `[${ext.title}]更新完成！` });
                    } catch (e) {
                      error("下载扩展失败", e);
                      mdui.snackbar({ message: `[${ext.title}]下载失败：${e.message || e}` });
                    }
                  })();
              });
            }
            if (nav.value === "local") {
              selected.forEach((type) => {
                type = type.slice(7);
                installExt(storage.get(`extFile_${type}`));
              });
              cleanup();
            }
            resolve(null);
          },
          { signal }
        );
        showPageCards("local");
        dialog.classList.add("is-open");
        dialog.open = true;
        const cleanup = () => {
          dialog.open = false;
          controller.abort();
        };
      });
    };
    const btnText = "扩展商城";
    const extShopBtn = await adapter.addMenuButton(btnText);
    if (extShopBtn) extShopBtn.addEventListener("click", openExtShop);
    else error("无法添加扩展商城按钮");
    return extShopBtn;
  }

  // src/ui/work-config.js
  var dialogEl = null;
  function getDialog() {
    if (dialogEl && document.body.contains(dialogEl)) return dialogEl;
    ensureStyles("workConfig");
    document.body.insertAdjacentHTML(
      "beforeend",
      `<mdui-dialog class="cuel-work-config" headline="作品配置" icon="settings" close-on-overlay-click close-on-esc>
    <div class="cuel-work-config__body"></div>
    <div slot="action" class="cuel-work-config__actions">
      <mdui-button variant="text" class="cuel-work-config__reset">恢复默认</mdui-button>
      <mdui-button variant="filled" class="cuel-work-config__ok">完成</mdui-button>
    </div>
  </mdui-dialog>`
    );
    dialogEl = document.body.querySelector(".cuel-work-config");
    if (!dialogEl) return null;
    dialogEl.querySelector(".cuel-work-config__reset").addEventListener("click", () => {
      resetWorkConfig();
      renderConfig(dialogEl);
    });
    const close = () => {
      renderConfig(dialogEl);
      dialogEl.open = false;
    };
    dialogEl.querySelector(".cuel-work-config__ok").addEventListener("click", close);
    return dialogEl;
  }
  function renderConfig(dialog) {
    const body = dialog.querySelector(".cuel-work-config__body");
    if (!body) return;
    const config = getWorkConfig();
    body.innerHTML = "";
    for (const section of WORK_CONFIG_SCHEMA) {
      const sectionEl = document.createElement("div");
      sectionEl.className = "cuel-work-config__section";
      const title = document.createElement("div");
      title.className = "cuel-work-config__section-title";
      title.textContent = section.title || "";
      sectionEl.appendChild(title);
      for (const item of section.items || []) {
        const row = document.createElement("div");
        row.className = "cuel-work-config__row";
        const label = document.createElement("div");
        label.className = "cuel-work-config__label";
        label.textContent = item.label || item.key;
        row.appendChild(label);
        const control = document.createElement("div");
        control.className = "cuel-work-config__control";
        const value = config[item.key];
        if (item.type === "switch") {
          const sw = document.createElement("mdui-switch");
          sw.checked = !!value;
          sw.addEventListener("change", () => {
            setWorkConfigItem(item.key, !!sw.checked);
          });
          control.appendChild(sw);
        } else if (item.type === "switch-number") {
          const sw = document.createElement("mdui-switch");
          sw.checked = !!value?.enabled;
          const input = document.createElement("mdui-text-field");
          input.className = "cuel-work-config__number";
          input.setAttribute("type", "number");
          input.setAttribute("variant", "outlined");
          input.setAttribute("min", String(item.min ?? 1));
          input.setAttribute("max", String(item.max ?? 1e6));
          input.setAttribute("step", String(item.step ?? 1));
          input.value = String(value?.value ?? item.value ?? 300);
          input.disabled = !sw.checked;
          const commit = () => {
            setWorkConfigItem(item.key, { enabled: !!sw.checked, value: input.value });
            const normalized = getWorkConfig()[item.key];
            input.value = String(normalized?.value ?? item.value ?? 300);
          };
          sw.addEventListener("change", () => {
            input.disabled = !sw.checked;
            commit();
          });
          input.addEventListener("input", () => {
            if (!sw.checked) return;
            setWorkConfigItem(item.key, { enabled: true, value: input.value });
          });
          input.addEventListener("change", commit);
          input.addEventListener("blur", commit);
          control.appendChild(sw);
          control.appendChild(input);
        } else {
          continue;
        }
        row.appendChild(control);
        sectionEl.appendChild(row);
      }
      body.appendChild(sectionEl);
    }
  }
  function openWorkConfig() {
    const dialog = getDialog();
    if (!dialog) return;
    renderConfig(dialog);
    dialog.open = true;
  }
  async function extWorkConfig() {
    getDialog();
    const btnText = "作品配置";
    try {
      const btn = await adapter.addMenuButton(btnText);
      if (btn) btn.addEventListener("click", openWorkConfig);
      else log("当前环境没有可注入的作品配置菜单项");
      return btn;
    } catch (e) {
      log("添加作品配置菜单项失败", e);
      return void 0;
    }
  }

  // src/ui/more-menu.js
  var ICON_IMPORT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M9 16h6v-6h4l-7-7-7 7h4v6zm-4 2h14v2H5v-2z"/></svg>';
  var ICON_SHOP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>';
  var ICON_WORK_CONFIG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.488.488 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 0 0-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z"/></svg>';
  var MORE_MENU_ITEMS = [
    { key: "import", label: "导入扩展", icon: ICON_IMPORT, action: openExtImport },
    { key: "shop", label: "扩展商城", icon: ICON_SHOP, action: openExtShop },
    { key: "workconfig", label: "作品配置", icon: ICON_WORK_CONFIG, action: openWorkConfig }
  ];
  var menuEl = null;
  function ensureMenu() {
    if (menuEl && document.body.contains(menuEl)) return menuEl;
    ensureStyles("moreMenu");
    document.body.insertAdjacentHTML(
      "beforeend",
      `<div class="cuel-more-menu" role="presentation">
    <div class="cuel-more-menu__mask"></div>
    <div class="cuel-more-menu__bar" role="menu"></div>
  </div>`
    );
    menuEl = document.body.querySelector(".cuel-more-menu");
    if (!menuEl) return null;
    menuEl.querySelector(".cuel-more-menu__mask").addEventListener("click", () => closeMoreMenu());
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && menuEl?.classList.contains("is-open")) closeMoreMenu();
    });
    return menuEl;
  }
  function renderMenu() {
    const bar = menuEl?.querySelector(".cuel-more-menu__bar");
    if (!bar) return;
    bar.innerHTML = "";
    for (const item of MORE_MENU_ITEMS) {
      const btn = document.createElement("div");
      btn.className = "cuel-more-menu__item";
      btn.setAttribute("role", "menuitem");
      btn.dataset.key = item.key || "";
      const icon = document.createElement("span");
      icon.className = "cuel-more-menu__icon";
      if (item.icon) icon.innerHTML = item.icon;
      const label = document.createElement("span");
      label.className = "cuel-more-menu__label";
      label.textContent = item.label || item.key;
      btn.appendChild(icon);
      btn.appendChild(label);
      btn.addEventListener("click", () => {
        closeMoreMenu();
        try {
          const result = item.action?.();
          if (result && typeof result.catch === "function") result.catch(error);
        } catch (e) {
          error("执行更多功能菜单项失败", item.key, e);
        }
      });
      bar.appendChild(btn);
    }
  }
  function openMoreMenu() {
    const el = ensureMenu();
    if (!el) return;
    log("打开更多功能菜单");
    renderMenu();
    el.classList.add("is-open");
  }
  function closeMoreMenu() {
    menuEl?.classList.remove("is-open");
  }

  // src/vendor/pinyin-dict.js
  var UNIHANS = [
    "阿",
    "哎",
    "安",
    "肮",
    "凹",
    "八",
    "挀",
    "扳",
    "邦",
    "勹",
    "陂",
    "奔",
    "伻",
    "屄",
    "边",
    "灬",
    "憋",
    "汃",
    "冫",
    "癶",
    "峬",
    "嚓",
    "偲",
    "参",
    "仓",
    "撡",
    "冊",
    "嵾",
    "曽",
    "叉",
    "芆",
    "辿",
    "伥",
    "抄",
    "车",
    "抻",
    "阷",
    "吃",
    "充",
    "抽",
    "出",
    "欻",
    "揣",
    "巛",
    "刅",
    "吹",
    "旾",
    "逴",
    "呲",
    "匆",
    "凑",
    "粗",
    "汆",
    "崔",
    "邨",
    "搓",
    "咑",
    "呆",
    "丹",
    "当",
    "刀",
    "嘚",
    "扥",
    "灯",
    "氐",
    "甸",
    "刁",
    "爹",
    "丁",
    "丟",
    "东",
    "吺",
    "厾",
    "耑",
    "垖",
    "吨",
    "多",
    "妸",
    "诶",
    "奀",
    "鞥",
    "儿",
    "发",
    "帆",
    "匚",
    "飞",
    "分",
    "丰",
    "覅",
    "仏",
    "紑",
    "夫",
    "旮",
    "侅",
    "甘",
    "冈",
    "皋",
    "戈",
    "给",
    "根",
    "刯",
    "工",
    "勾",
    "估",
    "瓜",
    "乖",
    "关",
    "光",
    "归",
    "丨",
    "呙",
    "哈",
    "咍",
    "佄",
    "夯",
    "茠",
    "诃",
    "黒",
    "拫",
    "亨",
    "噷",
    "叿",
    "齁",
    "乎",
    "花",
    "怀",
    "欢",
    "巟",
    "灰",
    "昏",
    "吙",
    "丌",
    "加",
    "戋",
    "江",
    "艽",
    "阶",
    "巾",
    "坕",
    "冂",
    "丩",
    "凥",
    "姢",
    "噘",
    "军",
    "咔",
    "开",
    "刊",
    "忼",
    "尻",
    "匼",
    "肎",
    "劥",
    "空",
    "抠",
    "扝",
    "夸",
    "蒯",
    "宽",
    "匡",
    "亏",
    "坤",
    "扩",
    "垃",
    "来",
    "兰",
    "啷",
    "捞",
    "肋",
    "勒",
    "崚",
    "哩",
    "俩",
    "奁",
    "良",
    "撩",
    "毟",
    "拎",
    "伶",
    "溜",
    "囖",
    "龙",
    "瞜",
    "噜",
    "驴",
    "娈",
    "掠",
    "抡",
    "罗",
    "呣",
    "妈",
    "埋",
    "嫚",
    "牤",
    "猫",
    "么",
    "呅",
    "门",
    "甿",
    "咪",
    "宀",
    "喵",
    "乜",
    "民",
    "名",
    "谬",
    "摸",
    "哞",
    "毪",
    "嗯",
    "拏",
    "腉",
    "囡",
    "囔",
    "孬",
    "疒",
    "娞",
    "恁",
    "能",
    "妮",
    "拈",
    "娘",
    "鸟",
    "捏",
    "囜",
    "宁",
    "妞",
    "农",
    "羺",
    "奴",
    "女",
    "奻",
    "疟",
    "黁",
    "挪",
    "喔",
    "讴",
    "妑",
    "拍",
    "眅",
    "乓",
    "抛",
    "呸",
    "喷",
    "匉",
    "丕",
    "囨",
    "剽",
    "氕",
    "姘",
    "乒",
    "钋",
    "剖",
    "仆",
    "七",
    "掐",
    "千",
    "呛",
    "悄",
    "癿",
    "亲",
    "靑",
    "卭",
    "丘",
    "区",
    "峑",
    "缺",
    "夋",
    "呥",
    "穣",
    "娆",
    "惹",
    "人",
    "扔",
    "日",
    "茸",
    "厹",
    "邚",
    "挼",
    "堧",
    "婑",
    "瞤",
    "捼",
    "仨",
    "毢",
    "三",
    "桒",
    "掻",
    "閪",
    "森",
    "僧",
    "杀",
    "筛",
    "山",
    "伤",
    "弰",
    "奢",
    "申",
    "升",
    "尸",
    "収",
    "书",
    "刷",
    "衰",
    "闩",
    "双",
    "脽",
    "吮",
    "说",
    "厶",
    "忪",
    "捜",
    "苏",
    "狻",
    "夊",
    "孙",
    "唆",
    "他",
    "囼",
    "坍",
    "汤",
    "夲",
    "忑",
    "熥",
    "剔",
    "天",
    "旫",
    "帖",
    "厅",
    "囲",
    "偷",
    "凸",
    "湍",
    "推",
    "吞",
    "乇",
    "穵",
    "歪",
    "弯",
    "尣",
    "危",
    "昷",
    "翁",
    "挝",
    "乌",
    "夕",
    "虲",
    "仙",
    "乡",
    "灱",
    "些",
    "心",
    "星",
    "凶",
    "休",
    "吁",
    "吅",
    "削",
    "坃",
    "丫",
    "恹",
    "央",
    "幺",
    "倻",
    "一",
    "囙",
    "应",
    "哟",
    "佣",
    "优",
    "扜",
    "囦",
    "曰",
    "晕",
    "帀",
    "災",
    "兂",
    "匨",
    "傮",
    "则",
    "贼",
    "怎",
    "増",
    "扎",
    "捚",
    "沾",
    "张",
    "佋",
    "蜇",
    "贞",
    "争",
    "之",
    "中",
    "州",
    "朱",
    "抓",
    "拽",
    "专",
    "妆",
    "隹",
    "宒",
    "卓",
    "乲",
    "宗",
    "邹",
    "租",
    "钻",
    "厜",
    "尊",
    "昨",
    "兙"
  ];
  var PINYINS = [
    "A",
    "AI",
    "AN",
    "ANG",
    "AO",
    "BA",
    "BAI",
    "BAN",
    "BANG",
    "BAO",
    "BEI",
    "BEN",
    "BENG",
    "BI",
    "BIAN",
    "BIAO",
    "BIE",
    "BIN",
    "BING",
    "BO",
    "BU",
    "CA",
    "CAI",
    "CAN",
    "CANG",
    "CAO",
    "CE",
    "CEN",
    "CENG",
    "CHA",
    "CHAI",
    "CHAN",
    "CHANG",
    "CHAO",
    "CHE",
    "CHEN",
    "CHENG",
    "CHI",
    "CHONG",
    "CHOU",
    "CHU",
    "CHUA",
    "CHUAI",
    "CHUAN",
    "CHUANG",
    "CHUI",
    "CHUN",
    "CHUO",
    "CI",
    "CONG",
    "COU",
    "CU",
    "CUAN",
    "CUI",
    "CUN",
    "CUO",
    "DA",
    "DAI",
    "DAN",
    "DANG",
    "DAO",
    "DE",
    "DEN",
    "DENG",
    "DI",
    "DIAN",
    "DIAO",
    "DIE",
    "DING",
    "DIU",
    "DONG",
    "DOU",
    "DU",
    "DUAN",
    "DUI",
    "DUN",
    "DUO",
    "E",
    "EI",
    "EN",
    "ENG",
    "ER",
    "FA",
    "FAN",
    "FANG",
    "FEI",
    "FEN",
    "FENG",
    "FIAO",
    "FO",
    "FOU",
    "FU",
    "GA",
    "GAI",
    "GAN",
    "GANG",
    "GAO",
    "GE",
    "GEI",
    "GEN",
    "GENG",
    "GONG",
    "GOU",
    "GU",
    "GUA",
    "GUAI",
    "GUAN",
    "GUANG",
    "GUI",
    "GUN",
    "GUO",
    "HA",
    "HAI",
    "HAN",
    "HANG",
    "HAO",
    "HE",
    "HEI",
    "HEN",
    "HENG",
    "HM",
    "HONG",
    "HOU",
    "HU",
    "HUA",
    "HUAI",
    "HUAN",
    "HUANG",
    "HUI",
    "HUN",
    "HUO",
    "JI",
    "JIA",
    "JIAN",
    "JIANG",
    "JIAO",
    "JIE",
    "JIN",
    "JING",
    "JIONG",
    "JIU",
    "JU",
    "JUAN",
    "JUE",
    "JUN",
    "KA",
    "KAI",
    "KAN",
    "KANG",
    "KAO",
    "KE",
    "KEN",
    "KENG",
    "KONG",
    "KOU",
    "KU",
    "KUA",
    "KUAI",
    "KUAN",
    "KUANG",
    "KUI",
    "KUN",
    "KUO",
    "LA",
    "LAI",
    "LAN",
    "LANG",
    "LAO",
    "LE",
    "LEI",
    "LENG",
    "LI",
    "LIA",
    "LIAN",
    "LIANG",
    "LIAO",
    "LIE",
    "LIN",
    "LING",
    "LIU",
    "LO",
    "LONG",
    "LOU",
    "LU",
    "LV",
    "LUAN",
    "LVE",
    "LUN",
    "LUO",
    "M",
    "MA",
    "MAI",
    "MAN",
    "MANG",
    "MAO",
    "ME",
    "MEI",
    "MEN",
    "MENG",
    "MI",
    "MIAN",
    "MIAO",
    "MIE",
    "MIN",
    "MING",
    "MIU",
    "MO",
    "MOU",
    "MU",
    "N",
    "NA",
    "NAI",
    "NAN",
    "NANG",
    "NAO",
    "NE",
    "NEI",
    "NEN",
    "NENG",
    "NI",
    "NIAN",
    "NIANG",
    "NIAO",
    "NIE",
    "NIN",
    "NING",
    "NIU",
    "NONG",
    "NOU",
    "NU",
    "NV",
    "NUAN",
    "NVE",
    "NUN",
    "NUO",
    "O",
    "OU",
    "PA",
    "PAI",
    "PAN",
    "PANG",
    "PAO",
    "PEI",
    "PEN",
    "PENG",
    "PI",
    "PIAN",
    "PIAO",
    "PIE",
    "PIN",
    "PING",
    "PO",
    "POU",
    "PU",
    "QI",
    "QIA",
    "QIAN",
    "QIANG",
    "QIAO",
    "QIE",
    "QIN",
    "QING",
    "QIONG",
    "QIU",
    "QU",
    "QUAN",
    "QUE",
    "QUN",
    "RAN",
    "RANG",
    "RAO",
    "RE",
    "REN",
    "RENG",
    "RI",
    "RONG",
    "ROU",
    "RU",
    "RUA",
    "RUAN",
    "RUI",
    "RUN",
    "RUO",
    "SA",
    "SAI",
    "SAN",
    "SANG",
    "SAO",
    "SE",
    "SEN",
    "SENG",
    "SHA",
    "SHAI",
    "SHAN",
    "SHANG",
    "SHAO",
    "SHE",
    "SHEN",
    "SHENG",
    "SHI",
    "SHOU",
    "SHU",
    "SHUA",
    "SHUAI",
    "SHUAN",
    "SHUANG",
    "SHUI",
    "SHUN",
    "SHUO",
    "SI",
    "SONG",
    "SOU",
    "SU",
    "SUAN",
    "SUI",
    "SUN",
    "SUO",
    "TA",
    "TAI",
    "TAN",
    "TANG",
    "TAO",
    "TE",
    "TENG",
    "TI",
    "TIAN",
    "TIAO",
    "TIE",
    "TING",
    "TONG",
    "TOU",
    "TU",
    "TUAN",
    "TUI",
    "TUN",
    "TUO",
    "WA",
    "WAI",
    "WAN",
    "WANG",
    "WEI",
    "WEN",
    "WENG",
    "WO",
    "WU",
    "XI",
    "XIA",
    "XIAN",
    "XIANG",
    "XIAO",
    "XIE",
    "XIN",
    "XING",
    "XIONG",
    "XIU",
    "XU",
    "XUAN",
    "XUE",
    "XUN",
    "YA",
    "YAN",
    "YANG",
    "YAO",
    "YE",
    "YI",
    "YIN",
    "YING",
    "YO",
    "YONG",
    "YOU",
    "YU",
    "YUAN",
    "YUE",
    "YUN",
    "ZA",
    "ZAI",
    "ZAN",
    "ZANG",
    "ZAO",
    "ZE",
    "ZEI",
    "ZEN",
    "ZENG",
    "ZHA",
    "ZHAI",
    "ZHAN",
    "ZHANG",
    "ZHAO",
    "ZHE",
    "ZHEN",
    "ZHENG",
    "ZHI",
    "ZHONG",
    "ZHOU",
    "ZHU",
    "ZHUA",
    "ZHUAI",
    "ZHUAN",
    "ZHUANG",
    "ZHUI",
    "ZHUN",
    "ZHUO",
    "ZI",
    "ZONG",
    "ZOU",
    "ZU",
    "ZUAN",
    "ZUI",
    "ZUN",
    "ZUO",
    ""
  ];
  var EXCEPTIONS = {
    "曾": "ZENG",
    // CENG 曾
    "沈": "SHEN",
    // CHEN 沈
    "嗲": "DIA",
    // DIE 嗲
    "碡": "ZHOU",
    // DU 碡
    "聒": "GUO",
    // GUA 聒
    "炔": "QUE",
    // GUI 炔
    "蚵": "KE",
    // HE 蚵
    "砉": "HUA",
    // HUO 砉
    "嬤": "MO",
    // MA 嬤
    "嬷": "MO",
    // MA 嬷
    "蹒": "PAN",
    // MAN 蹒
    "蹊": "XI",
    // QI 蹊
    "丬": "PAN",
    // QIANG 丬
    "霰": "XIAN",
    // SAN 霰
    "莘": "XIN",
    // SHEN 莘
    "豉": "CHI",
    // SHI 豉
    "饧": "XING",
    // TANG 饧
    "筠": "JUN",
    // YUN 筠
    "长": "CHANG",
    // ZHANG 长
    "帧": "ZHEN",
    // ZHENG 帧
    "峙": "SHI",
    // ZHI 峙
    "郍": "NA",
    "芎": "XIONG",
    "谁": "SHUI"
  };

  // src/vendor/pinyin.js
  var FIRST_UNIHAN = "阿";
  var LAST_UNIHAN = "鿿";
  var collator;
  var supported = null;
  function isPinyinSupported() {
    if (supported !== null) return supported;
    supported = false;
    try {
      if (typeof Intl === "object" && Intl.Collator) {
        const probe = new Intl.Collator(["zh-Hans-CN", "zh-CN"]);
        if (Intl.Collator.supportedLocalesOf(["zh-CN"]).length === 1) {
          collator = probe;
          supported = true;
        }
      }
    } catch (e) {
      supported = false;
    }
    return supported;
  }
  function charToPinyin(ch) {
    if (ch.charCodeAt(0) < 256) return ch;
    if (!isPinyinSupported()) return ch;
    if (Object.prototype.hasOwnProperty.call(EXCEPTIONS, ch)) return EXCEPTIONS[ch];
    let offset = -1;
    let cmp = collator.compare(ch, FIRST_UNIHAN);
    if (cmp < 0) return ch;
    if (cmp === 0) offset = 0;
    if (offset < 0) {
      cmp = collator.compare(ch, LAST_UNIHAN);
      if (cmp > 0) return ch;
      if (cmp === 0) offset = UNIHANS.length - 1;
    }
    if (offset < 0) {
      let begin = 0;
      let end = UNIHANS.length - 1;
      while (begin <= end) {
        offset = ~~((begin + end) / 2);
        cmp = collator.compare(ch, UNIHANS[offset]);
        if (cmp === 0) break;
        if (cmp > 0) begin = offset + 1;
        else end = offset - 1;
      }
      if (cmp < 0) offset--;
    }
    return PINYINS[offset] || ch;
  }
  var POLYPHONES = {
    弹: ["TAN"],
    // 反弹
    重: ["CHONG"],
    // 重复执行
    调: ["TIAO"],
    // 调整
    传: ["ZHUAN"],
    // 传递
    长: ["ZHANG"],
    // 增长
    乐: ["YUE"],
    // 音乐
    觉: ["JIAO"],
    // 睡觉
    角: ["JUE"],
    // 角度
    削: ["XUE"],
    // 削减
    还: ["HUAN"],
    // 还原
    行: ["HANG"],
    // 行列
    地: ["DE"],
    // 慢慢地
    得: ["DEI"],
    // 得
    着: ["ZHAO"],
    // 着火
    会: ["KUAI"],
    // 会计
    便: ["PIAN"],
    // 便宜
    藏: ["ZANG"],
    // 宝藏
    系: ["JI"],
    // 系鞋带
    落: ["LA"],
    // 落下
    了: ["LIAO"],
    // 了解
    的: ["DI"],
    // 目的
    处: ["CHU"],
    // 处理
    相: ["XIANG"],
    // 相同
    种: ["ZHONG"],
    // 种类
    空: ["KONG"],
    // 空白
    应: ["YING"],
    // 应该
    少: ["SHAO"],
    // 多少
    发: ["FA"]
    // 发送
  };
  function readingsOf(ch) {
    const base2 = charToPinyin(ch);
    const extra = POLYPHONES[ch];
    if (!extra) return [base2];
    const out = [base2];
    for (const reading of extra) if (!out.includes(reading)) out.push(reading);
    return out;
  }
  var PUNCT = /[^0-9a-z\u4e00-\u9fff]/;
  function toPinyinVariants(text, limit = 6) {
    return buildVariants(text, limit, (reading) => reading);
  }
  function toPinyinInitialVariants(text, limit = 6) {
    return buildVariants(text, limit, (reading) => reading.slice(0, 1));
  }
  function buildVariants(text, limit, pick) {
    let variants = [""];
    for (const ch of Array.from(String(text || ""))) {
      if (PUNCT.test(ch)) continue;
      const readings = readingsOf(ch).map(pick);
      if (readings.length === 1) {
        for (let i2 = 0; i2 < variants.length; i2++) variants[i2] += readings[0];
        continue;
      }
      const next = [];
      for (const variant of variants) {
        for (const reading of readings) {
          if (next.length >= limit) break;
          next.push(variant + reading);
        }
      }
      variants = next;
    }
    return Array.from(new Set(variants.map((v) => v.toLowerCase())));
  }

  // src/features/block-factory.js
  var xmlMap;
  var resolved = false;
  function getToolboxXmlMap() {
    if (resolved) return xmlMap;
    resolved = true;
    const candidates = [window.Blink && window.Blink.blocks_xml, window.Blockly && window.Blockly.blocks_xml];
    for (const candidate of candidates) {
      try {
        if (candidate && typeof candidate === "object" && Object.keys(candidate).length) {
          xmlMap = candidate;
          log("积木 XML 来源：blocks_xml，共", Object.keys(candidate).length, "个");
          return xmlMap;
        }
      } catch (e) {
      }
    }
    const pick = (exportsValue) => exportsValue && typeof exportsValue.get_all_blocks_xml === "function" ? exportsValue : void 0;
    const mod = webpackReq ? scanCachedModules(webpackReq, pick) : void 0;
    if (!mod) {
      log("没找到宿主的积木 XML（blocks_xml / get_all_blocks_xml），建块将退回无输入槽的 new_block");
      return null;
    }
    try {
      xmlMap = mod.get_all_blocks_xml() || null;
    } catch (e) {
      error("读取宿主工具箱 XML 失败", e);
      xmlMap = null;
    }
    return xmlMap;
  }
  function xmlForBlock(type) {
    const map = getToolboxXmlMap();
    const xml = map && map[type];
    return typeof xml === "string" && xml ? xml : null;
  }
  function applyFields(block, fields) {
    if (!fields) return;
    const rows = [];
    (block.inputList || []).forEach((input) => (input.fieldRow || []).forEach((field) => rows.push(field)));
    for (const name of Object.keys(fields)) {
      const value = fields[name];
      if (value === void 0 || value === null) continue;
      const field = rows.find((item) => item && item.name === name) || block.get_field && block.get_field(name);
      if (!field) continue;
      try {
        if (typeof field.set_value === "function") field.set_value(value);
        else if (typeof field.setValue === "function") field.setValue(value);
      } catch (e) {
        log("设置积木字段失败", name, value, e);
      }
    }
  }
  function createBlock(workspace, type, fields) {
    const Blockly2 = window.Blockly;
    const xmlApi = Blockly2 && Blockly2.xml;
    let block = null;
    const xml = xmlForBlock(type);
    if (xml && xmlApi) {
      const textToDom = xmlApi.text_to_dom || xmlApi.textToDom;
      const domToBlock = xmlApi.dom_to_block || xmlApi.domToBlock;
      if (typeof textToDom === "function" && typeof domToBlock === "function") {
        try {
          const node = textToDom.call(Blockly2, xml);
          block = domToBlock.call(Blockly2, node, workspace);
        } catch (e) {
          log("按工具箱 XML 建块失败，退回 new_block", type, e);
          block = null;
        }
      }
    }
    if (!block && workspace && typeof workspace.new_block === "function") {
      try {
        block = workspace.new_block(type);
      } catch (e) {
        error("创建积木失败", type, e);
        return null;
      }
    }
    if (!block) return null;
    let mounted = false;
    try {
      const group = block.svg_group;
      mounted = !!(group && group.isConnected);
    } catch (e) {
      mounted = false;
    }
    if (!mounted && typeof block.init_svg === "function") {
      try {
        block.init_svg();
      } catch (e) {
        log("init_svg 失败", type, e);
      }
    }
    if (typeof block.render === "function") {
      try {
        block.render();
      } catch (e) {
      }
    }
    applyFields(block, fields);
    return block;
  }

  // src/features/block-images.js
  var SVG_NS = "http://www.w3.org/2000/svg";
  var thumbCache = /* @__PURE__ */ new Map();
  var pending2 = /* @__PURE__ */ new Map();
  var failed = /* @__PURE__ */ new Set();
  var queue = Promise.resolve();
  var hostImageFn;
  var STYLE_PROPS = [
    "fill",
    "fill-opacity",
    "fill-rule",
    "stroke",
    "stroke-width",
    "stroke-opacity",
    "opacity",
    "visibility",
    "font-family",
    "font-size",
    "font-weight",
    "font-style",
    "letter-spacing",
    "text-anchor",
    "dominant-baseline"
  ];
  function inlineComputedStyles(source, clone) {
    const sources = [source].concat(Array.from(source.querySelectorAll("*")));
    const clones = [clone].concat(Array.from(clone.querySelectorAll("*")));
    const count = Math.min(sources.length, clones.length);
    for (let i2 = 0; i2 < count; i2++) {
      const target = clones[i2];
      if (!target || !target.style) continue;
      let computed;
      try {
        computed = getComputedStyle(sources[i2]);
      } catch (e) {
        continue;
      }
      if (!computed) continue;
      for (const prop of STYLE_PROPS) {
        const value = computed.getPropertyValue(prop);
        if (value) target.style.setProperty(prop, value);
      }
    }
  }
  function renderSvg(workspace, type, fields) {
    const Blockly2 = window.Blockly;
    if (!workspace) return null;
    const events = Blockly2 && Blockly2.events;
    let block;
    let eventsDisabled = false;
    try {
      if (events && typeof events.disable === "function") {
        events.disable();
        eventsDisabled = true;
      }
    } catch (e) {
    }
    try {
      block = createBlock(workspace, type, fields);
      if (!block) return null;
      const group = block.svg_group || (typeof block.get_svg_root === "function" ? block.get_svg_root() : null) || (typeof block.getSvgRoot === "function" ? block.getSvgRoot() : null);
      if (!group || typeof group.getBBox !== "function") {
        log("积木没有可用的 svg_group，改走宿主导出", type);
        return null;
      }
      let box = null;
      try {
        box = group.getBBox();
      } catch (e) {
        box = null;
      }
      if ((!box || !box.width || !box.height) && typeof block.get_height_width === "function") {
        const size = block.get_height_width();
        if (size && size.width && size.height) box = { x: 0, y: 0, width: size.width, height: size.height };
      }
      if (!box || !box.width || !box.height) {
        log("积木 bbox 为空，改走宿主导出", type);
        return null;
      }
      const pad = 4;
      const width = box.width + pad * 2;
      const height = box.height + pad * 2;
      const clone = group.cloneNode(true);
      inlineComputedStyles(group, clone);
      clone.removeAttribute("transform");
      const svg = document.createElementNS(SVG_NS, "svg");
      svg.setAttribute("viewBox", `${box.x - pad} ${box.y - pad} ${width} ${height}`);
      svg.setAttribute("width", String(Math.ceil(width)));
      svg.setAttribute("height", String(Math.ceil(height)));
      const tall = height > width * 1.5;
      svg.setAttribute("preserveAspectRatio", tall ? "xMinYMin slice" : "xMinYMin meet");
      svg.setAttribute("aria-hidden", "true");
      svg.style.pointerEvents = "none";
      svg.appendChild(clone);
      return { svg, width, height, tall };
    } catch (e) {
      error("自渲染积木缩略图失败", type, e);
      return null;
    } finally {
      try {
        if (block && typeof block.dispose === "function") block.dispose(false, false);
      } catch (e) {
      }
      try {
        if (eventsDisabled) events.enable();
      } catch (e) {
      }
    }
  }
  function resolveHostImageFn() {
    if (hostImageFn) return hostImageFn;
    const bridge = window.nemo_plugin_bridge;
    if (bridge && typeof bridge.block_type_to_image === "function") {
      hostImageFn = (options) => bridge.block_type_to_image(options);
      return hostImageFn;
    }
    const pick = (exportsValue) => {
      if (exportsValue && typeof exportsValue.block_type_to_image === "function") return exportsValue;
      return void 0;
    };
    let mod = webpackReq ? scanCachedModules(webpackReq, pick) : void 0;
    if (!mod) {
      mod = probeFactories(webpackReq, {
        sourceMatch: (source) => source.includes("block_type_to_image"),
        visit: pick
      });
    }
    if (mod) hostImageFn = (options) => mod.block_type_to_image(options);
    return hostImageFn;
  }
  function restoreBlinkEvents() {
    try {
      if (window.Blockly && window.Blockly.events) window.Blockly.events.enable();
    } catch (e) {
    }
  }
  async function exportPng(type) {
    const fn = resolveHostImageFn();
    if (!fn) return null;
    try {
      const result = await fn({ block_type: type });
      if (result && typeof result.data_url === "string") return result;
      log("宿主导出积木图片返回异常", type, result);
      return null;
    } catch (e) {
      error("宿主导出积木图片失败", type, e);
      restoreBlinkEvents();
      failed.add(type);
      return null;
    }
  }
  function getBlockThumb(workspace, type, fields) {
    const key = fields ? `${type}|${JSON.stringify(fields)}` : type;
    if (thumbCache.has(key)) return Promise.resolve(thumbCache.get(key));
    if (pending2.has(key)) return pending2.get(key);
    const task = queue.then(async () => {
      let value = null;
      const rendered = renderSvg(workspace, type, fields);
      if (rendered) {
        value = { svg: rendered.svg, tall: rendered.tall };
      } else if (!failed.has(type)) {
        const png = await exportPng(type);
        if (png) value = { data_url: png.data_url, tall: png.height > png.width * 1.5 };
      }
      thumbCache.set(key, value);
      pending2.delete(key);
      return value;
    });
    queue = task.catch(() => {
    });
    pending2.set(key, task);
    return task;
  }

  // src/features/kn/block-search.js
  var CLS = SEARCH_CLS;
  var MAX_RESULTS = 40;
  var VAR_FIELDS = ["VAR", "valname"];
  var VARIABLE_GET = ["variables_get", "data_variable"];
  var VARIABLE_SET = ["variables_set", "data_setvariableto"];
  var VARIABLE_CHANGE = ["change_variable", "data_changevariableby"];
  var PROCEDURE_CALL = ["procedures_2_callnoreturn", "procedures_2_callreturn", "procedures_callnoreturn", "procedures_callreturn"];
  var indexCache = { entries: [], typeCount: -1, promise: null };
  var active = null;
  function normalize(text) {
    return String(text || "").toLowerCase().replace(/[^a-z0-9\u4e00-\u9fff]/g, "");
  }
  function resolveMsgText(Blockly2, raw) {
    if (typeof raw !== "string") return "";
    return raw.replace(/%\{BKY_([A-Za-z0-9_]+)\}/g, (match, key) => Blockly2.Msg && Blockly2.Msg[key] || key);
  }
  function resolveLabel(Blockly2, def, type) {
    let raw = def && typeof def.message0 === "string" ? def.message0 : "";
    if (!raw) return type;
    raw = resolveMsgText(Blockly2, raw);
    raw = raw.replace(/%\d+/g, " ").replace(/\s+/g, " ").trim();
    return raw || type;
  }
  function extractOptions(Blockly2, def) {
    if (!def || typeof def !== "object") return [];
    const out = [];
    for (const key of Object.keys(def)) {
      if (!/^args\d+$/.test(key)) continue;
      const args = def[key];
      if (!Array.isArray(args)) continue;
      for (const arg of args) {
        if (!arg || arg.type !== "field_dropdown" || !Array.isArray(arg.options)) continue;
        for (const option of arg.options) {
          const raw = Array.isArray(option) ? option[0] : option && option.label;
          const text = resolveMsgText(Blockly2, raw).trim();
          if (text) out.push(text);
        }
      }
    }
    return out;
  }
  function hasBlockType(type) {
    return !!(type && window.Blockly && window.Blockly.Blocks && window.Blockly.Blocks[type]);
  }
  function pickType(candidates) {
    return candidates.find(hasBlockType) || "";
  }
  function fieldText(field) {
    if (!field) return "";
    try {
      const text = typeof field.get_text === "function" ? field.get_text() : field.text;
      return typeof text === "string" ? text.trim() : "";
    } catch (e) {
      return "";
    }
  }
  function collectWorkspaceNames(workspace) {
    const variables = /* @__PURE__ */ new Set();
    const procedures = /* @__PURE__ */ new Set();
    try {
      const map = typeof workspace.get_variable_map === "function" && workspace.get_variable_map() || typeof workspace.getVariableMap === "function" && workspace.getVariableMap();
      const list = map && typeof map.get_all_variables === "function" && map.get_all_variables() || map && typeof map.getAllVariables === "function" && map.getAllVariables() || [];
      list.forEach((variable) => {
        const name = variable && variable.name;
        if (typeof name === "string" && name.trim()) variables.add(name.trim());
      });
    } catch (e) {
    }
    let blocks = [];
    try {
      blocks = workspace && typeof workspace.get_all_blocks === "function" && workspace.get_all_blocks() || [];
    } catch (e) {
      blocks = [];
    }
    for (const block of blocks) {
      if (!block) continue;
      const type = block.type || "";
      const inputs = block.inputList || [];
      for (const input of inputs) {
        const fields = input && input.fieldRow || [];
        for (const field of fields) {
          if (!field || !field.name) continue;
          const text = fieldText(field);
          if (!text) continue;
          if (VAR_FIELDS.includes(field.name)) variables.add(text);
          else if (field.name === "NAME" && type.startsWith("procedures_")) procedures.add(text);
        }
      }
    }
    return { variables: Array.from(variables), procedures: Array.from(procedures) };
  }
  function buildVariableEntries(name) {
    const out = [];
    const fields = { VAR: name, valname: name };
    const getType = pickType(VARIABLE_GET);
    const setType = pickType(VARIABLE_SET);
    const changeType = pickType(VARIABLE_CHANGE);
    if (getType) out.push(createEntry(getType, name, { fields, kind: "variable" }));
    if (setType) out.push(createEntry(setType, `将 ${name} 设为 0`, { fields, kind: "variable" }));
    if (changeType) out.push(createEntry(changeType, `将 ${name} 增加 1`, { fields, kind: "variable" }));
    return out;
  }
  function buildProcedureEntries(name) {
    const type = pickType(PROCEDURE_CALL);
    return type ? [createEntry(type, name, { fields: { NAME: name }, kind: "procedure" })] : [];
  }
  function dedupeEntries(entries) {
    const seen = /* @__PURE__ */ new Set();
    const out = [];
    for (const entry of entries) {
      const key = `${entry.type}|${entry.norm}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(entry);
    }
    return out;
  }
  function buildDynamicEntries(workspace) {
    const names = collectWorkspaceNames(workspace);
    const entries = [];
    names.variables.forEach((name) => entries.push(...buildVariableEntries(name)));
    names.procedures.forEach((name) => entries.push(...buildProcedureEntries(name)));
    return entries;
  }
  function getIndex(Blockly2) {
    const typeCount = Object.keys(Blockly2.Blocks).length;
    if (indexCache.typeCount === typeCount) return Promise.resolve(indexCache.entries);
    if (indexCache.promise) return indexCache.promise;
    indexCache.promise = (async () => {
      const xmlMap2 = getToolboxXmlMap();
      let types = Object.keys(Blockly2.Blocks);
      if (xmlMap2) {
        const filtered = types.filter((type) => Object.prototype.hasOwnProperty.call(xmlMap2, type));
        if (filtered.length) types = filtered;
      }
      const entries = [];
      for (let i2 = 0; i2 < types.length; i2++) {
        const type = types[i2];
        let def = null;
        try {
          def = getBlockDefine(type);
        } catch (e) {
          def = null;
        }
        let label = resolveLabel(Blockly2, def, type);
        if (!label) label = labelFromInstance(Blockly2, type);
        const labelIsType = !label;
        if (!label) label = type;
        const entry = createEntry(type, label, {
          color: def && typeof def.colour === "string" ? def.colour : "",
          options: extractOptions(Blockly2, def)
        });
        entry.labelIsType = labelIsType;
        entries.push(entry);
        if (i2 > 0 && i2 % 40 === 0) await new Promise((resolve) => setTimeout(resolve, 0));
      }
      entries.sort((a, b) => a.labelIsType === b.labelIsType ? 0 : a.labelIsType ? 1 : -1);
      log("积木索引完成", entries.length);
      indexCache.entries = entries;
      indexCache.typeCount = types.length;
      indexCache.promise = null;
      return entries;
    })();
    return indexCache.promise;
  }
  function rank(entry, query) {
    if (!query) return 0;
    const norm = entry.norm;
    if (norm === query) return 0;
    if (norm.startsWith(query)) return 1;
    if (entry.typeNorm === query) return 2;
    if (entry.typeNorm.includes(query)) return 3;
    if (norm.includes(query)) return 4;
    const options = entry.optionsNorm || [];
    if (options.includes(query)) return 5;
    if (options.some((option) => option.startsWith(query))) return 6;
    if (options.some((option) => option.includes(query))) return 7;
    const optionPinyin = entry.optionsPinyin || [];
    if (optionPinyin.includes(query)) return 8;
    if (optionPinyin.some((item) => item.includes(query))) return 9;
    if (entry.pinyin.includes(query)) return 10;
    if (entry.initials.includes(query)) return 11;
    if (entry.pinyin.some((p) => p.startsWith(query))) return 12;
    if (entry.initials.some((p) => p.startsWith(query))) return 13;
    if (entry.pinyin.some((p) => p.includes(query))) return 14;
    if (entry.initials.some((p) => p.includes(query))) return 15;
    return -1;
  }
  function createEntry(type, label, meta = {}) {
    const options = Array.isArray(meta.options) ? meta.options : [];
    return {
      type,
      label,
      norm: normalize(label),
      typeNorm: normalize(type),
      pinyin: toPinyinVariants(label, 6),
      initials: toPinyinInitialVariants(label, 6),
      // 下拉框选项文案，参与匹配（如搜「隐藏」或「yincang」都能找到带该选项的积木）
      optionsNorm: options.map(normalize).filter(Boolean),
      optionsPinyin: options.reduce((all, option) => all.concat(toPinyinVariants(option, 6)), []),
      // 插入时要预设的字段值（变量名 / 函数名）
      fields: meta.fields || null,
      kind: meta.kind || "",
      color: meta.color || ""
    };
  }
  function searchEntries(entries, rawQuery, limit = MAX_RESULTS) {
    const query = normalize(rawQuery);
    if (!query) return entries.slice(0, limit).map((entry) => ({ entry, score: 0 }));
    const hits = [];
    for (const entry of entries) {
      const score = rank(entry, query);
      if (score >= 0) hits.push({ entry, score });
    }
    hits.sort((a, b) => {
      if (a.score !== b.score) return a.score - b.score;
      if (!a.entry.labelIsType !== !b.entry.labelIsType) return a.entry.labelIsType ? 1 : -1;
      if (a.entry.label.length !== b.entry.label.length) return a.entry.label.length - b.entry.label.length;
      return a.entry.label.localeCompare(b.entry.label, "zh-Hans-CN");
    });
    return hits.slice(0, limit);
  }
  function screenToWorkspace(workspace, screenX, screenY) {
    const svgRect = workspace.get_parent_svg().getBoundingClientRect();
    const scale = workspace.scale;
    return {
      x: (screenX - svgRect.left) / scale - workspace.scroll_xy[0],
      y: (screenY - svgRect.top) / scale - workspace.scroll_xy[1]
    };
  }
  function positionPanel(panel, x, y) {
    const pad = 8;
    const width = panel.offsetWidth;
    const height = panel.offsetHeight;
    let left = Math.min(x, window.innerWidth - width - pad);
    let top = y + 6;
    if (top + height > window.innerHeight - pad) top = Math.max(pad, y - height - 6);
    panel.style.left = Math.max(pad, left) + "px";
    panel.style.top = Math.max(pad, top) + "px";
  }
  function closeBlockSearch() {
    if (!active) return;
    document.removeEventListener("mousedown", active.onDocumentDown, true);
    active.panel.remove();
    active = null;
  }
  async function openBlockSearch(workspace, clientX, clientY) {
    closeBlockSearch();
    const panel = document.createElement("div");
    panel.className = CLS;
    panel.dataset.cuel = "block-search";
    const head = document.createElement("div");
    head.className = `${CLS}__head`;
    head.innerHTML = `
        <svg class="${CLS}__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
            <circle cx="11" cy="11" r="7"></circle><path d="M16.5 16.5L21 21"></path>
        </svg>`;
    const input = document.createElement("input");
    input.className = `${CLS}__input`;
    input.type = "text";
    input.spellcheck = false;
    input.autocomplete = "off";
    input.placeholder = "搜索积木 / 拼音 / 缩写";
    const count = document.createElement("span");
    count.className = `${CLS}__count`;
    head.append(input, count);
    const list = document.createElement("div");
    list.className = `${CLS}__list`;
    const foot = document.createElement("div");
    foot.className = `${CLS}__foot`;
    foot.innerHTML = "<kbd>↑</kbd><kbd>↓</kbd> 选择 <kbd>Enter</kbd> 插入 <kbd>Esc</kbd> 关闭";
    panel.append(head, list, foot);
    document.body.appendChild(panel);
    const state = {
      workspace,
      panel,
      list,
      input,
      count,
      hits: [],
      cursor: 0,
      query: "",
      origin: { x: clientX, y: clientY },
      onDocumentDown: null
    };
    active = state;
    const hint = document.createElement("div");
    hint.className = `${CLS}__hint`;
    hint.textContent = "正在索引积木…";
    list.appendChild(hint);
    positionPanel(panel, clientX, clientY);
    input.focus({ preventScroll: true });
    state.onDocumentDown = (event) => {
      if (!panel.contains(event.target)) closeBlockSearch();
    };
    document.addEventListener("mousedown", state.onDocumentDown, true);
    panel.addEventListener("keydown", (event) => {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        if (!state.hits.length) return;
        const delta = event.key === "ArrowDown" ? 1 : -1;
        setCursor(state, (state.cursor + delta + state.hits.length) % state.hits.length);
      } else if (event.key === "Enter") {
        event.preventDefault();
        insertBlock(state, state.hits[state.cursor]?.entry);
      } else if (event.key === "Escape") {
        event.preventDefault();
        closeBlockSearch();
      }
    });
    let scrollScheduled = false;
    list.addEventListener("scroll", () => {
      if (scrollScheduled) return;
      scrollScheduled = true;
      requestAnimationFrame(() => {
        scrollScheduled = false;
        loadVisibleImages(state);
      });
    });
    let composing = false;
    input.addEventListener("compositionstart", () => composing = true);
    input.addEventListener("compositionend", () => {
      composing = false;
      render();
    });
    input.addEventListener("input", () => {
      if (composing) return;
      render();
    });
    const Blockly2 = await getBlockly();
    const entries = await getIndex(Blockly2);
    if (active !== state) return;
    state.entries = dedupeEntries(buildDynamicEntries(workspace).concat(entries));
    render();
    positionPanel(panel, clientX, clientY);
    function render() {
      const raw = input.value || "";
      if (!state.entries) return;
      state.query = normalize(raw);
      state.hits = searchEntries(state.entries || [], raw);
      state.fallbackName = "";
      if (!state.hits.length && raw.trim()) {
        const fallback = buildVariableEntries(raw.trim());
        if (fallback.length) {
          state.hits = fallback.map((entry) => ({ entry, score: 0 }));
          state.fallbackName = raw.trim();
        }
      }
      state.cursor = 0;
      state.rows = [];
      count.textContent = state.hits.length ? state.hits.length >= MAX_RESULTS ? `${MAX_RESULTS}+` : String(state.hits.length) : "";
      list.textContent = "";
      if (!state.hits.length) {
        const empty = document.createElement("div");
        empty.className = `${CLS}__hint`;
        empty.textContent = raw ? "没有匹配的积木" : "没有可用的积木";
        list.appendChild(empty);
      } else {
        if (state.fallbackName) {
          const tip = document.createElement("div");
          tip.className = `${CLS}__hint ${CLS}__hint--inline`;
          tip.textContent = `没有匹配的积木，把「${state.fallbackName}」当作变量名`;
          list.appendChild(tip);
        }
        state.hits.forEach((hit, i2) => {
          const row = createItem(state, hit.entry, i2);
          list.appendChild(row.item);
          state.rows.push(row);
        });
        loadVisibleImages(state);
        setCursor(state, 0);
      }
      state.list.scrollTop = 0;
    }
    render();
  }
  function createItem(state, entry, i2) {
    const item = document.createElement("div");
    item.className = `${CLS}__item`;
    item.dataset.type = entry.type;
    item.dataset.index = String(i2);
    const thumb = document.createElement("span");
    thumb.className = `${CLS}__thumb`;
    const placeholder = document.createElement("span");
    placeholder.className = `${CLS}__thumb--empty`;
    if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(entry.color)) placeholder.style.background = `${entry.color}33`;
    thumb.appendChild(placeholder);
    const label = document.createElement("span");
    label.className = `${CLS}__label`;
    appendHighlighted(label, entry.label, state.query);
    item.append(thumb, label);
    item.addEventListener("mouseenter", () => setCursor(state, i2));
    item.addEventListener("mousedown", (event) => {
      event.preventDefault();
      insertBlock(state, entry);
    });
    return { item, entry, thumb, loaded: false };
  }
  function appendHighlighted(container, label, query) {
    if (!query) {
      container.textContent = label;
      return;
    }
    const lower = label.toLowerCase();
    const at = lower.indexOf(query);
    if (at < 0) {
      container.textContent = label;
      return;
    }
    container.append(document.createTextNode(label.slice(0, at)));
    const mark = document.createElement("b");
    mark.textContent = label.slice(at, at + query.length);
    container.append(mark, document.createTextNode(label.slice(at + query.length)));
  }
  function setCursor(state, index) {
    state.cursor = index;
    const items = state.list.querySelectorAll(`.${CLS}__item`);
    items.forEach((item, i2) => item.classList.toggle("is-active", i2 === index));
    const node = items[index];
    if (!node) return;
    const listBox = state.list;
    const nodeRect = node.getBoundingClientRect();
    const boxRect = listBox.getBoundingClientRect();
    if (nodeRect.top < boxRect.top) listBox.scrollTop -= boxRect.top - nodeRect.top;
    else if (nodeRect.bottom > boxRect.bottom) listBox.scrollTop += nodeRect.bottom - boxRect.bottom;
  }
  function loadVisibleImages(state) {
    if (!state.rows || !state.rows.length) return;
    const box = state.list.getBoundingClientRect();
    for (const row of state.rows) {
      if (row.loaded) continue;
      const rect = row.item.getBoundingClientRect();
      if (rect.bottom < box.top - 40 || rect.top > box.bottom + 40) continue;
      row.loaded = true;
      const thumb = row.thumb;
      getBlockThumb(state.workspace, row.entry.type, row.entry.fields).then((media) => {
        if (!media || !thumb.isConnected) return;
        let node = null;
        if (media.svg) {
          node = media.svg;
        } else if (media.data_url) {
          node = document.createElement("img");
          node.src = media.data_url;
          node.alt = "";
          node.draggable = false;
        }
        if (!node) return;
        if (media.tall) node.classList.add(`${CLS}__thumb--tall`);
        thumb.textContent = "";
        thumb.appendChild(node);
      });
    }
  }
  function insertBlock(state, entry) {
    if (!entry) return;
    const { workspace, origin } = state;
    closeBlockSearch();
    try {
      const pos = screenToWorkspace(workspace, origin.x, origin.y);
      const block = createBlock(workspace, entry.type, entry.fields);
      if (!block) return;
      if (typeof block.move_by === "function") block.move_by([pos.x, pos.y]);
      if (typeof block.render === "function") block.render();
      log("快速添加积木", entry.type, entry.fields || "");
    } catch (e) {
      log("插入积木失败", entry.type, e);
    }
  }

  // src/features/kn/version-dialog.js
  var WRAPPER_CLS = `${SCRIPT_NAME}KnVersion`;
  async function showKnVersionDialog(version, last) {
    const container = await getElement("#DialogContainer");
    container.insertAdjacentHTML(
      "beforeend",
      `<div class="cuel-dialog cuel-knver ${WRAPPER_CLS} KittenNVersion_wrapper__Gd3xK enter-done">
            <div class="cuel-dialog__close ${WRAPPER_CLS}__close KittenNVersion_closeButton__h3KtN"><i class="IconFont_wrapper__FPeRA"><svg width="1em" height="1em" fill="currentColor" aria-hidden="true" focusable="false"><use xlink:href="#icn_close"></use></svg></i></div>
            <div class="KittenNVersion_container__ByGXd">
                <div class="KittenNVersion_right__Ws8k6">
                    <div class="KittenNVersion_rightContent__npwS4">
                        <div class="KittenNVersion_header__rqn-A">KittenN 新版本提醒</div>
                        <div class="KittenNVersion_content__6aVfp">
                            <div class="KittenNVersion_contentItem__xZhow"><i class="IconFont_wrapper__FPeRA KittenNVersion_iconWrapper__Adswj"><svg width="1em" height="1em" fill="currentColor" aria-hidden="true" focusable="false"><use xlink:href="#icn_version_point"></use></svg></i><div class="KittenNVersion_textWrapper__9XIWE">当前版本：${version}</div></div>
                            <div class="KittenNVersion_contentItem__xZhow"><i class="IconFont_wrapper__FPeRA KittenNVersion_iconWrapper__Adswj"><svg width="1em" height="1em" fill="currentColor" aria-hidden="true" focusable="false"><use xlink:href="#icn_version_point"></use></svg></i><div class="KittenNVersion_textWrapper__9XIWE">上次版本：${last}</div></div>
                        </div>
                        <div class="KittenNVersion_bottom__rL53H"><a target="_blank" rel="noopener noreferrer" class="KittenNVersion_textWrapper__9XIWE" href="https://github.com/BetterNemo-Team/TanyueKn_OfflinePackage_Getter/issues">探月离线包更新<i class="IconFont_wrapper__FPeRA KittenNVersion_chevronRigth__mDmNl"><svg width="1em" height="1em" fill="currentColor" aria-hidden="true" focusable="false"><use xlink:href="#icn_version_chevron-right"></use></svg></i></a></div>
                    </div>
                </div>
            </div>
        </div>
        <div class="${SCRIPT_NAME} Mask_maskDialogWrapper__xpI4Z">
            <div class="Mask_maskDialog__YAj4V enter-done"></div>
        </div>`
    );
    const dialog = await getElement(`.${WRAPPER_CLS}`);
    const mask = await getElement(`div.${SCRIPT_NAME}.Mask_maskDialogWrapper__xpI4Z`);
    if (!dialog || !mask) return;
    dialog.querySelector(`.${WRAPPER_CLS}__close`).addEventListener("click", () => {
      dialog.remove();
      mask.remove();
    });
  }

  // src/features/kn/knpro.js
  var KN_PROBE_MARKERS = ["getStageTarget", "DialogApi", "addError", "BlockParser", "jsonFetch"];
  var KN_PROBE_TRIES = 40;
  var KN_PROBE_INTERVAL = 100;
  var VERSION_IN_SOURCE = /["']1\.\d{1,3}\.\d{1,3}["']/;
  var isModuleExports = (value) => value !== null && (typeof value === "object" || typeof value === "function");
  function readVersion(exportsValue) {
    if (!isModuleExports(exportsValue)) return void 0;
    const versionStr = exportsValue.i || exportsValue.i8;
    return typeof versionStr === "string" && versionStr.startsWith("1.") ? versionStr : void 0;
  }
  async function knPro() {
    const found = { stageUtils: false, dialog: false, errorCollector: false, blockParser: false, sdk: false };
    const collected = () => {
      if (!found.stageUtils) return false;
      if (isPlayer()) return true;
      if (!found.dialog || !found.errorCollector || !found.blockParser) return false;
      return isPC() || found.sdk;
    };
    function hijackFunc(fn, callback) {
      return function(...args) {
        const context = this;
        const getResult = () => fn.apply(context, args);
        return callback.call(context, args, getResult);
      };
    }
    const visitModule = (exportsValue, id) => {
      if (!isModuleExports(exportsValue)) return false;
      if (!found.stageUtils && typeof exportsValue.getStageTarget === "function") {
        kn.stageUtils = {};
        Object.assign(kn.stageUtils, exportsValue);
        found.stageUtils = true;
        log("StageUtils module id", id);
      }
      if (isPlayer()) return collected();
      if (!found.dialog && exportsValue.DialogApi) {
        Object.assign(kn, exportsValue);
        found.dialog = true;
      }
      if (!found.errorCollector) {
        try {
          if (exportsValue.x.instance.addError) {
            kn.ErrorCollector = exportsValue.x.instance;
            found.errorCollector = true;
          }
        } catch (e) {
        }
      }
      if (!found.blockParser && exportsValue.BlockParser) {
        const BlockParser = exportsValue.BlockParser;
        exportsValue.BlockParser = function() {
          const blockParser = BlockParser.apply(arguments);
          log("BlockParser", blockParser);
          return blockParser;
        };
        found.blockParser = true;
        Object.assign(kn, exportsValue);
      }
      if (!isPC() && !found.sdk) {
        try {
          if (exportsValue.$.sdk) {
            const sdk = exportsValue.$.sdk;
            log("sdk", sdk, id);
            sdk.network.jsonFetch = hijackFunc(sdk.network.jsonFetch, (args, getr) => {
              const r = getr();
              const options = args[0];
              if (options && typeof options.url === "string" && options.url.endsWith(".bcmkn"))
                return new Promise((resolve, reject) => {
                  r.then((data) => {
                    log("jsonFetch", options, data);
                    if (data.body.status === 200) processResponseText(data.body.body);
                    resolve(data);
                  }).catch(reject);
                });
              return r;
            });
            found.sdk = true;
          }
        } catch (e) {
        }
      }
      return collected();
    };
    scanCachedModules(webpackReq, visitModule);
    if (!collected()) {
      (async () => {
        for (let i2 = 0; i2 < KN_PROBE_TRIES && !collected(); i2++) {
          await new Promise((resolve) => setTimeout(resolve, KN_PROBE_INTERVAL));
          scanCachedModules(webpackReq, visitModule);
        }
        if (collected()) return;
        probeFactories(webpackReq, {
          sourceMatch: (source) => KN_PROBE_MARKERS.some((marker) => source.includes(marker)),
          visit: visitModule
        });
        log("KN 宿主对象补齐情况", found);
      })();
    }
    if (isPlayer()) {
    } else {
      (() => {
        const dtb = Blockly.xml.dom_to_block;
        Blockly.xml.dom_to_block = function(...args) {
          const result = dtb.apply(this, args);
          return result;
        };
      })();
      (() => {
        const call = dsBridge.call;
        dsBridge.call = function() {
          log("call", ...arguments);
          if (arguments[0] === "events.on" && arguments[1]) {
            let deepEqual = function(obj1, obj2) {
              if (obj1 === obj2) return true;
              if (typeof obj1 !== "object" || obj1 === null || typeof obj2 !== "object" || obj2 === null) {
                return false;
              }
              const keys1 = Object.keys(obj1);
              const keys2 = Object.keys(obj2);
              if (keys1.length !== keys2.length) return false;
              return keys1.every((key) => deepEqual(obj1[key], obj2[key]));
            };
            if (deepEqual(arguments[1], {
              name: "UI",
              target: { id: "NEKO", type: "TOOL" },
              value: { button: "EXIT", type: "BUTTON" }
            })) {
              kn.DialogApi.openMessage([
                {
                  key: "a",
                  message: "666",
                  description: "你点了菜单对吧"
                }
              ]);
            }
          }
          const result = call.apply(this, arguments);
          log("result", result);
          return result;
        };
      })();
      (async () => {
        async function checkKnUpdate(version) {
          const last = storage.get("knVersion") || "0.0.0";
          if (version !== last) {
            storage.set("knVersion", version);
            await showKnVersionDialog(version, last);
          }
        }
        const loading = await getElement("#init-loading");
        while (loading.style.display !== "none") await new Promise((resolve) => requestAnimationFrame(resolve));
        const versionStr = scanCachedModules(webpackReq, readVersion) || probeFactories(webpackReq, { sourceMatch: (source) => VERSION_IN_SOURCE.test(source), visit: readVersion });
        if (!versionStr) return;
        checkKnUpdate(versionStr);
        log("KittenN Version", versionStr);
        knNewToast("当前 KittenN 版本：" + versionStr, "icn_success", 5e3);
      })();
      (async () => {
        const Blocly = await getBlockly();
        await getWorkspace();
        Blockly.mainWorkspace.options.context_menu.workspace.push((ws) => {
          const cnt = ws.get_all_blocks().length;
          return {
            text: `[BKN] 强力删除所有积木 (${cnt} 块)`,
            name: "delete_all",
            enabled: true,
            callback: () => {
              ws.get_all_blocks().forEach((block) => {
                try {
                  if (block.type === "procedures_2_defnoreturn") return;
                  block.dispose();
                } catch (e) {
                }
              });
            }
          };
        });
        log("优化 - 强力删除所有积木 选项已添加");
      })();
      (async () => {
        const catBlockOptions = {
          facing_the_mouse: true
        };
        let eventBlocks = [];
        const Blockly2 = await getBlockly();
        const blockDefs = {};
        for (const type of Object.keys(Blockly2.Blocks)) {
          try {
            const blockDef = getBlockDefine(type);
            blockDefs[type] = blockDef;
            if (blockDef.args0.find((arg) => arg.type === "field_icon")) eventBlocks.push(type);
          } catch (e) {
          }
        }
        function catBlock(event) {
          let blocks = [];
          eventBlocks.forEach((type) => {
            document.querySelectorAll(`#BLINK_WORKSPACE > div.injectionDiv.light > svg.blocklyWsDragSurface > g.blocklyBlockCanvas > g.${type}.blocklyDraggable`).forEach((block) => {
              blocks.push(block);
            });
          });
          blocks.forEach((block) => {
            if (block.getAttribute("data-cat-hat") == "true") {
              return;
            }
            block.setAttribute("data-cat-hat", "true");
            const path = block.querySelector("path.blocklyPath");
            if (!path) return;
            const fill_color = path.getAttribute("fill");
            const stroke_color = path.getAttribute("stroke");
            const cat_bodys = {
              normal: `<path d="M0,31.1505L96,31.0505C93.4,28.8505,90.5,26.7505,87.5,24.9505C88.5,12.4505,82.2,1.65046,79.1,0.150455C75.4,-1.64955,62.6,13.2505,60.7,15.5505C52.3,14.2505,43.7,14.2505,35.3,15.5505C33.4,13.2505,20.6,-1.64954,16.9,0.150455C13.8,1.65046,7.5,12.4505,8.5,24.9505C5.5,26.8505,2.6,28.8505,0,31.1505Z" fill="${fill_color}" fill-opacity="1" style="mix-blend-mode:passthrough"></path><path d="M87.7428,25.8792Q92.1454,28.5208,96.177,31.9321L96.823,31.1688Q92.8506,27.8076,88.5218,25.1813Q89.1223,16.7813,85.7996,8.73462Q84.4545,5.47695,82.7681,3.11031Q81.1561,0.847955,79.8178,0.20038099999999998Q77.1518,-1.0966,69.3767,6.45427Q64.9379,10.765,60.9956,15.5134Q48.5,13.622,36.0044,15.5134Q32.0621,10.765,27.6233,6.45427Q19.8482,-1.09659,17.1813,0.200839Q15.8439,0.847939,14.2319,3.1103Q12.5455,5.47689,11.2003,8.73462Q7.87622,16.7849,8.47875,25.1892Q3.36954,28.4445,0.168713,31.276L0.831287,32.025Q4.0512999999999995,29.1765,9.26753,25.8729L9.52247,25.7114L9.49841,25.4106Q8.83266,17.0887,12.1247,9.11629Q13.4262,5.96417,15.0463,3.69061Q16.5098,1.63664,17.6187,1.100074Q19.6548,0.10954799999999998,26.9267,7.17165Q31.4282,11.5433,35.4145,16.3689L35.5956,16.588L35.8765,16.5446Q48.5,14.5909,61.1235,16.5446L61.4044,16.588L61.5855,16.3689Q65.5719,11.5433,70.0733,7.17164Q77.3452,0.109545,79.3822,1.100542Q80.4902,1.63665,81.9537,3.69061Q83.5738,5.96424,84.8754,9.11629Q88.1673,17.0889,87.5016,25.4106L87.4769,25.7197L87.7428,25.8792Z" fill-rule="evenodd" fill="${stroke_color}" fill-opacity="1" style="mix-blend-mode:passthrough"></path>`,
              left: `<g transform="matrix(-1,0,0,1,192.64599609375,0)"><g><path d="M96.322998046875,31.6397578125L192.322998046875,31.5397578125C189.722998046875,29.3397578125,186.822998046875,27.2397578125,183.822998046875,25.4397578125C188.822998046875,21.4892578125,191.922998046875,7.9892578125,188.822998046875,6.4892578125C187.066398046875,5.6346778125,182.01879804687502,7.7442178125,176.152498046875,10.1959878125C169.662498046875,12.9083578125,162.17029804687502,16.0396578125,157.022998046875,16.0397578125C148.622998046875,14.7397578125,140.022998046875,14.7397578125,131.622998046875,16.0397578125C129.722998046875,13.7397578125,116.922998046875,-1.1602821875,113.222998046875,0.6397128125C110.122998046875,2.1397178125,103.822998046875,12.9397578125,104.822998046875,25.4397578125C101.822998046875,27.3397578125,98.922998046875,29.3397578125,96.322998046875,31.6397578125Z" fill="${fill_color}" fill-opacity="1" style="mix-blend-mode:passthrough"/></g><g><path d="M183.565798046875,25.8684578125Q187.968398046875,28.5100578125,191.99999804687502,31.9213578125L192.64599804687498,31.1580578125Q188.82509804687498,27.9249578125,184.674398046875,25.3718578125Q188.071498046875,22.2739578125,189.845598046875,15.1666578125Q190.65739804687502,11.9144578125,190.552198046875,9.5057278125Q190.430198046875,6.7114478125,189.040798046875,6.0391778125Q187.680898046875,5.3776378125,183.87289804687498,6.6276778125Q181.639398046875,7.3608778125,175.959598046875,9.7346578125Q169.235498046875,12.5448578125,165.924498046875,13.6611578125Q160.38429804687502,15.5289578125,157.060998046875,15.5396578125Q144.444198046875,13.5929578125,131.827398046875,15.5026578125Q127.885098046875,10.7542578125,123.446298046875,6.4435278125Q115.67119804687499,-1.1073321875,113.004298046875,0.1900968125Q111.666898046875,0.8371968125,110.054898046875,3.0995578125Q108.368498046875,5.4661478125,107.023298046875,8.7238778125Q103.699218046875,16.7741578125,104.301748046875,25.1784578125Q99.192538046875,28.4337578125,95.991711046875,31.2652578125L96.654285046875,32.0142578125Q99.874298046875,29.1657578125,105.090528046875,25.8621578125L105.345468046875,25.7006578125L105.321408046875,25.3998578125Q104.655658046875,17.0779578125,107.947698046875,9.1055478125Q109.249198046875,5.9534278125,110.869298046875,3.6798678125Q112.332798046875,1.6258978125,113.441698046875,1.0893318125Q115.477798046875,0.09880581249999998,122.749698046875,7.1609078125Q127.251198046875,11.5325578125,131.237498046875,16.3581578125L131.418598046875,16.5772578125L131.699498046875,16.5338578125Q144.322998046875,14.5801578125,156.946498046875,16.5338578125L156.984498046875,16.5397578125L157.022998046875,16.5397578125Q160.516498046875,16.5396578125,166.243998046875,14.6087578125Q169.588498046875,13.4812578125,176.345298046875,10.6573578125Q181.98869804687502,8.298727812500001,184.18479804687502,7.5777978125Q187.607898046875,6.4541278125,188.605198046875,6.9393378125Q189.45719804687502,7.3515678125,189.553198046875,9.5493678125Q189.65209804687498,11.8130578125,188.875398046875,14.9244578125Q187.045098046875,22.2567578125,183.512998046875,25.0473578125L182.945098046875,25.4960578125L183.565798046875,25.8684578125Z" fill-rule="evenodd" fill="${stroke_color}" fill-opacity="1"/></g></g>`,
              right: `<g><path d="M0.331298828125,31.6397578125L96.331298828125,31.5397578125C93.731298828125,29.3397578125,90.831298828125,27.2397578125,87.831298828125,25.4397578125C92.831298828125,21.4892578125,95.931298828125,7.9892578125,92.831298828125,6.4892578125C91.074698828125,5.6346778125,86.027098828125,7.7442178125,80.160798828125,10.1959878125C73.670798828125,12.9083578125,66.178598828125,16.0396578125,61.031298828125,16.0397578125C52.631298828125,14.7397578125,44.031298828125,14.7397578125,35.631298828125,16.0397578125C33.731298828125,13.7397578125,20.931298828125,-1.1602821875,17.231298828125,0.6397128125C14.131298828125,2.1397178125,7.831298828125,12.9397578125,8.831298828125,25.4397578125C5.831298828125,27.3397578125,2.931298828125,29.3397578125,0.331298828125,31.6397578125Z" fill="${fill_color}" fill-opacity="1" style="mix-blend-mode:passthrough"/></g><g><path d="M87.574098828125,25.8684578125Q91.976698828125,28.5100578125,96.008298828125,31.9213578125L96.654298828125,31.1580578125Q92.833398828125,27.9249578125,88.682698828125,25.3718578125Q92.079798828125,22.2739578125,93.853898828125,15.1666578125Q94.665698828125,11.9144578125,94.560498828125,9.5057278125Q94.438498828125,6.7114478125,93.049098828125,6.0391778125Q91.689198828125,5.3776378125,87.881198828125,6.6276778125Q85.647698828125,7.3608778125,79.967898828125,9.7346578125Q73.243798828125,12.5448578125,69.932798828125,13.6611578125Q64.392598828125,15.5289578125,61.069298828125,15.5396578125Q48.452498828125,13.5929578125,35.835698828125,15.5026578125Q31.893398828125,10.7542578125,27.454598828125,6.4435278125Q19.679498828125,-1.1073321875,17.012598828125,0.1900968125Q15.675198828125,0.8371968125,14.063198828125,3.0995578125Q12.376798828125,5.4661478125,11.031598828125,8.7238778125Q7.707518828125,16.7741578125,8.310048828125,25.1784578125Q3.200838828125,28.4337578125,0.000011828125000001855,31.2652578125L0.662585828125,32.0142578125Q3.882598828125,29.1657578125,9.098828828125,25.8621578125L9.353768828125,25.7006578125L9.329708828125,25.3998578125Q8.663958828125,17.0779578125,11.955998828125,9.1055478125Q13.257498828125,5.9534278125,14.877598828125,3.6798678125Q16.341098828125,1.6258978125,17.449998828125,1.0893318125Q19.486098828125,0.09880581249999998,26.757998828125,7.1609078125Q31.259498828125,11.5325578125,35.245798828125,16.3581578125L35.426898828125,16.5772578125L35.707798828125,16.5338578125Q48.331298828125,14.5801578125,60.954798828125,16.5338578125L60.992798828125,16.5397578125L61.031298828125,16.5397578125Q64.524798828125,16.5396578125,70.252298828125,14.6087578125Q73.596798828125,13.4812578125,80.353598828125,10.6573578125Q85.996998828125,8.298727812500001,88.193098828125,7.5777978125Q91.616198828125,6.4541278125,92.613498828125,6.9393378125Q93.465498828125,7.3515678125,93.561498828125,9.5493678125Q93.660398828125,11.8130578125,92.883698828125,14.9244578125Q91.053398828125,22.2567578125,87.521298828125,25.0473578125L86.953398828125,25.4960578125L87.574098828125,25.8684578125Z" fill-rule="evenodd" fill="${stroke_color}" fill-opacity="1"/></g>`
            };
            const cat_hat_html = `<g style="transform: translate(15px, -30px);" class="cat_hat"><g class="cat_hat_body">${cat_bodys["normal"]}</g><g fill="#000000" style="transform: translate(6.1845px, 32.3896px);" class="cat_hat_eyes"><path d="M25.2-1.1c0.1,0,0.2,0,0.2,0l8.3-2.1l-7-4.8c-0.5-0.3-1.1-0.2-1.4,0.3s-0.2,1.1,0.3,1.4L29-4.1l-4,1c-0.5,0.1-0.9,0.7-0.7,1.2C24.3-1.4,24.7-1.1,25.2-1.1z" fill-opacity="0" class="cat_hat_left_eye2"></path><path d="M62.4-1.1c-0.1,0-0.2,0-0.2,0l-8.3-2.1l7-4.8c0.5-0.3,1.1-0.2,1.4,0.3s0.2,1.1-0.3,1.4l-3.4,2.3l4,1c0.5,0.1,0.9,0.7,0.7,1.2C63.2-1.4,62.8-1.1,62.4-1.1z" fill-opacity="0" class="cat_hat_right_eye2"></path><circle cx="59.2" cy="-3.3" r="3.4" fill-opacity="0.6" class="cat_hat_right_eye1"></circle><circle cx="29.1" cy="-3.3" r="3.4" fill-opacity="0.6" class="cat_hat_left_eye1"></circle><path d="M45.6,0.1c-0.9,0-1.7-0.3-2.3-0.9c-0.6,0.6-1.3,0.9-2.2,0.9c-0.9,0-1.8-0.3-2.3-0.9c-1-1.1-1.1-2.6-1.1-2.8c0-0.5,0.5-1,1-1l0,0c0.6,0,1,0.5,1,1c0,0.4,0.1,1.7,1.4,1.7c0.5,0,0.7-0.2,0.8-0.3c0.3-0.3,0.4-1,0.4-1.3c0-0.1,0-0.1,0-0.2c0-0.5,0.5-1,1-1l0,0c0.5,0,1,0.4,1,1c0,0,0,0.1,0,0.2c0,0.3,0.1,0.9,0.4,1.2C44.8-2.2,45-2,45.5-2s0.7-0.2,0.8-0.3c0.3-0.4,0.4-1.1,0.3-1.3c0-0.5,0.4-1,0.9-1.1c0.5,0,1,0.4,1.1,0.9c0,0.2,0.1,1.8-0.8,2.8C47.5-0.4,46.8,0.1,45.6,0.1z" fill-opacity="0.6"></path></g><path d="M73.1-15.6c1.7-4.2,4.5-9.1,5.8-8.5c1.6,0.8,5.4,7.9,5,15.4c0,0.6-0.7,0.7-1.1,0.5c-3-1.6-6.4-2.8-8.6-3.6C72.8-12.3,72.4-13.7,73.1-15.6z" fill="#FFD5E6" fill-opacity="" style="transform: translate(-2px, 34px);" class="cat_hat_right_ear"></path><path d="M22.4-15.6c-1.7-4.2-4.5-9.1-5.8-8.5c-1.6,0.8-5.4,7.9-5,15.4c0,0.6,0.7,0.7,1.1,0.5c3-1.6,6.4-2.8,8.6-3.6C22.8-12.3,23.2-13.7,22.4-15.6z" fill="#FFD5E6" fill-opacity="" style="transform: translate(4px, 34px);" class="cat_hat_left_ear"></path></g>`;
            path.insertAdjacentHTML("afterend", cat_hat_html);
            const cat_hat = block.querySelector("g.cat_hat");
            if (!cat_hat) return;
            const left_eye1 = cat_hat.querySelector(".cat_hat_left_eye1");
            const left_eye2 = cat_hat.querySelector(".cat_hat_left_eye2");
            const right_eye1 = cat_hat.querySelector(".cat_hat_right_eye1");
            const right_eye2 = cat_hat.querySelector(".cat_hat_right_eye2");
            if (!left_eye1 || !right_eye1 || !left_eye2 || !right_eye2) return;
            function wink(type1, type2) {
              type1.style.fillOpacity = "0";
              type2.style.fillOpacity = "0.6";
              setTimeout(() => {
                type1.style.fillOpacity = "0.6";
                type2.style.fillOpacity = "0";
              }, 100);
            }
            left_eye1.onmouseover = () => wink(left_eye1, left_eye2);
            right_eye1.onmouseover = () => wink(right_eye1, right_eye2);
            const cat_body = cat_hat.querySelector(".cat_hat_body");
            const left_ear = cat_hat.querySelector(".cat_hat_left_ear");
            const right_ear = cat_hat.querySelector(".cat_hat_right_ear");
            if (!left_ear || !right_ear) return;
            function toggle(type, ear) {
              if (!cat_body) return;
              ear.style.fillOpacity = "0";
              cat_body.innerHTML = cat_bodys[type];
              setTimeout(() => {
                cat_body.innerHTML = cat_bodys["normal"];
                ear.style.fillOpacity = "1";
              }, 80);
            }
            left_ear.onmouseover = () => {
              toggle("left", left_ear);
              wink(left_eye1, left_eye2);
              wink(right_eye1, right_eye2);
            };
            right_ear.onmouseover = () => {
              toggle("right", right_ear);
              wink(left_eye1, left_eye2);
              wink(right_eye1, right_eye2);
            };
          });
          document.querySelectorAll("g.cat_hat > g.cat_hat_eyes").forEach((cat) => {
            try {
              if (!catBlockOptions["facing_the_mouse"]) return;
              let catX = cat.getBoundingClientRect().x;
              let catY = cat.getBoundingClientRect().y;
              let x = event.clientX || catX;
              let y = event.clientY || catY;
              cat.style.transform = `translate(${(x - catX) / 100 + 4}px, ${(y - catY) / 100 + 32}px)`;
            } catch (e) {
            }
          });
          window["catBlock"] = catBlock;
        }
        function enableCatBlock() {
          catBlock({});
          document.addEventListener("mousemove", catBlock);
        }
        function disableCatBlock() {
          document.removeEventListener("mousemove", catBlock);
          document.querySelectorAll("g.cat_hat").forEach((cat) => {
            if (!cat.parentElement) return;
            cat.parentElement.setAttribute("data-cat-hat", "false");
            cat.remove();
          });
        }
        enableCatBlock();
      })();
      (async () => {
        const workspace = await getWorkspace();
        const target = workspace.get_canvas().parentNode;
        target.addEventListener("click", (event) => {
          if (!event.shiftKey) return;
          event.preventDefault();
          event.stopPropagation();
          openBlockSearch(workspace, event.clientX, event.clientY);
        });
      })();
    }
  }

  // src/features/kn/native-save.js
  var WORK_KEY_RE = /\.bcmkn(?:k|h)?$/i;
  function isWorkUpload(data) {
    return !!(data && typeof data === "object" && typeof data.key === "string" && WORK_KEY_RE.test(data.key.split("?")[0]));
  }
  function injectIntoText(data) {
    if (typeof data.text !== "string") return false;
    const json = JSON.parse(data.text);
    if (!json || typeof json !== "object" || Array.isArray(json)) return false;
    data.text = JSON.stringify(modifyWorkData(json));
    return true;
  }
  function injectIntoDataUrl(data) {
    if (typeof data.dataUrl !== "string") return false;
    const comma = data.dataUrl.indexOf(",");
    if (comma < 0) return false;
    const header = data.dataUrl.slice(0, comma + 1);
    const binary = atob(data.dataUrl.slice(comma + 1));
    const bytes = new Uint8Array(binary.length);
    for (let i2 = 0; i2 < binary.length; i2++) bytes[i2] = binary.charCodeAt(i2);
    const text = new TextDecoder("utf-8").decode(bytes);
    const json = JSON.parse(text);
    if (!json || typeof json !== "object" || Array.isArray(json)) return false;
    const newBytes = new TextEncoder().encode(JSON.stringify(modifyWorkData(json)));
    let out = "";
    const CHUNK = 32768;
    for (let i2 = 0; i2 < newBytes.length; i2 += CHUNK) {
      out += String.fromCharCode.apply(null, newBytes.subarray(i2, i2 + CHUNK));
    }
    data.dataUrl = header + btoa(out);
    return true;
  }
  var installed = false;
  function hookKnNativeSave() {
    if (installed) return true;
    const dsbridge = window._dsbridge;
    if (!dsbridge || typeof dsbridge.call !== "function") return false;
    const originalCall = dsbridge.call.bind(dsbridge);
    const wrappedCall = function(name, argStr) {
      if (name === "network.fileUpload" && typeof argStr === "string") {
        try {
          const payload = JSON.parse(argStr);
          const data = payload && payload.data;
          if (isWorkUpload(data)) {
            let changed = false;
            try {
              changed = injectIntoText(data);
            } catch (e) {
              error("KN 原生存档解析 text 失败", e);
            }
            if (!changed) {
              try {
                changed = injectIntoDataUrl(data);
              } catch (e) {
                error("KN 原生存档解析 dataUrl 失败", e);
              }
            }
            if (changed) argStr = JSON.stringify(payload);
          }
        } catch (e) {
          error("KN 原生存档写入扩展数据失败", e);
        }
      }
      return originalCall(name, argStr);
    };
    try {
      dsbridge.call = wrappedCall;
      if (dsbridge.call === wrappedCall) {
        installed = true;
        log("已劫持 KN 原生存档上传");
        return true;
      }
    } catch (e) {
    }
    try {
      Object.defineProperty(window, "_dsbridge", {
        configurable: true,
        get() {
          return { call: wrappedCall };
        }
      });
      installed = true;
      log("已劫持 KN 原生存档上传（代理）");
      return true;
    } catch (e) {
      error("无法劫持 KN 原生存档上传", e);
      return false;
    }
  }

  // src/features/bn.js
  async function betterNemo() {
    BN_CUEL_BRIDGE.CUE_EXTS = exts;
    BN_CUEL_BRIDGE.installExt = installExt;
    try {
      Object.defineProperty(BN_CUEL_BRIDGE, "getWorkConfig", {
        value: getSerializableWorkConfig,
        configurable: true,
        enumerable: false
      });
    } catch (e) {
      BN_CUEL_BRIDGE.getWorkConfig = getSerializableWorkConfig;
    }
    function applyWorkExtData() {
      const workData = BN_CUEL_BRIDGE.WORK_EXT_DATA;
      if (!workData || typeof workData !== "object") {
        loadWorkConfig(null);
        return;
      }
      const extData = workData[extDataKey];
      const hasExt = !!(extData && typeof extData === "object" && Object.keys(extData).length);
      loadWorkConfig(workData[WORK_CONFIG_KEY] || null, { holdAutoRun: hasExt });
      if (!hasExt) {
        resumeWorkAutoRun();
        return;
      }
      const tasks = Object.keys(extData).map((key) => {
        log("安装扩展", extData[key].title);
        return installExt(extData[key]._sourceCode, true, key);
      });
      Promise.allSettled(tasks).then(() => resumeWorkAutoRun());
    }
    if (BN_CUEL_BRIDGE.WORK_EXT_DATA === null) BN_CUEL_BRIDGE.on("workExtDataLoaded", applyWorkExtData);
    else applyWorkExtData();
  }

  // src/features/fix.js
  function fixBug() {
    adapter.applyFix();
  }

  // src/ui/assets/update-banner.js
  var UPDATE_BANNER = "data:image/webp;base64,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";

  // src/ui/changelog.js
  var SCRIPT_UPDATE_DESC = `
# 2026.12.17
新增 [KN] 积木调试扩展积木C口支持
新增 [KN] 播放器扩展积木C口运行支持
修复 [KN] 部分C口积木的编译错误
新增 [KN] 扩展积木C口输入支持
# 2026.12.13
修复 [KN] 扩展积木转文本支持
# 2026.12.12
修复 [KN] 画板、背包等界面无法打开
新增 [KN] 移动端适配
更新 [KN] 积木快速搜索优化
# 2026.11.22
修复 [KN] 更新 1.8.52 后无法检测更新
修复 [KN] 扩展无法被保存到作品中
# 2026.8.28
更新 [播放器] 扩展安装提示
修复 获取 Webpack Require 时 chunk 冲突
# 2026.8.27
更新 [KN] 积木快速搜索
更新 脚本更新提示
修复 [播放器] 图标异常
# 2026.8.24
修复 [播放器] 扩展无法获取画笔对象
新增 脚本更新提示`;
  var TAG_CLASS = {
    新增: "cuel-note__tag--new",
    更新: "cuel-note__tag--update",
    修复: "cuel-note__tag--fix"
  };
  var DOT = `<i class="cuel-note__dot"><svg width="1em" height="1em" fill="currentColor" aria-hidden="true" focusable="false" viewBox="0 0 1024 1024"><path d="M512 512m-213.333333 0a213.333333 213.333333 0 1 0 426.666666 0 213.333333 213.333333 0 1 0-426.666666 0Z" fill="#D9D9D9" p-id="10239"></path></svg></i>`;
  function renderChangelog(text = SCRIPT_UPDATE_DESC) {
    return text.split("\n").map((raw) => {
      let text2 = raw;
      let dot = DOT;
      let tag = text2.split(" ")[0];
      if (tag === "#") text2 = text2.slice(2), dot = "";
      const tagClass = TAG_CLASS[tag];
      if (tagClass) text2 = text2.slice(tag.length), tag = `<div class="cuel-note__tag ${tagClass}">${tag}</div>`;
      else tag = "";
      return `<div class="cuel-note">${dot}${tag}<div class="cuel-note__text KittenNVersion_textWrapper__9XIWE">${text2}</div></div>`;
    }).join("");
  }
  async function showUpdateDialog(body = renderChangelog()) {
    const root = await getElement("#root");
    root.insertAdjacentHTML(
      "beforeend",
      `<div class="cuel-dialog ${UPDATE_DIALOG_CLS} ${SCRIPT_NAME}UpdateDialog">
            <div class="cuel-dialog__close ${SCRIPT_NAME}UpdateDialog__close"><i class="IconFont_wrapper__FPeRA"><svg width="1em" height="1em" fill="currentColor" aria-hidden="true" focusable="false" viewBox="0 0 1024 1024"><path d="M270.378667 210.048l241.365333 241.322667 241.365333-241.322667a42.666667 42.666667 0 1 1 60.330667 60.330667l-241.322667 241.365333 241.322667 241.365333a42.666667 42.666667 0 1 1-60.330667 60.330667l-241.365333-241.322667-241.365333 241.322667a42.666667 42.666667 0 0 1-60.330667-60.330667l241.322667-241.365333-241.322667-241.365333a42.666667 42.666667 0 0 1 60.330667-60.330667z"></path></svg></i></div>
            <div class="${UPDATE_DIALOG_CLS}__body">
                <div class="${UPDATE_DIALOG_CLS}__banner"><img src="${UPDATE_BANNER}" alt="CUE Loader"></div>
                <div class="${UPDATE_DIALOG_CLS}__main">
                    <div class="${UPDATE_DIALOG_CLS}__title">CUE Loader 已更新！</div>
                    <div class="${UPDATE_DIALOG_CLS}__desc">${body}</div>
                </div>
            </div>
        </div>`
    );
    const dialog = root.querySelector(`.${UPDATE_DIALOG_CLS}`);
    if (!dialog) return;
    dialog.querySelector(`.${SCRIPT_NAME}UpdateDialog__close`).onclick = () => dialog.remove();
  }
  async function maybeShowUpdateDialog() {
    if (isWorkConfigEnabled("hideUpdateLog")) return;
    if (storage.get("UPDATE_DESC") === SCRIPT_UPDATE_DESC) return;
    storage.set("UPDATE_DESC", SCRIPT_UPDATE_DESC);
    await showUpdateDialog();
  }

  // src/features/main.js
  async function main() {
    hijackXhrReq();
    if (isEnv(ENV.KN)) hookKnNativeSave();
    if (!isEnv(ENV.BN)) {
      log("获取 webpack require...");
      if (!webpackReq && !await adapter.getWebpackReq()) {
        error("无法获取 webpack require");
        return;
      }
    }
    if (isEnv(ENV.KN, ENV.KN_PLAYER)) knPro();
    log("获取 heart...");
    await adapter.getHeart();
    while (!heart) {
      await adapter.getHeart();
      await new Promise((resolve) => requestAnimationFrame(resolve));
    }
    log("成功获取 heart", heart);
    window.heart = heart;
    initWorkConfig();
    heart.event_bus?.error?.all?.immediate?.sub?.((e) => {
      error(e.error?.stack);
    });
    if (isEnv(ENV.BN)) betterNemo();
    if (adapter.needsCompilerInjection()) (async () => {
      while (!(heart?.runtime_manager || heart?.get_runtime_manager?.())?.run_mgr)
        await new Promise((resolve) => requestAnimationFrame(resolve));
      const rm = heart.runtime_manager || heart.get_runtime_manager();
      const runMgr = rm.run_mgr;
      while (!installCompilerInjection(runMgr))
        await new Promise((resolve) => requestAnimationFrame(resolve));
    })();
    if (adapter.supportsRunManager()) (async () => {
      while (!(heart?.runtime_manager || heart?.get_runtime_manager?.())?.run_mgr?.send_action)
        await new Promise((resolve) => requestAnimationFrame(resolve));
      const rm = heart.runtime_manager || heart.get_runtime_manager();
      const send_action = rm.run_mgr.send_action;
      rm.run_mgr.send_action = function() {
        const result = send_action.apply(this, arguments);
        log("send action", ...arguments, "result", result);
        return result;
      };
    })();
    fixBug();
    if (!isPlayer()) {
      if (!isEnv(ENV.BN)) {
        window.CUEL_NATIVE_ACTION = (action) => {
          if (action === "import") openExtImport();
          else if (action === "shop") openExtShop();
          else if (action === "workconfig" || action === "config") openWorkConfig();
          else if (action === "more" || action === "menu") openMoreMenu();
        };
        addExtImportBtn();
        extShop().catch(error).then(() => extWorkConfig()).catch(error);
      }
      await reloadToolbox();
      setInterval(() => reloadToolbox(), 2e3);
    }
    async function testExtension(file) {
      installExt(
        await (await fetch("http:/localhost:8080/" + file)).text(),
        false,
        file
      );
    }
    if (window.__DEBUG__ && !isPlayer() && !new URLSearchParams(location.search).has("workId")) {
      testExtension("other/调试.cue.js");
    }
    if (!isEnv(ENV.KITTEN3_PLAYER, ENV.KITTEN4_PLAYER, ENV.BN_PLAYER)) maybeShowUpdateDialog().catch(error);
  }

  // src/index.js
  hijackXhrReq();
  hijackFetchReq();
  function boot() {
    ensureStyles();
    console.log(`%cWelcome to ❤ ${SCRIPT_NAME} - Preview Ver ❤ o(*￣▽￣*)ブ`, "color:#ea80fc;");
    log("env", env);
    main().catch(error);
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else boot();
})();
