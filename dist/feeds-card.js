/*! feeds-card 2.0.0 | MIT License */
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __decorateClass = (decorators, target, key, kind) => {
  var result = kind > 1 ? void 0 : kind ? __getOwnPropDesc(target, key) : target;
  for (var i7 = decorators.length - 1, decorator; i7 >= 0; i7--)
    if (decorator = decorators[i7])
      result = (kind ? decorator(target, key, result) : decorator(result)) || result;
  if (kind && result) __defProp(target, key, result);
  return result;
};

// node_modules/@lit/reactive-element/css-tag.js
var t = globalThis;
var e = t.ShadowRoot && (void 0 === t.ShadyCSS || t.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype;
var s = /* @__PURE__ */ Symbol();
var o = /* @__PURE__ */ new WeakMap();
var n = class {
  constructor(t6, e6, o6) {
    if (this._$cssResult$ = true, o6 !== s) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = t6, this.t = e6;
  }
  get styleSheet() {
    let t6 = this.o;
    const s5 = this.t;
    if (e && void 0 === t6) {
      const e6 = void 0 !== s5 && 1 === s5.length;
      e6 && (t6 = o.get(s5)), void 0 === t6 && ((this.o = t6 = new CSSStyleSheet()).replaceSync(this.cssText), e6 && o.set(s5, t6));
    }
    return t6;
  }
  toString() {
    return this.cssText;
  }
};
var r = (t6) => new n("string" == typeof t6 ? t6 : t6 + "", void 0, s);
var i = (t6, ...e6) => {
  const o6 = 1 === t6.length ? t6[0] : e6.reduce((e7, s5, o7) => e7 + ((t7) => {
    if (true === t7._$cssResult$) return t7.cssText;
    if ("number" == typeof t7) return t7;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + t7 + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(s5) + t6[o7 + 1], t6[0]);
  return new n(o6, t6, s);
};
var S = (s5, o6) => {
  if (e) s5.adoptedStyleSheets = o6.map((t6) => t6 instanceof CSSStyleSheet ? t6 : t6.styleSheet);
  else for (const e6 of o6) {
    const o7 = document.createElement("style"), n5 = t.litNonce;
    void 0 !== n5 && o7.setAttribute("nonce", n5), o7.textContent = e6.cssText, s5.appendChild(o7);
  }
};
var c = e ? (t6) => t6 : (t6) => t6 instanceof CSSStyleSheet ? ((t7) => {
  let e6 = "";
  for (const s5 of t7.cssRules) e6 += s5.cssText;
  return r(e6);
})(t6) : t6;

// node_modules/@lit/reactive-element/reactive-element.js
var { is: i2, defineProperty: e2, getOwnPropertyDescriptor: h, getOwnPropertyNames: r2, getOwnPropertySymbols: o2, getPrototypeOf: n2 } = Object;
var a = globalThis;
var c2 = a.trustedTypes;
var l = c2 ? c2.emptyScript : "";
var p = a.reactiveElementPolyfillSupport;
var d = (t6, s5) => t6;
var u = { toAttribute(t6, s5) {
  switch (s5) {
    case Boolean:
      t6 = t6 ? l : null;
      break;
    case Object:
    case Array:
      t6 = null == t6 ? t6 : JSON.stringify(t6);
  }
  return t6;
}, fromAttribute(t6, s5) {
  let i7 = t6;
  switch (s5) {
    case Boolean:
      i7 = null !== t6;
      break;
    case Number:
      i7 = null === t6 ? null : Number(t6);
      break;
    case Object:
    case Array:
      try {
        i7 = JSON.parse(t6);
      } catch (t7) {
        i7 = null;
      }
  }
  return i7;
} };
var f = (t6, s5) => !i2(t6, s5);
var b = { attribute: true, type: String, converter: u, reflect: false, useDefault: false, hasChanged: f };
Symbol.metadata ?? (Symbol.metadata = /* @__PURE__ */ Symbol("metadata")), a.litPropertyMetadata ?? (a.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
var y = class extends HTMLElement {
  static addInitializer(t6) {
    this._$Ei(), (this.l ?? (this.l = [])).push(t6);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(t6, s5 = b) {
    if (s5.state && (s5.attribute = false), this._$Ei(), this.prototype.hasOwnProperty(t6) && ((s5 = Object.create(s5)).wrapped = true), this.elementProperties.set(t6, s5), !s5.noAccessor) {
      const i7 = /* @__PURE__ */ Symbol(), h4 = this.getPropertyDescriptor(t6, i7, s5);
      void 0 !== h4 && e2(this.prototype, t6, h4);
    }
  }
  static getPropertyDescriptor(t6, s5, i7) {
    const { get: e6, set: r6 } = h(this.prototype, t6) ?? { get() {
      return this[s5];
    }, set(t7) {
      this[s5] = t7;
    } };
    return { get: e6, set(s6) {
      const h4 = e6?.call(this);
      r6?.call(this, s6), this.requestUpdate(t6, h4, i7);
    }, configurable: true, enumerable: true };
  }
  static getPropertyOptions(t6) {
    return this.elementProperties.get(t6) ?? b;
  }
  static _$Ei() {
    if (this.hasOwnProperty(d("elementProperties"))) return;
    const t6 = n2(this);
    t6.finalize(), void 0 !== t6.l && (this.l = [...t6.l]), this.elementProperties = new Map(t6.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(d("finalized"))) return;
    if (this.finalized = true, this._$Ei(), this.hasOwnProperty(d("properties"))) {
      const t7 = this.properties, s5 = [...r2(t7), ...o2(t7)];
      for (const i7 of s5) this.createProperty(i7, t7[i7]);
    }
    const t6 = this[Symbol.metadata];
    if (null !== t6) {
      const s5 = litPropertyMetadata.get(t6);
      if (void 0 !== s5) for (const [t7, i7] of s5) this.elementProperties.set(t7, i7);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [t7, s5] of this.elementProperties) {
      const i7 = this._$Eu(t7, s5);
      void 0 !== i7 && this._$Eh.set(i7, t7);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(s5) {
    const i7 = [];
    if (Array.isArray(s5)) {
      const e6 = new Set(s5.flat(1 / 0).reverse());
      for (const s6 of e6) i7.unshift(c(s6));
    } else void 0 !== s5 && i7.push(c(s5));
    return i7;
  }
  static _$Eu(t6, s5) {
    const i7 = s5.attribute;
    return false === i7 ? void 0 : "string" == typeof i7 ? i7 : "string" == typeof t6 ? t6.toLowerCase() : void 0;
  }
  constructor() {
    super(), this._$Ep = void 0, this.isUpdatePending = false, this.hasUpdated = false, this._$Em = null, this._$Ev();
  }
  _$Ev() {
    this._$ES = new Promise((t6) => this.enableUpdating = t6), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), this.constructor.l?.forEach((t6) => t6(this));
  }
  addController(t6) {
    (this._$EO ?? (this._$EO = /* @__PURE__ */ new Set())).add(t6), void 0 !== this.renderRoot && this.isConnected && t6.hostConnected?.();
  }
  removeController(t6) {
    this._$EO?.delete(t6);
  }
  _$E_() {
    const t6 = /* @__PURE__ */ new Map(), s5 = this.constructor.elementProperties;
    for (const i7 of s5.keys()) this.hasOwnProperty(i7) && (t6.set(i7, this[i7]), delete this[i7]);
    t6.size > 0 && (this._$Ep = t6);
  }
  createRenderRoot() {
    const t6 = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return S(t6, this.constructor.elementStyles), t6;
  }
  connectedCallback() {
    this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this.enableUpdating(true), this._$EO?.forEach((t6) => t6.hostConnected?.());
  }
  enableUpdating(t6) {
  }
  disconnectedCallback() {
    this._$EO?.forEach((t6) => t6.hostDisconnected?.());
  }
  attributeChangedCallback(t6, s5, i7) {
    this._$AK(t6, i7);
  }
  _$ET(t6, s5) {
    const i7 = this.constructor.elementProperties.get(t6), e6 = this.constructor._$Eu(t6, i7);
    if (void 0 !== e6 && true === i7.reflect) {
      const h4 = (void 0 !== i7.converter?.toAttribute ? i7.converter : u).toAttribute(s5, i7.type);
      this._$Em = t6, null == h4 ? this.removeAttribute(e6) : this.setAttribute(e6, h4), this._$Em = null;
    }
  }
  _$AK(t6, s5) {
    const i7 = this.constructor, e6 = i7._$Eh.get(t6);
    if (void 0 !== e6 && this._$Em !== e6) {
      const t7 = i7.getPropertyOptions(e6), h4 = "function" == typeof t7.converter ? { fromAttribute: t7.converter } : void 0 !== t7.converter?.fromAttribute ? t7.converter : u;
      this._$Em = e6;
      const r6 = h4.fromAttribute(s5, t7.type);
      this[e6] = r6 ?? this._$Ej?.get(e6) ?? r6, this._$Em = null;
    }
  }
  requestUpdate(t6, s5, i7, e6 = false, h4) {
    if (void 0 !== t6) {
      const r6 = this.constructor;
      if (false === e6 && (h4 = this[t6]), i7 ?? (i7 = r6.getPropertyOptions(t6)), !((i7.hasChanged ?? f)(h4, s5) || i7.useDefault && i7.reflect && h4 === this._$Ej?.get(t6) && !this.hasAttribute(r6._$Eu(t6, i7)))) return;
      this.C(t6, s5, i7);
    }
    false === this.isUpdatePending && (this._$ES = this._$EP());
  }
  C(t6, s5, { useDefault: i7, reflect: e6, wrapped: h4 }, r6) {
    i7 && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(t6) && (this._$Ej.set(t6, r6 ?? s5 ?? this[t6]), true !== h4 || void 0 !== r6) || (this._$AL.has(t6) || (this.hasUpdated || i7 || (s5 = void 0), this._$AL.set(t6, s5)), true === e6 && this._$Em !== t6 && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(t6));
  }
  async _$EP() {
    this.isUpdatePending = true;
    try {
      await this._$ES;
    } catch (t7) {
      Promise.reject(t7);
    }
    const t6 = this.scheduleUpdate();
    return null != t6 && await t6, !this.isUpdatePending;
  }
  scheduleUpdate() {
    return this.performUpdate();
  }
  performUpdate() {
    if (!this.isUpdatePending) return;
    if (!this.hasUpdated) {
      if (this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this._$Ep) {
        for (const [t8, s6] of this._$Ep) this[t8] = s6;
        this._$Ep = void 0;
      }
      const t7 = this.constructor.elementProperties;
      if (t7.size > 0) for (const [s6, i7] of t7) {
        const { wrapped: t8 } = i7, e6 = this[s6];
        true !== t8 || this._$AL.has(s6) || void 0 === e6 || this.C(s6, void 0, i7, e6);
      }
    }
    let t6 = false;
    const s5 = this._$AL;
    try {
      t6 = this.shouldUpdate(s5), t6 ? (this.willUpdate(s5), this._$EO?.forEach((t7) => t7.hostUpdate?.()), this.update(s5)) : this._$EM();
    } catch (s6) {
      throw t6 = false, this._$EM(), s6;
    }
    t6 && this._$AE(s5);
  }
  willUpdate(t6) {
  }
  _$AE(t6) {
    this._$EO?.forEach((t7) => t7.hostUpdated?.()), this.hasUpdated || (this.hasUpdated = true, this.firstUpdated(t6)), this.updated(t6);
  }
  _$EM() {
    this._$AL = /* @__PURE__ */ new Map(), this.isUpdatePending = false;
  }
  get updateComplete() {
    return this.getUpdateComplete();
  }
  getUpdateComplete() {
    return this._$ES;
  }
  shouldUpdate(t6) {
    return true;
  }
  update(t6) {
    this._$Eq && (this._$Eq = this._$Eq.forEach((t7) => this._$ET(t7, this[t7]))), this._$EM();
  }
  updated(t6) {
  }
  firstUpdated(t6) {
  }
};
y.elementStyles = [], y.shadowRootOptions = { mode: "open" }, y[d("elementProperties")] = /* @__PURE__ */ new Map(), y[d("finalized")] = /* @__PURE__ */ new Map(), p?.({ ReactiveElement: y }), (a.reactiveElementVersions ?? (a.reactiveElementVersions = [])).push("2.1.2");

// node_modules/lit-html/lit-html.js
var t2 = globalThis;
var i3 = (t6) => t6;
var s2 = t2.trustedTypes;
var e3 = s2 ? s2.createPolicy("lit-html", { createHTML: (t6) => t6 }) : void 0;
var h2 = "$lit$";
var o3 = `lit$${Math.random().toFixed(9).slice(2)}$`;
var n3 = "?" + o3;
var r3 = `<${n3}>`;
var l2 = document;
var c3 = () => l2.createComment("");
var a2 = (t6) => null === t6 || "object" != typeof t6 && "function" != typeof t6;
var u2 = Array.isArray;
var d2 = (t6) => u2(t6) || "function" == typeof t6?.[Symbol.iterator];
var f2 = "[ 	\n\f\r]";
var v = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g;
var _ = /-->/g;
var m = />/g;
var p2 = RegExp(`>|${f2}(?:([^\\s"'>=/]+)(${f2}*=${f2}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g");
var g = /'/g;
var $ = /"/g;
var y2 = /^(?:script|style|textarea|title)$/i;
var x = (t6) => (i7, ...s5) => ({ _$litType$: t6, strings: i7, values: s5 });
var b2 = x(1);
var w = x(2);
var T = x(3);
var E = /* @__PURE__ */ Symbol.for("lit-noChange");
var A = /* @__PURE__ */ Symbol.for("lit-nothing");
var C = /* @__PURE__ */ new WeakMap();
var P = l2.createTreeWalker(l2, 129);
function V(t6, i7) {
  if (!u2(t6) || !t6.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return void 0 !== e3 ? e3.createHTML(i7) : i7;
}
var N = (t6, i7) => {
  const s5 = t6.length - 1, e6 = [];
  let n5, l3 = 2 === i7 ? "<svg>" : 3 === i7 ? "<math>" : "", c5 = v;
  for (let i8 = 0; i8 < s5; i8++) {
    const s6 = t6[i8];
    let a3, u5, d3 = -1, f3 = 0;
    for (; f3 < s6.length && (c5.lastIndex = f3, u5 = c5.exec(s6), null !== u5); ) f3 = c5.lastIndex, c5 === v ? "!--" === u5[1] ? c5 = _ : void 0 !== u5[1] ? c5 = m : void 0 !== u5[2] ? (y2.test(u5[2]) && (n5 = RegExp("</" + u5[2], "g")), c5 = p2) : void 0 !== u5[3] && (c5 = p2) : c5 === p2 ? ">" === u5[0] ? (c5 = n5 ?? v, d3 = -1) : void 0 === u5[1] ? d3 = -2 : (d3 = c5.lastIndex - u5[2].length, a3 = u5[1], c5 = void 0 === u5[3] ? p2 : '"' === u5[3] ? $ : g) : c5 === $ || c5 === g ? c5 = p2 : c5 === _ || c5 === m ? c5 = v : (c5 = p2, n5 = void 0);
    const x2 = c5 === p2 && t6[i8 + 1].startsWith("/>") ? " " : "";
    l3 += c5 === v ? s6 + r3 : d3 >= 0 ? (e6.push(a3), s6.slice(0, d3) + h2 + s6.slice(d3) + o3 + x2) : s6 + o3 + (-2 === d3 ? i8 : x2);
  }
  return [V(t6, l3 + (t6[s5] || "<?>") + (2 === i7 ? "</svg>" : 3 === i7 ? "</math>" : "")), e6];
};
var S2 = class _S {
  constructor({ strings: t6, _$litType$: i7 }, e6) {
    let r6;
    this.parts = [];
    let l3 = 0, a3 = 0;
    const u5 = t6.length - 1, d3 = this.parts, [f3, v3] = N(t6, i7);
    if (this.el = _S.createElement(f3, e6), P.currentNode = this.el.content, 2 === i7 || 3 === i7) {
      const t7 = this.el.content.firstChild;
      t7.replaceWith(...t7.childNodes);
    }
    for (; null !== (r6 = P.nextNode()) && d3.length < u5; ) {
      if (1 === r6.nodeType) {
        if (r6.hasAttributes()) for (const t7 of r6.getAttributeNames()) if (t7.endsWith(h2)) {
          const i8 = v3[a3++], s5 = r6.getAttribute(t7).split(o3), e7 = /([.?@])?(.*)/.exec(i8);
          d3.push({ type: 1, index: l3, name: e7[2], strings: s5, ctor: "." === e7[1] ? I : "?" === e7[1] ? L : "@" === e7[1] ? z : H }), r6.removeAttribute(t7);
        } else t7.startsWith(o3) && (d3.push({ type: 6, index: l3 }), r6.removeAttribute(t7));
        if (y2.test(r6.tagName)) {
          const t7 = r6.textContent.split(o3), i8 = t7.length - 1;
          if (i8 > 0) {
            r6.textContent = s2 ? s2.emptyScript : "";
            for (let s5 = 0; s5 < i8; s5++) r6.append(t7[s5], c3()), P.nextNode(), d3.push({ type: 2, index: ++l3 });
            r6.append(t7[i8], c3());
          }
        }
      } else if (8 === r6.nodeType) if (r6.data === n3) d3.push({ type: 2, index: l3 });
      else {
        let t7 = -1;
        for (; -1 !== (t7 = r6.data.indexOf(o3, t7 + 1)); ) d3.push({ type: 7, index: l3 }), t7 += o3.length - 1;
      }
      l3++;
    }
  }
  static createElement(t6, i7) {
    const s5 = l2.createElement("template");
    return s5.innerHTML = t6, s5;
  }
};
function M(t6, i7, s5 = t6, e6) {
  if (i7 === E) return i7;
  let h4 = void 0 !== e6 ? s5._$Co?.[e6] : s5._$Cl;
  const o6 = a2(i7) ? void 0 : i7._$litDirective$;
  return h4?.constructor !== o6 && (h4?._$AO?.(false), void 0 === o6 ? h4 = void 0 : (h4 = new o6(t6), h4._$AT(t6, s5, e6)), void 0 !== e6 ? (s5._$Co ?? (s5._$Co = []))[e6] = h4 : s5._$Cl = h4), void 0 !== h4 && (i7 = M(t6, h4._$AS(t6, i7.values), h4, e6)), i7;
}
var R = class {
  constructor(t6, i7) {
    this._$AV = [], this._$AN = void 0, this._$AD = t6, this._$AM = i7;
  }
  get parentNode() {
    return this._$AM.parentNode;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  u(t6) {
    const { el: { content: i7 }, parts: s5 } = this._$AD, e6 = (t6?.creationScope ?? l2).importNode(i7, true);
    P.currentNode = e6;
    let h4 = P.nextNode(), o6 = 0, n5 = 0, r6 = s5[0];
    for (; void 0 !== r6; ) {
      if (o6 === r6.index) {
        let i8;
        2 === r6.type ? i8 = new k(h4, h4.nextSibling, this, t6) : 1 === r6.type ? i8 = new r6.ctor(h4, r6.name, r6.strings, this, t6) : 6 === r6.type && (i8 = new Z(h4, this, t6)), this._$AV.push(i8), r6 = s5[++n5];
      }
      o6 !== r6?.index && (h4 = P.nextNode(), o6++);
    }
    return P.currentNode = l2, e6;
  }
  p(t6) {
    let i7 = 0;
    for (const s5 of this._$AV) void 0 !== s5 && (void 0 !== s5.strings ? (s5._$AI(t6, s5, i7), i7 += s5.strings.length - 2) : s5._$AI(t6[i7])), i7++;
  }
};
var k = class _k {
  get _$AU() {
    return this._$AM?._$AU ?? this._$Cv;
  }
  constructor(t6, i7, s5, e6) {
    this.type = 2, this._$AH = A, this._$AN = void 0, this._$AA = t6, this._$AB = i7, this._$AM = s5, this.options = e6, this._$Cv = e6?.isConnected ?? true;
  }
  get parentNode() {
    let t6 = this._$AA.parentNode;
    const i7 = this._$AM;
    return void 0 !== i7 && 11 === t6?.nodeType && (t6 = i7.parentNode), t6;
  }
  get startNode() {
    return this._$AA;
  }
  get endNode() {
    return this._$AB;
  }
  _$AI(t6, i7 = this) {
    t6 = M(this, t6, i7), a2(t6) ? t6 === A || null == t6 || "" === t6 ? (this._$AH !== A && this._$AR(), this._$AH = A) : t6 !== this._$AH && t6 !== E && this._(t6) : void 0 !== t6._$litType$ ? this.$(t6) : void 0 !== t6.nodeType ? this.T(t6) : d2(t6) ? this.k(t6) : this._(t6);
  }
  O(t6) {
    return this._$AA.parentNode.insertBefore(t6, this._$AB);
  }
  T(t6) {
    this._$AH !== t6 && (this._$AR(), this._$AH = this.O(t6));
  }
  _(t6) {
    this._$AH !== A && a2(this._$AH) ? this._$AA.nextSibling.data = t6 : this.T(l2.createTextNode(t6)), this._$AH = t6;
  }
  $(t6) {
    const { values: i7, _$litType$: s5 } = t6, e6 = "number" == typeof s5 ? this._$AC(t6) : (void 0 === s5.el && (s5.el = S2.createElement(V(s5.h, s5.h[0]), this.options)), s5);
    if (this._$AH?._$AD === e6) this._$AH.p(i7);
    else {
      const t7 = new R(e6, this), s6 = t7.u(this.options);
      t7.p(i7), this.T(s6), this._$AH = t7;
    }
  }
  _$AC(t6) {
    let i7 = C.get(t6.strings);
    return void 0 === i7 && C.set(t6.strings, i7 = new S2(t6)), i7;
  }
  k(t6) {
    u2(this._$AH) || (this._$AH = [], this._$AR());
    const i7 = this._$AH;
    let s5, e6 = 0;
    for (const h4 of t6) e6 === i7.length ? i7.push(s5 = new _k(this.O(c3()), this.O(c3()), this, this.options)) : s5 = i7[e6], s5._$AI(h4), e6++;
    e6 < i7.length && (this._$AR(s5 && s5._$AB.nextSibling, e6), i7.length = e6);
  }
  _$AR(t6 = this._$AA.nextSibling, s5) {
    for (this._$AP?.(false, true, s5); t6 !== this._$AB; ) {
      const s6 = i3(t6).nextSibling;
      i3(t6).remove(), t6 = s6;
    }
  }
  setConnected(t6) {
    void 0 === this._$AM && (this._$Cv = t6, this._$AP?.(t6));
  }
};
var H = class {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(t6, i7, s5, e6, h4) {
    this.type = 1, this._$AH = A, this._$AN = void 0, this.element = t6, this.name = i7, this._$AM = e6, this.options = h4, s5.length > 2 || "" !== s5[0] || "" !== s5[1] ? (this._$AH = Array(s5.length - 1).fill(new String()), this.strings = s5) : this._$AH = A;
  }
  _$AI(t6, i7 = this, s5, e6) {
    const h4 = this.strings;
    let o6 = false;
    if (void 0 === h4) t6 = M(this, t6, i7, 0), o6 = !a2(t6) || t6 !== this._$AH && t6 !== E, o6 && (this._$AH = t6);
    else {
      const e7 = t6;
      let n5, r6;
      for (t6 = h4[0], n5 = 0; n5 < h4.length - 1; n5++) r6 = M(this, e7[s5 + n5], i7, n5), r6 === E && (r6 = this._$AH[n5]), o6 || (o6 = !a2(r6) || r6 !== this._$AH[n5]), r6 === A ? t6 = A : t6 !== A && (t6 += (r6 ?? "") + h4[n5 + 1]), this._$AH[n5] = r6;
    }
    o6 && !e6 && this.j(t6);
  }
  j(t6) {
    t6 === A ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, t6 ?? "");
  }
};
var I = class extends H {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(t6) {
    this.element[this.name] = t6 === A ? void 0 : t6;
  }
};
var L = class extends H {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(t6) {
    this.element.toggleAttribute(this.name, !!t6 && t6 !== A);
  }
};
var z = class extends H {
  constructor(t6, i7, s5, e6, h4) {
    super(t6, i7, s5, e6, h4), this.type = 5;
  }
  _$AI(t6, i7 = this) {
    if ((t6 = M(this, t6, i7, 0) ?? A) === E) return;
    const s5 = this._$AH, e6 = t6 === A && s5 !== A || t6.capture !== s5.capture || t6.once !== s5.once || t6.passive !== s5.passive, h4 = t6 !== A && (s5 === A || e6);
    e6 && this.element.removeEventListener(this.name, this, s5), h4 && this.element.addEventListener(this.name, this, t6), this._$AH = t6;
  }
  handleEvent(t6) {
    "function" == typeof this._$AH ? this._$AH.call(this.options?.host ?? this.element, t6) : this._$AH.handleEvent(t6);
  }
};
var Z = class {
  constructor(t6, i7, s5) {
    this.element = t6, this.type = 6, this._$AN = void 0, this._$AM = i7, this.options = s5;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(t6) {
    M(this, t6);
  }
};
var j = { M: h2, P: o3, A: n3, C: 1, L: N, R, D: d2, V: M, I: k, H, N: L, U: z, B: I, F: Z };
var B = t2.litHtmlPolyfillSupport;
B?.(S2, k), (t2.litHtmlVersions ?? (t2.litHtmlVersions = [])).push("3.3.3");
var D = (t6, i7, s5) => {
  const e6 = s5?.renderBefore ?? i7;
  let h4 = e6._$litPart$;
  if (void 0 === h4) {
    const t7 = s5?.renderBefore ?? null;
    e6._$litPart$ = h4 = new k(i7.insertBefore(c3(), t7), t7, void 0, s5 ?? {});
  }
  return h4._$AI(t6), h4;
};

// node_modules/lit-element/lit-element.js
var s3 = globalThis;
var i4 = class extends y {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    var _a;
    const t6 = super.createRenderRoot();
    return (_a = this.renderOptions).renderBefore ?? (_a.renderBefore = t6.firstChild), t6;
  }
  update(t6) {
    const r6 = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(t6), this._$Do = D(r6, this.renderRoot, this.renderOptions);
  }
  connectedCallback() {
    super.connectedCallback(), this._$Do?.setConnected(true);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this._$Do?.setConnected(false);
  }
  render() {
    return E;
  }
};
i4._$litElement$ = true, i4["finalized"] = true, s3.litElementHydrateSupport?.({ LitElement: i4 });
var o4 = s3.litElementPolyfillSupport;
o4?.({ LitElement: i4 });
(s3.litElementVersions ?? (s3.litElementVersions = [])).push("4.2.2");

// node_modules/@lit/reactive-element/decorators/custom-element.js
var t3 = (t6) => (e6, o6) => {
  void 0 !== o6 ? o6.addInitializer(() => {
    customElements.define(t6, e6);
  }) : customElements.define(t6, e6);
};

// node_modules/@lit/reactive-element/decorators/property.js
var o5 = { attribute: true, type: String, converter: u, reflect: false, hasChanged: f };
var r4 = (t6 = o5, e6, r6) => {
  const { kind: n5, metadata: i7 } = r6;
  let s5 = globalThis.litPropertyMetadata.get(i7);
  if (void 0 === s5 && globalThis.litPropertyMetadata.set(i7, s5 = /* @__PURE__ */ new Map()), "setter" === n5 && ((t6 = Object.create(t6)).wrapped = true), s5.set(r6.name, t6), "accessor" === n5) {
    const { name: o6 } = r6;
    return { set(r7) {
      const n6 = e6.get.call(this);
      e6.set.call(this, r7), this.requestUpdate(o6, n6, t6, true, r7);
    }, init(e7) {
      return void 0 !== e7 && this.C(o6, void 0, t6, e7), e7;
    } };
  }
  if ("setter" === n5) {
    const { name: o6 } = r6;
    return function(r7) {
      const n6 = this[o6];
      e6.call(this, r7), this.requestUpdate(o6, n6, t6, true, r7);
    };
  }
  throw Error("Unsupported decorator location: " + n5);
};
function n4(t6) {
  return (e6, o6) => "object" == typeof o6 ? r4(t6, e6, o6) : ((t7, e7, o7) => {
    const r6 = e7.hasOwnProperty(o7);
    return e7.constructor.createProperty(o7, t7), r6 ? Object.getOwnPropertyDescriptor(e7, o7) : void 0;
  })(t6, e6, o6);
}

// node_modules/@lit/reactive-element/decorators/state.js
function r5(r6) {
  return n4({ ...r6, state: true, attribute: false });
}

// node_modules/lit-html/directive.js
var t4 = { ATTRIBUTE: 1, CHILD: 2, PROPERTY: 3, BOOLEAN_ATTRIBUTE: 4, EVENT: 5, ELEMENT: 6 };
var e5 = (t6) => (...e6) => ({ _$litDirective$: t6, values: e6 });
var i5 = class {
  constructor(t6) {
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AT(t6, e6, i7) {
    this._$Ct = t6, this._$AM = e6, this._$Ci = i7;
  }
  _$AS(t6, e6) {
    return this.update(t6, e6);
  }
  update(t6, e6) {
    return this.render(...e6);
  }
};

// node_modules/lit-html/directive-helpers.js
var { I: t5 } = j;
var i6 = (o6) => o6;
var s4 = () => document.createComment("");
var v2 = (o6, n5, e6) => {
  const l3 = o6._$AA.parentNode, d3 = void 0 === n5 ? o6._$AB : n5._$AA;
  if (void 0 === e6) {
    const i7 = l3.insertBefore(s4(), d3), n6 = l3.insertBefore(s4(), d3);
    e6 = new t5(i7, n6, o6, o6.options);
  } else {
    const t6 = e6._$AB.nextSibling, n6 = e6._$AM, c5 = n6 !== o6;
    if (c5) {
      let t7;
      e6._$AQ?.(o6), e6._$AM = o6, void 0 !== e6._$AP && (t7 = o6._$AU) !== n6._$AU && e6._$AP(t7);
    }
    if (t6 !== d3 || c5) {
      let o7 = e6._$AA;
      for (; o7 !== t6; ) {
        const t7 = i6(o7).nextSibling;
        i6(l3).insertBefore(o7, d3), o7 = t7;
      }
    }
  }
  return e6;
};
var u3 = (o6, t6, i7 = o6) => (o6._$AI(t6, i7), o6);
var m2 = {};
var p3 = (o6, t6 = m2) => o6._$AH = t6;
var M2 = (o6) => o6._$AH;
var h3 = (o6) => {
  o6._$AR(), o6._$AA.remove();
};

// node_modules/lit-html/directives/repeat.js
var u4 = (e6, s5, t6) => {
  const r6 = /* @__PURE__ */ new Map();
  for (let l3 = s5; l3 <= t6; l3++) r6.set(e6[l3], l3);
  return r6;
};
var c4 = e5(class extends i5 {
  constructor(e6) {
    if (super(e6), e6.type !== t4.CHILD) throw Error("repeat() can only be used in text expressions");
  }
  dt(e6, s5, t6) {
    let r6;
    void 0 === t6 ? t6 = s5 : void 0 !== s5 && (r6 = s5);
    const l3 = [], o6 = [];
    let i7 = 0;
    for (const s6 of e6) l3[i7] = r6 ? r6(s6, i7) : i7, o6[i7] = t6(s6, i7), i7++;
    return { values: o6, keys: l3 };
  }
  render(e6, s5, t6) {
    return this.dt(e6, s5, t6).values;
  }
  update(s5, [t6, r6, c5]) {
    const d3 = M2(s5), { values: p4, keys: a3 } = this.dt(t6, r6, c5);
    if (!Array.isArray(d3)) return this.ut = a3, p4;
    const h4 = this.ut ?? (this.ut = []), v3 = [];
    let m3, y3, x2 = 0, j2 = d3.length - 1, k2 = 0, w2 = p4.length - 1;
    for (; x2 <= j2 && k2 <= w2; ) if (null === d3[x2]) x2++;
    else if (null === d3[j2]) j2--;
    else if (h4[x2] === a3[k2]) v3[k2] = u3(d3[x2], p4[k2]), x2++, k2++;
    else if (h4[j2] === a3[w2]) v3[w2] = u3(d3[j2], p4[w2]), j2--, w2--;
    else if (h4[x2] === a3[w2]) v3[w2] = u3(d3[x2], p4[w2]), v2(s5, v3[w2 + 1], d3[x2]), x2++, w2--;
    else if (h4[j2] === a3[k2]) v3[k2] = u3(d3[j2], p4[k2]), v2(s5, d3[x2], d3[j2]), j2--, k2++;
    else if (void 0 === m3 && (m3 = u4(a3, k2, w2), y3 = u4(h4, x2, j2)), m3.has(h4[x2])) if (m3.has(h4[j2])) {
      const e6 = y3.get(a3[k2]), t7 = void 0 !== e6 ? d3[e6] : null;
      if (null === t7) {
        const e7 = v2(s5, d3[x2]);
        u3(e7, p4[k2]), v3[k2] = e7;
      } else v3[k2] = u3(t7, p4[k2]), v2(s5, d3[x2], t7), d3[e6] = null;
      k2++;
    } else h3(d3[j2]), j2--;
    else h3(d3[x2]), x2++;
    for (; k2 <= w2; ) {
      const e6 = v2(s5, v3[w2 + 1]);
      u3(e6, p4[k2]), v3[k2++] = e6;
    }
    for (; x2 <= j2; ) {
      const e6 = d3[x2++];
      null !== e6 && h3(e6);
    }
    return this.ut = a3, p3(s5, v3), E;
  }
});

// src/const.ts
var CARD_VERSION = "2.0.0";
var DEFAULT_ITEMS = 5;
var SEEN_RATIO = 0.6;
var SEEN_AFTER_MS = 1500;
var SAVE_DELAY_MS = 1e3;
var SEEN_KEPT = 300;
var STORE_PREFIX = "feeds-card.";
var FEED_COLORS = [
  "var(--orange-color, #ff9800)",
  "var(--light-blue-color, #03a9f4)",
  "var(--green-color, #4caf50)",
  "var(--purple-color, #926bc7)",
  "var(--red-color, #f44336)",
  "var(--teal-color, #009688)",
  "var(--amber-color, #ffc107)",
  "var(--indigo-color, #3f51b5)"
];

// src/editor-parts.ts
function helperOf(text2, name, title = "") {
  const key = `editor.${name}_helper`;
  const helper = text2(key);
  return helper === key ? void 0 : helper.replace("{title}", () => title);
}
function dropdown(name, values, text2) {
  return {
    name,
    required: true,
    selector: { select: { mode: "dropdown", options: values.map((value) => ({ value, label: text2(`editor.${name}_${value}`) })) } }
  };
}
function listRowsField(held) {
  return held ? [] : [{ name: "list_rows", selector: { number: { min: 1, max: 20, step: 1, mode: "box" } } }];
}
var editorHelperStyle = /* @__PURE__ */ (() => i`
    .editor-helper {
        margin: 8px 0 24px;
        padding: 0 16px;
        font-size: 12px;
        line-height: 1.4;
        color: var(--secondary-text-color);
    }
`)();

// src/feeds.ts
function feedConfigs(entities) {
  const list = typeof entities === "string" ? [entities] : Array.isArray(entities) ? entities : [];
  return list.map((entry) => typeof entry === "string" ? { entity: entry } : entry).filter((entry) => typeof entry?.entity === "string" && entry.entity !== "");
}
function feedName(hass, { entity, name }) {
  const state = hass?.states[entity];
  return name || state && hass?.formatEntityName?.(state, [{ type: "device" }, { type: "entity" }]) || state?.attributes.friendly_name || entity;
}
function feedSensors(hass, attribute = "entries") {
  return Object.values(hass.states).filter(
    (state) => !!state && state.entity_id.startsWith("sensor.") && Array.isArray(state.attributes[attribute])
  ).map((state) => state.entity_id).sort();
}
var text = (value) => typeof value === "string" && value.trim() ? value.trim() : void 0;
function parseTime(value) {
  if (typeof value === "number" && Number.isFinite(value) && value > 0) {
    return value < 1e12 ? value * 1e3 : value;
  }
  const string = text(value);
  if (!string) {
    return void 0;
  }
  if (/^\d+(\.\d+)?$/.test(string)) {
    return parseTime(Number(string));
  }
  if (!/(^|\D)\d{4}(\D|$)/.test(string)) {
    return void 0;
  }
  const time = Date.parse(string);
  return Number.isNaN(time) ? void 0 : time;
}
function webLink(link) {
  try {
    const protocol = link ? new URL(link).protocol : "";
    return protocol === "http:" || protocol === "https:" ? link : void 0;
  } catch {
    return void 0;
  }
}
function readItems(state, attribute = "entries") {
  const entries = state?.attributes[attribute];
  if (!Array.isArray(entries)) {
    return void 0;
  }
  const items = [];
  const keys = /* @__PURE__ */ new Set();
  for (const entry of entries) {
    if (entry === null || typeof entry !== "object") {
      continue;
    }
    const fields = entry;
    const raw = text(fields.link);
    const title = text(fields.title) ?? raw;
    const key = text(fields.id) ?? raw ?? title;
    if (!title || !key || keys.has(key)) {
      continue;
    }
    keys.add(key);
    items.push({ key, title, link: webLink(raw), time: parseTime(fields.published) ?? parseTime(fields.updated) });
  }
  if (items.every((item) => item.time !== void 0)) {
    items.sort((a3, b3) => b3.time - a3.time);
  }
  return items;
}
function keptSeen(stored, seen, current) {
  const inFeed = new Set(current.map((item) => item.key));
  const gone = stored.filter((key) => !inFeed.has(key));
  return [...current.filter((item) => seen.has(item.key)).map((item) => item.key), ...gone].slice(0, SEEN_KEPT);
}
var THEME_COLORS = /* @__PURE__ */ new Set([
  "primary",
  "accent",
  "disabled",
  "red",
  "pink",
  "purple",
  "deep-purple",
  "indigo",
  "blue",
  "light-blue",
  "cyan",
  "teal",
  "green",
  "light-green",
  "lime",
  "yellow",
  "amber",
  "orange",
  "deep-orange",
  "brown",
  "light-grey",
  "grey",
  "dark-grey",
  "blue-grey",
  "black",
  "white"
]);
function cssColor(color) {
  if (!color) {
    return void 0;
  }
  return THEME_COLORS.has(color) ? `var(--${color}-color)` : color;
}

// src/list-size.ts
var ROW_PX = 56;
var ROW_GAP_PX = 8;
var DEFAULT_LIST_ROWS = 4;
var REMOVED_OPTIONS = ["height_mode", "max_height", "row_step", "scroll_indicator"];
function removedOptions(config) {
  return REMOVED_OPTIONS.filter((name) => name in config);
}
function rowsHeight(rows) {
  return rows * (ROW_PX + ROW_GAP_PX) - ROW_GAP_PX;
}
function rowsOf(height) {
  return Math.max(1, Math.ceil((height + ROW_GAP_PX) / (ROW_PX + ROW_GAP_PX)));
}
function validRows(config, minRows2) {
  const rows = config.rows;
  return rows === void 0 || rows === null || Number.isInteger(rows) && rows >= minRows2;
}
function validHeight(config, minRows2) {
  const height = config.height;
  return height === void 0 || height === null || typeof height === "number" && height >= rowsHeight(minRows2);
}
function validListRows(config) {
  const rows = config.list_rows;
  return rows === void 0 || rows === null || Number.isInteger(rows) && rows >= 1;
}
function layoutRows(config) {
  return config.grid_options ? config.grid_options.rows : config.layout_options?.grid_rows;
}
function wholeRows(height) {
  return rowsHeight(rowsOf(height));
}
function listHeight(config) {
  return (config.list_rows ?? DEFAULT_LIST_ROWS) * (ROW_PX + ROW_GAP_PX);
}
function ownHeight(config) {
  if (typeof config.rows === "number") {
    return rowsHeight(config.rows);
  }
  return typeof config.height === "number" ? config.height : void 0;
}
function gridRows(config) {
  const height = ownHeight(config);
  return height === void 0 ? void 0 : rowsOf(height);
}
function heightStyle(config, layout) {
  if (layout === "grid" && typeof layoutRows(config) === "number") {
    return "height: 100%";
  }
  const height = ownHeight(config);
  return height === void 0 ? "" : `height: ${height}px`;
}
function cardSize(config, rest = 2) {
  const set = layoutRows(config);
  const held = typeof set === "number" ? rowsHeight(set) : ownHeight(config);
  return Math.ceil((held ?? wholeRows(listHeight(config) + rest * (ROW_PX + ROW_GAP_PX))) / 50);
}
function filledHeights(rest, list, most) {
  const content = rest + Math.min(list, most);
  const card = wholeRows(content - 0.01);
  return list > most ? { card, list: most + card - content } : { card };
}

// src/localize/languages/en.json
var en_default = {
  common: {
    name: "Feeds card",
    description: "RSS and Atom feeds grouped into lists of their own",
    invalid_configuration: "Invalid configuration. Give at least one feed sensor in entities.",
    invalid_type: "Invalid configuration. {option} has a value of the wrong kind.",
    duplicate_entity: "The feed sensor {entity} is in entities twice. Remove one of them.",
    invalid_mark: "Invalid marking. mark must be auto or manual.",
    invalid_items: "Invalid number of items. items must be a positive whole number.",
    invalid_titles: "Invalid titles. It must be full or clamp.",
    invalid_group_look: "Invalid group_look. It must be panel or plain.",
    invalid_scroll: "Invalid scroll. It must be section or list.",
    removed_options: "These options are no longer in use, {options}. Remove them. The README's section on upgrading tells more.",
    invalid_rows: "Invalid rows. It must be a whole number of at least {min}.",
    invalid_height: "Invalid height. It must be a number of pixels, at least {min}.",
    invalid_list_rows: "Invalid list_rows. It must be a whole number of at least 1.",
    title: "Feeds",
    unseen_section: "New",
    unseen: "{n} new",
    unseen_one: "1 new",
    no_feeds: "Add the feeds in the card's settings",
    nothing_new: "Nothing new",
    nothing_new_latest: "Nothing new. Latest {date}",
    count_unseen: "{n} \xB7 {unseen} new",
    unavailable: "Unavailable",
    not_found: "Not found",
    sensor_missing: "Sensor not found",
    wrong_sensor: "The selected sensor is not a feed sensor",
    feed_unavailable: "The feed is not available right now",
    all_unseen: "All in the new list",
    no_items: "No items",
    more: "+ {n} more",
    less: "Show less",
    open_link: "Open",
    mark_read: "Mark read",
    mark_all: "Mark all read"
  },
  editor: {
    title: "Title",
    title_helper: "Left empty, the title shown is {title}. If a space is set as its content, the title is hidden. In place of a hidden title, what is new in the feeds is shown.",
    icon: "Icon",
    entities: "Feeds",
    entities_helper: "Sensors with a feed's entries in an attribute. For example the sensors of the Feedparser integration.",
    entity: "Sensor",
    name: "Name",
    name_helper: "Replaces the sensor's own name",
    color: "Colour",
    mark: "Marking items seen",
    mark_helper: "Opening an item's link marks it seen either way",
    mark_auto: "Automatically, once on screen",
    mark_manual: "By hand, with a button",
    items: "Items per feed",
    items_helper: "The rest open from a line under them",
    titles: "Titles of the items",
    titles_helper: "A tap on a cut title opens it",
    titles_full: "Shown whole",
    titles_clamp: "Cut to two lines",
    attribute: "Attribute",
    attribute_helper: "The sensor attribute that holds the entries",
    group_look: "Look of the feeds",
    group_look_panel: "Panels",
    group_look_plain: "Headings only",
    scroll: "What scrolls",
    scroll_helper: "When the card has less room than its content",
    scroll_section: "The open feed, under the headings",
    scroll_list: "The whole list",
    list_rows: "Greatest height of what scrolls, in rows",
    list_rows_helper: "Rows mean the rows of a sections view. A list longer than this scrolls."
  }
};

// src/localize/languages/fi.json
var fi_default = {
  common: {
    name: "Sy\xF6tekortti",
    description: "RSS- ja Atom-sy\xF6tteet ryhmiteltyn\xE4 omina listoinaan",
    invalid_configuration: "Virheelliset asetukset. Anna v\xE4hint\xE4\xE4n yksi sy\xF6tteen anturi kohdassa entities.",
    invalid_type: "Virheelliset asetukset. Asetuksen {option} arvo on v\xE4\xE4r\xE4\xE4 tyyppi\xE4.",
    duplicate_entity: "Sy\xF6tteen anturi {entity} on kohdassa entities kahdesti. Poista niist\xE4 toinen.",
    invalid_mark: "Virheellinen merkint\xE4tapa. Merkint\xE4tavan (mark) on oltava auto tai manual.",
    invalid_items: "Virheellinen m\xE4\xE4r\xE4. M\xE4\xE4r\xE4n (items) on oltava positiivinen kokonaisluku.",
    invalid_titles: "Virheellinen titles. Sen on oltava full tai clamp.",
    invalid_group_look: "Virheellinen group_look. Sen on oltava panel tai plain.",
    invalid_scroll: "Virheellinen scroll. Sen on oltava section tai list.",
    removed_options: "N\xE4m\xE4 asetukset eiv\xE4t ole en\xE4\xE4 k\xE4yt\xF6ss\xE4, {options}. Poista ne. Lis\xE4tietoja README:n p\xE4ivitysosiosta.",
    invalid_rows: "Virheellinen rows. Sen on oltava kokonaisluku, v\xE4hint\xE4\xE4n {min}.",
    invalid_height: "Virheellinen height. Sen on oltava luku pikselein\xE4, v\xE4hint\xE4\xE4n {min}.",
    invalid_list_rows: "Virheellinen list_rows. Sen on oltava kokonaisluku, v\xE4hint\xE4\xE4n 1.",
    title: "Sy\xF6tteet",
    unseen_section: "Uudet",
    unseen: "{n} uutta",
    unseen_one: "1 uusi",
    no_feeds: "Lis\xE4\xE4 sy\xF6tteet kortin asetuksista",
    nothing_new: "Ei uutta",
    nothing_new_latest: "Ei uutta. Viimeisin {date}",
    count_unseen: "{n} \xB7 {unseen} uutta",
    unavailable: "Ei saatavilla",
    not_found: "Ei l\xF6ydy",
    sensor_missing: "Anturia ei l\xF6ydy",
    wrong_sensor: "Valittu anturi ei ole sy\xF6tteen anturi",
    feed_unavailable: "Sy\xF6te ei ole juuri nyt saatavilla",
    all_unseen: "Kaikki uusien listalla",
    no_items: "Ei merkint\xF6j\xE4",
    more: "+ {n} muuta",
    less: "N\xE4yt\xE4 v\xE4hemm\xE4n",
    open_link: "Avaa",
    mark_read: "Merkitse luetuksi",
    mark_all: "Merkitse kaikki luetuiksi"
  },
  editor: {
    title: "Otsikko",
    title_helper: "Tyhj\xE4ksi j\xE4tettyn\xE4 otsikkona n\xE4ytet\xE4\xE4n {title}. Jos sis\xE4ll\xF6ksi asetetaan v\xE4lily\xF6nti, otsikko piilotetaan. Piilotetun otsikon paikalla n\xE4ytet\xE4\xE4n mit\xE4 uutta sy\xF6tteiss\xE4 on.",
    icon: "Kuvake",
    entities: "Sy\xF6tteet",
    entities_helper: "Anturit, joiden attribuutissa on sy\xF6tteen merkinn\xE4t. Esimerkiksi Feedparser-integraation anturit.",
    entity: "Anturi",
    name: "Nimi",
    name_helper: "Korvaa anturin oman nimen",
    color: "V\xE4ri",
    mark: "Uusien merkitseminen n\xE4hdyiksi",
    mark_helper: "Linkin avaaminen merkitsee n\xE4hdyksi kummassakin tavassa",
    mark_auto: "Automaattisesti, kun n\xE4kyy ruudulla",
    mark_manual: "K\xE4sin, napista",
    items: "Merkint\xF6j\xE4 sy\xF6tett\xE4 kohden",
    items_helper: "Loput aukeavat niiden alla olevalta rivilt\xE4",
    titles: "Merkint\xF6jen otsikot",
    titles_helper: "Katkaistun otsikon saa auki napauttamalla",
    titles_full: "N\xE4ytet\xE4\xE4n kokonaan",
    titles_clamp: "Katkaistaan kahteen riviin",
    attribute: "Attribuutti",
    attribute_helper: "Anturin attribuutti, jossa merkinn\xE4t ovat",
    group_look: "Sy\xF6tteiden ulkoasu",
    group_look_panel: "Paneelit",
    group_look_plain: "Vain otsikot",
    scroll: "Mik\xE4 vierii",
    scroll_helper: "Kun kortissa on v\xE4hemm\xE4n tilaa kuin sis\xE4lt\xF6\xE4",
    scroll_section: "Avoin sy\xF6te otsikoiden alla",
    scroll_list: "Koko lista",
    list_rows: "Vieriv\xE4n osan suurin korkeus rivein\xE4",
    list_rows_helper: "Riveill\xE4 tarkoitetaan osiot-n\xE4kym\xE4n rivej\xE4. T\xE4t\xE4 pidempi lista vierii."
  }
};

// src/localize/localize.ts
var FILES = { "./languages/en.json": en_default, "./languages/fi.json": fi_default };
var LANGUAGES = Object.fromEntries(
  Object.entries(FILES).map(([path, table]) => [path.replace(/^.*\/|\.json$/g, "").toLowerCase(), table])
);
var LANGUAGE_CODES = Object.keys(LANGUAGES).sort();
function translate(language, key) {
  for (const code of languageCodes(language)) {
    const text2 = read(LANGUAGES[code], key);
    if (text2 !== void 0) {
      return text2;
    }
  }
  return read(LANGUAGES.en, key) ?? key;
}
function languageCodes(language) {
  const tag = (language ?? "en").trim().toLowerCase().replace(/_/g, "-");
  const base = tag.split("-")[0];
  return tag === base ? [base] : [tag, base];
}
function read(table, key) {
  let value = table;
  for (const part of key.split(".")) {
    if (value === null || typeof value !== "object") {
      return void 0;
    }
    value = value[part];
  }
  return typeof value === "string" ? value : void 0;
}
function browserLanguage() {
  return document.documentElement.lang || navigator.language || "en";
}

// src/types.ts
var GROUP_LOOKS = ["panel", "plain"];
var SCROLL_MODES = ["section", "list"];
var TITLE_MODES = ["full", "clamp"];

// src/editor.ts
var DEFAULTS = {
  mark: "auto",
  items: DEFAULT_ITEMS,
  titles: "clamp",
  attribute: "entries",
  group_look: "panel",
  scroll: "section",
  list_rows: DEFAULT_LIST_ROWS
};
function feedsSchema(sensors, text2) {
  return [
    { name: "title", selector: { text: {} } },
    { name: "icon", selector: { icon: {} } },
    {
      name: "entities",
      required: true,
      selector: {
        object: {
          multiple: true,
          label_field: "entity",
          description_field: "name",
          fields: {
            entity: {
              label: text2("editor.entity"),
              required: true,
              selector: { entity: { include_entities: sensors } }
            },
            name: { label: text2("editor.name"), description: text2("editor.name_helper"), selector: { text: {} } },
            color: { label: text2("editor.color"), selector: { ui_color: {} } }
          }
        }
      }
    }
  ];
}
function optionsSchema(text2, held, single) {
  return [
    dropdown("mark", ["auto", "manual"], text2),
    { name: "items", selector: { number: { min: 1, max: 100, step: 1, mode: "box" } } },
    dropdown("titles", TITLE_MODES, text2),
    { name: "attribute", selector: { text: {} } },
    ...single ? [] : [dropdown("group_look", GROUP_LOOKS, text2), dropdown("scroll", SCROLL_MODES, text2)],
    ...listRowsField(held)
  ];
}
function formData(config) {
  const set = Object.fromEntries(Object.entries(config).filter(([, value]) => value != null));
  return { ...DEFAULTS, ...set, entities: feedConfigs(config.entities) };
}
function compactFeeds(feeds) {
  return feedConfigs(feeds).map((feed) => {
    const entry = { entity: feed.entity };
    if (feed.name) {
      entry.name = feed.name;
    }
    if (feed.color) {
      entry.color = feed.color;
    }
    return entry.name || entry.color ? entry : entry.entity;
  });
}
function configFromForm(value) {
  const config = { ...value };
  config.entities = compactFeeds(config.entities ?? []);
  for (const key of ["title", "icon"]) {
    if (!config[key]) {
      delete config[key];
    }
  }
  for (const [key, defaultValue] of Object.entries(DEFAULTS)) {
    if (config[key] === defaultValue || config[key] === void 0 || config[key] === null || config[key] === "") {
      delete config[key];
    }
  }
  return config;
}
var FeedsCardEditor = class extends i4 {
  constructor() {
    super(...arguments);
    this.config = { type: "custom:feeds-card", entities: [] };
  }
  setConfig(config) {
    this.config = { ...config };
  }
  /**
   * The sensors with feed entries, looked up again only when the entity registry or the attribute changes, not on every
   * state change.
   */
  feedSensors(hass) {
    const attribute = this.config.attribute || "entries";
    let sensors = this.sensors;
    if (!sensors || sensors.entities !== hass.entities || sensors.attribute !== attribute) {
      sensors = { entities: hass.entities, attribute, ids: feedSensors(hass, attribute) };
      this.sensors = sensors;
    }
    return sensors.ids;
  }
  render() {
    if (!this.hass) {
      return A;
    }
    const data = formData(this.config);
    return b2`
            <ha-form
                .hass=${this.hass}
                .data=${data}
                .schema=${feedsSchema(this.feedSensors(this.hass), (key) => this.text(key))}
                .computeLabel=${(entry) => this.text(`editor.${entry.name}`)}
                .computeHelper=${(entry) => this.helper(entry.name)}
                @value-changed=${this.valueChanged}
            ></ha-form>
            <p class="editor-helper">${this.text("editor.entities_helper")}</p>
            <ha-form
                .hass=${this.hass}
                .data=${data}
                .schema=${optionsSchema((key) => this.text(key), heightStyle(this.config, "grid") !== "", feedConfigs(this.config.entities).length === 1)}
                .computeLabel=${(entry) => this.text(`editor.${entry.name}`)}
                .computeHelper=${(entry) => this.helper(entry.name)}
                @value-changed=${this.valueChanged}
            ></ha-form>
        `;
  }
  valueChanged(event) {
    const config = configFromForm({ ...this.config, ...event.detail.value });
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config }, bubbles: true, composed: true }));
  }
  text(key) {
    return translate(this.language(), key);
  }
  /** The title's helper names the default title, which is an only feed's name. */
  helper(name) {
    const feeds = feedConfigs(this.config.entities);
    return helperOf((key) => this.text(key), name, feeds.length === 1 ? feedName(this.hass, feeds[0]) : this.text("common.title"));
  }
  language() {
    return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
  }
};
FeedsCardEditor.styles = editorHelperStyle;
__decorateClass([
  n4({ attribute: false })
], FeedsCardEditor.prototype, "hass", 2);
__decorateClass([
  r5()
], FeedsCardEditor.prototype, "config", 2);
FeedsCardEditor = __decorateClass([
  t3("feeds-card-editor")
], FeedsCardEditor);

// src/fade.ts
var fadeStyles = i`
    .fades {
        --fade-length: min(24px, 25%);
        scroll-padding-block: calc(var(--fade-top-offset, 0px) + var(--fade-length, 24px)) var(--fade-length, 24px);
    }

    .fade-top {
        mask-image:
            linear-gradient(
                to bottom,
                #000 var(--fade-top-offset, 0px),
                transparent var(--fade-top-offset, 0px),
                #000 calc(var(--fade-top-offset, 0px) + var(--fade-length, 24px))
            ),
            linear-gradient(#000, #000);
    }

    .fade-bottom {
        mask-image: linear-gradient(to top, transparent, #000 var(--fade-length, 24px)), linear-gradient(#000, #000);
    }

    .fade-top.fade-bottom {
        mask-image:
            linear-gradient(
                to bottom,
                #000 var(--fade-top-offset, 0px),
                transparent var(--fade-top-offset, 0px),
                #000 calc(var(--fade-top-offset, 0px) + var(--fade-length, 24px)),
                #000 calc(100% - var(--fade-length, 24px)),
                transparent
            ),
            linear-gradient(#000, #000);
    }

    /*
     * The fade stops short of the part's own scrollbar, which a second layer keeps whole. --look-bar is what the bar
     * takes, from look.ts, and nothing in a card without it.
     */
    .fade-top,
    .fade-bottom {
        mask-size:
            calc(100% - var(--look-bar, 0px)) 100%,
            var(--look-bar, 0px) 100%;
        mask-position:
            0 0,
            100% 0;
        mask-repeat: no-repeat;
    }

    /* Over the card's own scrollbar style, whatever its selector. */
    .scroll-hidden {
        scrollbar-width: none !important;
    }

    .scroll-hidden::-webkit-scrollbar {
        display: none;
    }
`;
function markFade(part) {
  const hidden = part.scrollHeight - part.clientHeight;
  part.classList.toggle("fade-top", hidden > 1 && part.scrollTop > 1);
  part.classList.toggle("fade-bottom", hidden > 1 && hidden - part.scrollTop > 1);
}
var onScroll = (event) => markFade(event.currentTarget);
var ScrollFade = class {
  constructor(host, parts, hidesBar = () => false) {
    this.host = host;
    this.parts = parts;
    this.hidesBar = hidesBar;
    /** Each followed part with the children whose size it watches. */
    this.followed = /* @__PURE__ */ new Map();
    this.resized = typeof ResizeObserver === "undefined" ? void 0 : new ResizeObserver((entries) => {
      for (const { target } of entries) {
        const part = this.followed.has(target) ? target : target.parentElement;
        if (part && this.followed.has(part)) {
          markFade(part);
        }
      }
    });
    host.addController(this);
  }
  hostConnected() {
    if (this.host.hasUpdated) {
      this.follow();
    }
  }
  hostUpdated() {
    if (this.host.isConnected) {
      this.follow();
    }
  }
  hostDisconnected() {
    for (const part of [...this.followed.keys()]) {
      this.forget(part);
    }
  }
  follow() {
    const hidesBar = this.hidesBar();
    const now = new Set(this.parts());
    for (const part of [...this.followed.keys()]) {
      if (!now.has(part)) {
        this.forget(part);
      }
    }
    for (const part of now) {
      if (!this.followed.has(part)) {
        part.addEventListener("scroll", onScroll, { passive: true });
        this.resized?.observe(part);
      }
      part.classList.add("fades");
      part.classList.toggle("scroll-hidden", hidesBar);
      const before = this.followed.get(part) ?? [];
      const children = [...part.children];
      before.filter((child) => !children.includes(child)).forEach((child) => this.resized?.unobserve(child));
      children.filter((child) => !before.includes(child)).forEach((child) => this.resized?.observe(child));
      this.followed.set(part, children);
      markFade(part);
    }
  }
  forget(part) {
    this.followed.get(part)?.forEach((child) => this.resized?.unobserve(child));
    this.followed.delete(part);
    part.removeEventListener("scroll", onScroll);
    this.resized?.unobserve(part);
    part.classList.remove("fades", "fade-top", "fade-bottom", "scroll-hidden");
  }
};

// src/look.ts
var lookHeader = /* @__PURE__ */ (() => i`
    .look-header {
        flex: none;
        display: flex;
        align-items: center;
        gap: 8px;
        height: 32px;
        min-width: 0;
    }

    .look-title {
        flex: 1 1 auto;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-size: 20px;
        line-height: 24px;
        font-weight: 400;
        color: var(--primary-text-color);
    }

    /* Flex boxes without a line height: an inline icon's line box sits it below the disc's centre. */
    .look-disc {
        flex: none;
        display: flex;
        align-items: center;
        justify-content: center;
        line-height: 0;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        background: color-mix(in srgb, var(--look-state, var(--secondary-text-color)) 16%, transparent);
        color: var(--look-state, var(--state-icon-color, var(--secondary-text-color)));
        --mdc-icon-size: 20px;
    }

    .look-disc ha-icon {
        display: flex;
    }

    /* The title's 24 px line ends 4 px above the row's end, so this line starts 2 px under it. */
    .look-sub {
        flex: none;
        min-width: 0;
        margin-top: -2px;
        font-size: 12px;
        line-height: 16px;
        color: var(--secondary-text-color);
    }

    /* Indented to the title: the disc and the gap. */
    .look-header:has(.look-disc) + .look-sub {
        padding-inline-start: 40px;
    }
`)();
var lookScroll = /* @__PURE__ */ (() => i`
    .look-scroll {
        overflow-y: auto;
        scrollbar-gutter: stable;
        scrollbar-color: auto;
        --look-before-bar: max(4px, (var(--look-pad, 16px) - var(--look-bar, 0px)) / 2);
        margin-inline-end: calc(-1 * (var(--look-before-bar) + var(--look-bar, 0px)));
        padding-inline-end: var(--look-before-bar);
    }

    .look-scroll::-webkit-scrollbar {
        width: 4px;
    }

    .look-scroll::-webkit-scrollbar-thumb {
        border-radius: 999px;
        background: color-mix(in srgb, var(--secondary-text-color) 45%, transparent);
    }

    .look-scroll::-webkit-scrollbar-thumb:hover {
        background: var(--secondary-text-color);
    }

    /* While a fold slides, set by the card on an ancestor, the thumb would change size on every frame. */
    .look-sliding .look-scroll::-webkit-scrollbar-thumb {
        background: transparent;
    }

    @supports not selector(::-webkit-scrollbar) {
        .look-scroll {
            scrollbar-width: thin;
            scrollbar-color: color-mix(in srgb, var(--secondary-text-color) 45%, transparent) transparent;
        }
    }
`)();
function markBar(host, scroller) {
  host.style.setProperty("--look-bar", `${scroller ? scroller.offsetWidth - scroller.clientWidth : 0}px`);
}
function revealIn(scroller, first, last) {
  const box = scroller.getBoundingClientRect();
  const down = Math.min(last.getBoundingClientRect().bottom - box.bottom, first.getBoundingClientRect().top - box.top);
  if (down > 0) {
    scroller.scrollBy({ top: down, behavior: "smooth" });
  }
}
var PROBLEM_ICONS = {
  /** Nothing has been chosen in the card's settings yet. */
  setup: "mdi:cog-outline",
  /** What is chosen doesn't exist, or the card can't draw it. */
  missing: "mdi:help-circle-outline",
  /** It exists, but has no data right now. */
  unavailable: "mdi:cloud-off-outline"
};
var IDS_GAP_PX = 6;
var IDS_EDGE_PX = 8;
var lookMessage = /* @__PURE__ */ (() => i`
    .look-message {
        flex: none;
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
        font-size: 13px;
        line-height: 18px;
        color: var(--secondary-text-color);
        --mdc-icon-size: 20px;
    }

    .look-message > ha-icon {
        flex: none;
        display: flex;
    }

    .look-message-text {
        min-width: 0;
        overflow-wrap: anywhere;
    }

    .look-header + .look-message:not(.look-middle) {
        margin-top: 8px;
    }

    .look-message.look-middle {
        flex: 1 1 auto;
        box-sizing: border-box;
        justify-content: center;
        text-align: center;
    }

    .look-message.look-middle:not(.look-beside) {
        flex-direction: column;
        gap: 6px;
        --mdc-icon-size: 24px;
    }

    .look-plot > .look-message.look-middle {
        position: absolute;
        inset: 0;
        padding: 0 12px;
    }

    /* Beside its icon the text has one line, and the button after it stays whole. */
    .look-message.look-beside .look-message-text {
        display: flex;
        align-items: center;
        gap: 4px;
    }

    .look-message.look-beside .look-message-words {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    /* A 24 px target that leaves the line 18 px high. */
    .look-ids-button {
        flex: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        box-sizing: border-box;
        width: 24px;
        height: 24px;
        margin: -3px 0;
        padding: 0;
        border: 0;
        border-radius: 50%;
        vertical-align: middle;
        line-height: 0;
        background: none;
        color: inherit;
        cursor: pointer;
        --mdc-icon-size: 16px;
    }

    .look-ids-button ha-icon {
        display: flex;
    }

    .look-ids-button.look-pinned {
        background: color-mix(in srgb, var(--secondary-text-color) 16%, transparent);
    }

    .look-ids-button:focus-visible {
        outline: 2px solid var(--primary-color);
    }

    @media (hover: hover) {
        .look-ids-button:hover {
            background: color-mix(in srgb, var(--secondary-text-color) 16%, transparent);
        }
    }

    /* The tooltip's box, in the top layer, where no card clips it. */
    .look-ids {
        position: fixed;
        inset: auto;
        margin: 0;
        box-sizing: border-box;
        max-width: calc(100vw - 16px);
        padding: 6px 8px;
        border-radius: 8px;
        border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.25));
        background: var(--card-background-color, #fff);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
        color: var(--primary-text-color);
        font-size: 11px;
        line-height: 15px;
        text-align: start;
        overflow-wrap: anywhere;
        user-select: text;
    }
`)();
var shownIds;
function hideIds() {
  shownIds?.togglePopover(false);
}
function showIds(button) {
  const popup = button.nextElementSibling;
  popup.togglePopover(true);
  const at = button.getBoundingClientRect();
  const { offsetWidth: width, offsetHeight: height } = popup;
  const left = Math.min(at.left + at.width / 2 - width / 2, window.innerWidth - width - IDS_EDGE_PX);
  const above = at.top - IDS_GAP_PX - height;
  popup.style.left = `${Math.max(left, IDS_EDGE_PX)}px`;
  popup.style.top = `${above >= IDS_EDGE_PX ? above : at.bottom + IDS_GAP_PX}px`;
  shownIds = popup;
  window.addEventListener("scroll", hideIds, true);
}
function enterIds(event) {
  const button = event.currentTarget;
  button.popoverTargetElement = button.nextElementSibling;
  if (event.pointerType === "mouse" && !button.classList.contains("look-pinned")) showIds(button);
}
function leaveIds(event) {
  const button = event.currentTarget;
  if (event.pointerType === "mouse" && !button.classList.contains("look-pinned")) {
    button.nextElementSibling.togglePopover(false);
  }
}
function pinIds(event) {
  event.preventDefault();
  event.stopPropagation();
  const button = event.currentTarget;
  if (button.classList.toggle("look-pinned")) showIds(button);
  else button.nextElementSibling.togglePopover(false);
}
function closingIds(event) {
  if (event.newState !== "closed") return;
  const popup = event.currentTarget;
  popup.previousElementSibling?.classList.remove("look-pinned");
  if (shownIds === popup) {
    shownIds = void 0;
    window.removeEventListener("scroll", hideIds, true);
  }
}
function idsInfo(ids) {
  return b2`<button
            class="look-ids-button"
            type="button"
            aria-label=${ids.join(", ")}
            @pointerenter=${enterIds}
            @pointerleave=${leaveIds}
            @click=${pinIds}
        >
            <ha-icon icon="mdi:information-outline"></ha-icon>
        </button>
        <div class="look-ids" popover="auto" @beforetoggle=${closingIds} @click=${(event) => event.stopPropagation()}>
            ${ids.map((id) => b2`<div>${id}</div>`)}
        </div>`;
}
function message(classes, icon, text2, ids) {
  return b2`<div class="look-message ${classes}">
        <ha-icon icon=${icon}></ha-icon>
        <div class="look-message-text">
            <span class="look-message-words" title=${classes.includes("look-beside") ? text2 : A}>${text2}</span>
            ${ids.length ? idsInfo(ids) : A}
        </div>
    </div>`;
}
function problem(kind, text2, { ids = [], beside = false } = {}) {
  return message(beside ? "look-middle look-beside" : "look-middle", PROBLEM_ICONS[kind], text2, ids);
}
function nothingToShow(icon, text2, { middle = false, beside = false } = {}) {
  return message(`${middle ? "look-middle" : ""} ${middle && beside ? "look-beside" : ""}`.trim(), icon, text2, []);
}

// src/seen.ts
var SeenStore = class {
  constructor(changed) {
    this.changed = changed;
    /** Each followed feed's stored keys: null for none ever stored, missing until the store has answered. */
    this.stored = /* @__PURE__ */ new Map();
    /** Each followed feed's subscription, live until it is let go, as an answer can still arrive after that. */
    this.subscriptions = /* @__PURE__ */ new Map();
    /** Marks not yet written, with the feed's items to keep them in order. */
    this.pending = /* @__PURE__ */ new Map();
  }
  /** Follows these feeds' keys, and lets go of any others. */
  follow(hass, entities) {
    this.hass = hass;
    const connection = hass.connection;
    if (!connection) {
      return;
    }
    for (const entity of entities) {
      if (this.subscriptions.has(entity)) {
        continue;
      }
      const subscription = { live: true };
      this.subscriptions.set(entity, subscription);
      subscription.unsubscribe = connection.subscribeMessage(
        ({ value }) => {
          if (!subscription.live) {
            return;
          }
          this.stored.set(entity, Array.isArray(value) ? value.filter((key) => typeof key === "string") : null);
          this.changed();
        },
        { type: "frontend/subscribe_user_data", key: STORE_PREFIX + entity }
      );
      subscription.unsubscribe.catch((error) => console.warn("feeds-card: no stored seen items for", entity, error));
    }
    for (const entity of [...this.subscriptions.keys()]) {
      if (!entities.includes(entity)) {
        this.release(entity);
      }
    }
  }
  /** Writes what is pending and lets go of every feed. */
  close() {
    for (const entity of [...this.subscriptions.keys()]) {
      this.release(entity);
    }
  }
  /** The feed's seen keys, marks not yet written included, or undefined while the store hasn't answered. */
  seen(entity) {
    const stored = this.stored.get(entity);
    if (stored === void 0) {
      return void 0;
    }
    return /* @__PURE__ */ new Set([...stored ?? [], ...this.pending.get(entity)?.keys ?? []]);
  }
  /** Whether the user has never had anything stored for the feed. */
  isNew(entity) {
    return this.stored.get(entity) === null && !this.pending.has(entity);
  }
  /** Marks the items seen, written to Home Assistant a moment later together with any other marks. */
  mark(entity, keys, items) {
    const pending = this.pending.get(entity) ?? { keys: /* @__PURE__ */ new Set(), items };
    for (const key of keys) {
      pending.keys.add(key);
    }
    pending.items = items;
    this.pending.set(entity, pending);
    window.clearTimeout(this.timer);
    this.timer = window.setTimeout(() => this.save(), SAVE_DELAY_MS);
    this.changed();
  }
  save() {
    window.clearTimeout(this.timer);
    this.timer = void 0;
    const callWS = this.hass?.callWS?.bind(this.hass);
    for (const [entity, { keys, items }] of this.pending) {
      const stored = this.stored.get(entity) ?? [];
      const value = keptSeen(stored, /* @__PURE__ */ new Set([...stored, ...keys]), items);
      this.stored.set(entity, value);
      callWS?.({ type: "frontend/set_user_data", key: STORE_PREFIX + entity, value }).catch(
        (error) => console.warn("feeds-card: seen items not saved for", entity, error)
      );
    }
    this.pending.clear();
  }
  /** Writes the feed's pending marks, which merge with what is stored, before letting go of both. */
  release(entity) {
    if (this.pending.has(entity)) {
      this.save();
    }
    const subscription = this.subscriptions.get(entity);
    this.subscriptions.delete(entity);
    this.stored.delete(entity);
    if (subscription) {
      subscription.live = false;
      subscription.unsubscribe?.then((unsubscribe) => unsubscribe()).catch(() => void 0);
    }
  }
};

// src/feeds-card.ts
var UNSEEN = "unseen";
var NONE = "none";
var CARD_EDGES_PX = 34;
var HEADER_PX = 44;
var QUIET_PX = 14;
var HEADING_PX = 40;
var PANEL_GAP_PX = 10;
var ITEM_PX = 50;
var NARROW_PX = 400;
var px = (value) => parseFloat(value) || 0;
function minRows(config) {
  const feeds = feedConfigs(config.entities).length;
  const above = feeds > 1 ? (feeds + 1) * HEADING_PX + feeds * PANEL_GAP_PX : QUIET_PX;
  const height = CARD_EDGES_PX + HEADER_PX + above + ITEM_PX;
  let rows = 1;
  while (rowsHeight(rows) < height) {
    rows++;
  }
  return rows;
}
function slideLeft(part) {
  return [...part.querySelectorAll(".fold")].filter((fold) => !fold.parentElement?.closest(".fold:not(.open)")).reduce((sum, fold) => {
    const full = fold.classList.contains("open") ? fold.firstElementChild?.scrollHeight ?? 0 : 0;
    return sum + full - fold.getBoundingClientRect().height;
  }, 0);
}
var FeedsCard = class extends i4 {
  constructor() {
    super();
    this.showAll = /* @__PURE__ */ new Set();
    this.openedTitles = /* @__PURE__ */ new Set();
    this.cutTitles = /* @__PURE__ */ new Set();
    this.sliding = false;
    this.narrow = false;
    this.cramped = false;
    this.feeds = [];
    /** The dates' formatters, kept as making one is slow and every item has a date of several parts. */
    this.formatters = /* @__PURE__ */ new Map();
    this.unseen = [];
    this.hadUnseen = false;
    /** Per feed, the keys of the items that were unseen when the card was loaded, or came in after it. */
    this.loaded = /* @__PURE__ */ new Map();
    this.store = new SeenStore(() => this.requestUpdate());
    this.seenTimers = /* @__PURE__ */ new Map();
    /** Whether the card's size is followed, until it leaves the page. */
    this.observing = false;
    /** Marks every unseen item seen and empties the list, in the automatic mode too, where a seen item otherwise stays in it. */
    this.markAll = () => {
      for (const feed of this.feeds) {
        const keys = this.unseen.filter((u5) => u5.feed === feed).map((u5) => u5.item.key);
        if (keys.length > 0) {
          this.loaded.delete(feed.entity);
          this.markSeen(feed, keys);
        }
      }
    };
    /** A fold that has slid open is scrolled into view. */
    this.slid = (event) => {
      const fold = event.target;
      if (event.propertyName !== "grid-template-rows" || !fold.classList?.contains("fold")) {
        return;
      }
      if (fold.classList.contains("open")) {
        this.reveal(fold);
      }
      const moving = [...this.renderRoot.querySelectorAll(".fold")].some((f3) => f3 !== fold && (f3.getAnimations?.().length ?? 0) > 0);
      if (!moving) {
        window.clearTimeout(this.slideTimer);
        this.sliding = false;
      }
    };
    new ScrollFade(
      this,
      () => this.renderRoot.querySelectorAll(".list.look-scroll, .sect.open > .fold .body.look-scroll"),
      () => this.config?.hide_scrollbar === true
    );
  }
  static getConfigElement() {
    return document.createElement("feeds-card-editor");
  }
  static getStubConfig(hass) {
    return { entities: hass ? feedSensors(hass).slice(0, 2) : [] };
  }
  setConfig(config) {
    const error = (key, values = {}) => new Error(
      Object.entries(values).reduce(
        (text2, [name, value]) => text2.replaceAll(`{${name}}`, String(value)),
        translate(browserLanguage(), key)
      )
    );
    const empty = Array.isArray(config?.entities) && config.entities.length === 0;
    if (!config || !empty && feedConfigs(config.entities).length === 0) {
      throw error("common.invalid_configuration");
    }
    const typed = (value, type) => value == null || typeof value === type;
    const feeds = feedConfigs(config.entities);
    const wrong = ["title", "icon", "attribute"].find((key) => !typed(config[key], "string")) ?? (typed(config.hide_scrollbar, "boolean") ? void 0 : "hide_scrollbar") ?? (feeds.every((feed) => typed(feed.name, "string")) ? void 0 : "name") ?? (feeds.every((feed) => typed(feed.color, "string")) ? void 0 : "color");
    if (wrong) {
      throw error("common.invalid_type", { option: wrong });
    }
    const entities = feeds.map((feed) => feed.entity);
    const twice = entities.find((entity, index) => entities.indexOf(entity) !== index);
    if (twice) {
      throw error("common.duplicate_entity", { entity: twice });
    }
    const removed = removedOptions(config);
    if (removed.length > 0) {
      throw error("common.removed_options", { options: removed.join(", ") });
    }
    if (config.mark != null && config.mark !== "auto" && config.mark !== "manual") {
      throw error("common.invalid_mark");
    }
    if (config.items != null && !(Number.isInteger(config.items) && config.items > 0)) {
      throw error("common.invalid_items");
    }
    if (config.titles != null && !TITLE_MODES.includes(config.titles)) {
      throw error("common.invalid_titles");
    }
    if (config.group_look != null && !GROUP_LOOKS.includes(config.group_look)) {
      throw error("common.invalid_group_look");
    }
    if (config.scroll != null && !SCROLL_MODES.includes(config.scroll)) {
      throw error("common.invalid_scroll");
    }
    const least = minRows(config);
    if (!validRows(config, least)) {
      throw error("common.invalid_rows", { min: least });
    }
    if (!validHeight(config, least)) {
      throw error("common.invalid_height", { min: rowsHeight(least) });
    }
    if (!validListRows(config)) {
      throw error("common.invalid_list_rows");
    }
    this.config = config;
  }
  getCardSize() {
    return cardSize(this.config ?? {});
  }
  /**
   * With no rows or height of its own the card follows its content, which the layout tab calls automatic. Below 9
   * columns a title has too little room beside its date and its buttons.
   */
  getGridOptions() {
    const rows = gridRows(this.config ?? {});
    return {
      columns: 12,
      min_columns: 9,
      max_columns: 12,
      min_rows: minRows(this.config ?? { entities: [] }),
      ...rows === void 0 ? {} : { rows }
    };
  }
  mode() {
    return this.config?.mark === "manual" ? "manual" : "auto";
  }
  /** An only feed is one open list with its new items among the others: no headings, no folds and no list of new items. */
  single() {
    return this.feeds.length === 1;
  }
  scrollMode() {
    return this.cramped || this.single() ? "list" : this.config?.scroll ?? "section";
  }
  connectedCallback() {
    super.connectedCallback();
    this.loaded.clear();
    this.open = void 0;
    this.resizes = new ResizeObserver(() => this.measureSoon());
    this.watchYear();
    if (this.hasUpdated) {
      this.requestUpdate();
    }
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.store.close();
    this.seenObserver?.disconnect();
    this.seenObserver = void 0;
    this.seenTimers.forEach((timer) => window.clearTimeout(timer));
    this.seenTimers.clear();
    window.clearTimeout(this.slideTimer);
    window.clearInterval(this.yearTimer);
    this.sliding = false;
    this.resizes?.disconnect();
    this.observing = false;
    cancelAnimationFrame(this.frame ?? 0);
  }
  /** Last year's entries get their year when the year changes, with no change in any feed, so the card is drawn again then. */
  watchYear() {
    window.clearInterval(this.yearTimer);
    let year = this.thisYear();
    this.yearTimer = window.setInterval(() => {
      const now = this.thisYear();
      if (now !== year) {
        year = now;
        this.requestUpdate();
      }
    }, 6e4);
  }
  thisYear() {
    return this.format({ year: "numeric" }, Date.now());
  }
  shouldUpdate(changed) {
    if (!this.config || !this.observing || !changed.has("hass") || changed.size > 1) {
      return true;
    }
    const previous = changed.get("hass");
    if (!previous || !this.hass) {
      return true;
    }
    if ((previous.locale?.language ?? previous.language) !== (this.hass.locale?.language ?? this.hass.language)) {
      return true;
    }
    return feedConfigs(this.config.entities).some(({ entity }) => previous.states[entity] !== this.hass?.states[entity]);
  }
  /**
   * Reads the feeds and works out the unseen list. A feed the user has never had stored is taken as seen as it is, so the
   * list starts empty instead of holding the whole feed. Until the store answers, a feed has no unseen items.
   */
  willUpdate() {
    if (!this.hass || !this.config) {
      return;
    }
    const configs = feedConfigs(this.config.entities);
    if (this.isConnected) {
      this.store.follow(
        this.hass,
        configs.map((c5) => c5.entity)
      );
    }
    this.feeds = configs.map((c5, index) => {
      const state = this.hass?.states[c5.entity];
      return {
        entity: c5.entity,
        name: feedName(this.hass, c5),
        color: cssColor(c5.color) ?? FEED_COLORS[index % FEED_COLORS.length],
        items: readItems(state, this.config?.attribute)
      };
    });
    const manual = this.mode() === "manual";
    const unseen = [];
    for (const feed of this.feeds) {
      const seen = this.store.seen(feed.entity);
      if (!feed.items || !seen) {
        continue;
      }
      if (this.store.isNew(feed.entity)) {
        if (feed.items.length > 0) {
          this.store.mark(
            feed.entity,
            feed.items.map((item) => item.key),
            feed.items
          );
        }
        continue;
      }
      const loaded = this.loaded.get(feed.entity) ?? /* @__PURE__ */ new Set();
      const keys = new Set(feed.items.map((item) => item.key));
      for (const key of loaded) {
        if (!keys.has(key)) {
          loaded.delete(key);
        }
      }
      for (const item of feed.items) {
        if (!seen.has(item.key)) {
          loaded.add(item.key);
        }
      }
      this.loaded.set(feed.entity, loaded);
      for (const item of feed.items) {
        if (loaded.has(item.key) && !(manual && seen.has(item.key))) {
          unseen.push({ feed, item, seen: seen.has(item.key) });
        }
      }
    }
    this.unseen = unseen.map((entry, index) => ({ entry, index })).sort((a3, b3) => (b3.entry.item.time ?? -Infinity) - (a3.entry.item.time ?? -Infinity) || a3.index - b3.index).map(({ entry }) => entry);
    if (!this.hadUnseen && this.unseen.length > 0) {
      this.open = void 0;
    }
    this.hadUnseen = this.unseen.length > 0;
  }
  updated() {
    if (!this.isConnected) {
      return;
    }
    const card = this.renderRoot.querySelector("ha-card");
    if (card) {
      this.resizes?.observe(card);
      this.observing = true;
    }
    this.watchSeen();
    this.measureSoon();
  }
  /** The section open: the one chosen, unless it has gone (the new list emptied, a feed taken out), and otherwise the default. */
  openSection() {
    const gone = this.open === UNSEEN ? this.unseen.length === 0 : this.open !== NONE && !this.feeds.some((feed) => feed.entity === this.open);
    if (this.open === void 0 || gone) {
      return this.unseen.length > 0 ? UNSEEN : NONE;
    }
    return this.open;
  }
  render() {
    if (!this.hass || !this.config) {
      return A;
    }
    const trouble = this.trouble();
    const open = this.openSection();
    const untitled = typeof this.config.title === "string" && this.config.title.trim() === "";
    const title = this.config.title ?? (this.single() ? this.feeds[0].name : this.text("common.title"));
    if (trouble) {
      return b2`<ha-card style=${this.cardStyle()} class=${this.cardClass()}>
                ${untitled ? this.statusHeader(void 0) : this.header(title, void 0, void 0)}${trouble}
            </ha-card>`;
    }
    const fresh = this.unseen.filter((u5) => !u5.seen).length;
    const count = fresh === 1 ? this.text("common.unseen_one") : this.text("common.unseen", { n: fresh });
    const quiet = this.unseen.length === 0 ? this.nothingNew() : void 0;
    const single = this.single();
    const list = ["list", single || this.config.group_look === "plain" ? "plain" : "panels", `by-${this.scrollMode()}`];
    if (this.scrollMode() === "list") {
      list.push("look-scroll");
    }
    if (single) {
      list.push("single");
    }
    const markAll = single && fresh > 0;
    return b2`
            <ha-card style=${this.cardStyle()} class=${this.cardClass()} @transitionend=${this.slid}>
                ${untitled ? this.statusHeader(fresh > 0 ? count : quiet, markAll) : this.header(title, fresh > 0 ? count : void 0, quiet, markAll)}
                <div class=${list.join(" ")}>
                    ${single ? this.singleFeed(this.feeds[0]) : b2`${this.unseen.length > 0 ? this.unseenSection(open === UNSEEN) : A}
                              ${this.feeds.map((feed) => this.feedSection(feed, open === feed.entity))}`}
                </div>
            </ha-card>
        `;
  }
  /** What keeps the whole card from showing anything: no feeds yet, or an only feed that can't be read. */
  trouble() {
    if (this.feeds.length === 0) {
      return problem("setup", this.text("common.no_feeds"));
    }
    const [only] = this.feeds;
    if (this.feeds.length > 1 || only.items) {
      return void 0;
    }
    const { kind, text: text2, ids } = this.unreadable(only);
    return problem(kind, text2, { ids });
  }
  /** Why a feed can't be read, with the sensor that is about: there is none, it has no entries, or no data right now. */
  unreadable({ entity }) {
    const state = this.hass?.states[entity];
    if (state && ["unavailable", "unknown"].includes(state.state)) {
      return { kind: "unavailable", text: this.text("common.feed_unavailable"), ids: [] };
    }
    return { kind: "missing", text: this.text(state ? "common.wrong_sensor" : "common.sensor_missing"), ids: [entity] };
  }
  /** In place of a feed's items: why the feed can't be read, that all of them are in the new list, or that it has none. */
  emptyNote(feed, allUnseen) {
    if (feed.items) {
      return nothingToShow("mdi:rss", this.text(allUnseen ? "common.all_unseen" : "common.no_items"));
    }
    const { kind, text: text2, ids } = this.unreadable(feed);
    return b2`<div class="look-message">
            <ha-icon icon=${kind === "missing" ? "mdi:help-circle-outline" : "mdi:cloud-off-outline"}></ha-icon>
            <div class="look-message-text">
                <span class="look-message-words">${text2}</span>
                ${ids.length > 0 ? idsInfo(ids) : A}
            </div>
        </div>`;
  }
  disc() {
    return this.config?.icon ? b2`<span class="look-disc"><ha-icon icon=${this.config.icon}></ha-icon></span>` : A;
  }
  markAllButton() {
    const markAll = this.text("common.mark_all");
    return b2`<button class="tbtn mark-all" title=${markAll} aria-label=${markAll} @click=${this.markAll}>
            <span class="mark-text">${markAll}</span><ha-icon icon="mdi:check-all"></ha-icon>
        </button>`;
  }
  /**
   * The title with the count of new items beside it, and under it the line that says nothing is new. An only feed's
   * button to mark all read is here too, as it has no heading.
   */
  header(title, count, quiet, markAll = false) {
    return b2`<div class="look-header">
                ${this.disc()}
                <div class="look-title" title=${title}>${title}</div>
                ${count ? b2`<span class="pill">${count}</span>` : A} ${markAll ? this.markAllButton() : A}
            </div>
            ${quiet ? b2`<div class="look-sub" title=${quiet}>${quiet}</div>` : A}`;
  }
  /** With no title, what is new, or that nothing is, stands in its place. With neither and no icon there is no header. */
  statusHeader(status, markAll = false) {
    if (!status && !this.config?.icon) {
      return A;
    }
    return b2`<div class="look-header">
            ${this.disc()}
            <div class="look-title status" title=${status ?? ""}>${status ?? ""}</div>
            ${markAll ? this.markAllButton() : A}
        </div>`;
  }
  /** A section's content, which is what scrolls when only the open section does. */
  body(content) {
    return b2`<div class="body ${this.scrollMode() === "section" ? "look-scroll" : ""}">${content}</div>`;
  }
  unseenSection(isOpen) {
    const label = this.text("common.unseen_section");
    return b2`<div class="sect ${isOpen ? "open" : ""}">
            <div class="gh">
                <button
                    class="cover"
                    aria-label=${label}
                    title=${label}
                    aria-expanded=${isOpen ? "true" : "false"}
                    @click=${() => this.switchTo(isOpen ? NONE : UNSEEN)}
                ></button>
                <span class="gh-name">${label}</span>
                ${this.markAllButton()}
                <span class="chev-end"><ha-icon class="chev" icon="mdi:chevron-right"></ha-icon></span>
            </div>
            ${this.fold(
      isOpen,
      this.body(
        c4(
          this.unseen,
          (u5) => `${u5.feed.entity} ${u5.item.key}`,
          (u5, index) => this.itemRow(u5.feed, u5.item, { from: true, isNew: true, seen: u5.seen, ruled: index > 0 })
        )
      )
    )}
        </div>`;
  }
  /** In place of the unseen list while it is empty: the date of the newest item of all. */
  nothingNew() {
    const times = this.feeds.flatMap((feed) => feed.items ?? []).flatMap((item) => item.time === void 0 ? [] : [item.time]);
    return times.length ? this.text("common.nothing_new_latest", { date: this.shortDate(Math.max(...times)) }) : this.text("common.nothing_new");
  }
  feedSection(feed, isOpen) {
    const own = this.unseen.filter((u5) => u5.feed === feed);
    const unseenKeys = new Set(own.map((u5) => u5.item.key));
    const fresh = own.filter((u5) => !u5.seen).length;
    const items = (feed.items ?? []).filter((item) => !unseenKeys.has(item.key));
    const count = !feed.items ? this.text(this.hass?.states[feed.entity] ? "common.unavailable" : "common.not_found") : fresh > 0 ? this.text("common.count_unseen", { n: items.length, unseen: fresh }) : String(items.length);
    return b2`<div class="sect ${isOpen ? "open" : ""}" style="--fc: ${feed.color}">
            <button class="gh" aria-expanded=${isOpen ? "true" : "false"} @click=${() => this.switchTo(isOpen ? NONE : feed.entity)}>
                <span class="dot"></span>
                <span class="gh-name" title=${feed.name}>${feed.name}</span>
                <span class="count">${count}</span>
                <span class="chev-end"><ha-icon class="chev" icon="mdi:chevron-right"></ha-icon></span>
            </button>
            ${this.fold(isOpen, this.body(items.length === 0 ? this.emptyNote(feed, unseenKeys.size > 0) : this.feedItems(feed, items)))}
        </div>`;
  }
  /** The only feed's items, every one of them, as there is no list of new items above. */
  singleFeed(feed) {
    const items = feed.items ?? [];
    return b2`<div class="sect open" style="--fc: ${feed.color}">
            ${items.length === 0 ? this.emptyNote(feed, false) : this.feedItems(feed, items)}
        </div>`;
  }
  /** A feed's items up to the limit, and the rest behind a line under them. A new item is never among the rest. */
  feedItems(feed, items) {
    const unseen = new Map(this.unseen.filter((u5) => u5.feed === feed).map((u5) => [u5.item.key, u5]));
    const limit = Math.max(
      this.config?.items ?? DEFAULT_ITEMS,
      items.reduce((last, item, index) => unseen.has(item.key) ? index + 1 : last, 0)
    );
    const all = this.showAll.has(feed.entity);
    const rows = (shown, first) => c4(
      shown,
      (item) => item.key,
      (item, index) => this.itemRow(feed, item, {
        from: false,
        isNew: unseen.has(item.key),
        seen: unseen.get(item.key)?.seen ?? true,
        ruled: !first || index > 0
      })
    );
    return b2`${rows(items.slice(0, limit), true)}
        ${items.length > limit ? b2`${this.fold(all, b2`<div class="rest">${rows(items.slice(limit), false)}</div>`, "rest-fold")}
                      <button class="more" aria-expanded=${all ? "true" : "false"} @click=${() => this.toggleAll(feed.entity)}>
                          ${all ? this.text("common.less") : this.text("common.more", { n: items.length - limit })}
                      </button>` : A}`;
  }
  /** An item. `from` names its feed, for the list that mixes them. */
  itemRow(feed, item, { from, isNew, seen, ruled }) {
    const key = `${feed.entity} ${item.key}`;
    const opened = this.openedTitles.has(key);
    const classes = ["item", isNew && "new", isNew && seen && "seen", ruled && "ruled", opened && "opened"].filter(Boolean).join(" ");
    const open = this.text("common.open_link");
    const read2 = this.text("common.mark_read");
    const marks = isNew && this.mode() === "manual";
    return b2`<div class=${classes} style="--fc: ${feed.color}" data-feed=${feed.entity} data-key=${item.key}>
            ${this.badge(item.time)}
            <div class="tx">
                ${from ? b2`<div class="from" title=${feed.name}>${feed.name}</div>` : A} ${this.itemTitle(item, key)}
            </div>
            ${item.link || marks ? b2`<div class="act">
                          ${item.link ? b2`<a
                                        class="ibtn"
                                        href=${item.link}
                                        target="_blank"
                                        rel="noreferrer"
                                        title=${open}
                                        aria-label=${open}
                                        @click=${() => this.markSeen(feed, [item.key])}
                                        @auxclick=${(event) => event.button === 1 && this.markSeen(feed, [item.key])}
                                        ><ha-icon icon="mdi:open-in-new"></ha-icon
                                    ></a>` : A}
                          ${marks ? b2`<button
                                        class="ibtn mark"
                                        title=${read2}
                                        aria-label=${read2}
                                        @click=${() => this.markSeen(feed, [item.key])}
                                    >
                                        <ha-icon icon="mdi:check"></ha-icon>
                                    </button>` : A}
                      </div>` : A}
            ${this.titleChevron(item, key)}
        </div>`;
  }
  /** An item's title. A tap opens one that its two lines cut, and shuts it again, as its chevron does. */
  itemTitle(item, key) {
    if (this.config?.titles === "full") {
      return b2`<div class="ti">${item.title}</div>`;
    }
    const can = this.cutTitles.has(key);
    const open = this.openedTitles.has(key);
    const toggle = can ? () => getSelection()?.toString() || this.toggleTitle(key) : void 0;
    return b2`<div
            class="ti ${open ? "" : "clamp"} ${can ? "can" : ""}"
            data-title=${key}
            title=${can && !open ? item.title : A}
            @click=${toggle}
        >
            ${item.title}
        </div>`;
  }
  /**
   * The button that opens a cut title. While any title is cut, its room is kept on every item, so the titles line up and
   * one being cut doesn't move the others. With none cut, the items keep that room for their text.
   */
  titleChevron(item, key) {
    if (this.config?.titles === "full" || this.cutTitles.size === 0) {
      return A;
    }
    if (!this.cutTitles.has(key)) {
      return b2`<span class="chev-end title-chev"></span>`;
    }
    return b2`<button
            class="chev-end title-chev"
            aria-label=${item.title}
            aria-expanded=${this.openedTitles.has(key) ? "true" : "false"}
            @click=${() => this.toggleTitle(key)}
        >
            <ha-icon class="chev" icon="mdi:chevron-right"></ha-icon>
        </button>`;
  }
  toggleTitle(key) {
    const opened = new Set(this.openedTitles);
    if (!opened.delete(key)) {
      opened.add(key);
    }
    this.openedTitles = opened;
  }
  /** Finds the titles that two lines cut, as only those open on a tap. True when they changed. */
  findCutTitles() {
    const cut = new Set(
      [...this.renderRoot.querySelectorAll(".ti.clamp")].filter((title) => title.scrollHeight > title.clientHeight + 1).map((title) => title.dataset.title ?? "")
    );
    this.openedTitles.forEach((key) => this.cutTitles.has(key) && cut.add(key));
    if (cut.size === this.cutTitles.size && [...cut].every((key) => this.cutTitles.has(key))) {
      return false;
    }
    this.cutTitles = cut;
    return true;
  }
  /** The day large, the month under it, and the year only when it isn't this year's. */
  badge(time) {
    if (time === void 0) {
      return b2`<div class="badge"><div class="day">–</div></div>`;
    }
    const part = (options) => this.format(options, time);
    const year = part({ year: "numeric" });
    return b2`<div class="badge" title=${this.longDate(time)}>
            <div class="day">${part({ day: "numeric" })}</div>
            <div class="month">${part({ month: "short" })}</div>
            ${year === this.thisYear() ? A : b2`<div class="year">${year}</div>`}
        </div>`;
  }
  shortDate(time) {
    return this.format({ day: "numeric", month: "numeric" }, time);
  }
  longDate(time) {
    return this.format({ dateStyle: "medium", timeStyle: "short" }, time);
  }
  format(options, time) {
    const language = this.language();
    const timeZone = this.timeZone();
    const key = JSON.stringify([language, timeZone, options]);
    let formatter = this.formatters.get(key);
    if (!formatter) {
      formatter = new Intl.DateTimeFormat(language, { ...options, timeZone });
      this.formatters.set(key, formatter);
    }
    return formatter.format(time);
  }
  timeZone() {
    return this.hass?.locale?.time_zone === "server" ? this.hass.config?.time_zone : void 0;
  }
  markSeen(feed, keys) {
    if (feed.items) {
      this.store.mark(feed.entity, keys, feed.items);
    }
  }
  toggleAll(entity) {
    const showAll = new Set(this.showAll);
    if (!showAll.delete(entity)) {
      showAll.add(entity);
    }
    this.showAll = showAll;
    this.slide();
  }
  /**
   * In the automatic mode, an unseen item is seen once enough of it has been on screen long enough, while the page is in
   * view. An item scrolled away inside the card or in a shut section isn't on screen.
   */
  watchSeen() {
    if (this.mode() !== "auto" || typeof IntersectionObserver === "undefined") {
      this.seenObserver?.disconnect();
      this.seenObserver = void 0;
      this.seenTimers.forEach((timer) => window.clearTimeout(timer));
      this.seenTimers.clear();
      return;
    }
    this.seenObserver ?? (this.seenObserver = new IntersectionObserver(
      (entries) => {
        for (const { target, intersectionRatio } of entries) {
          const timer = this.seenTimers.get(target);
          if (intersectionRatio >= SEEN_RATIO && timer === void 0) {
            this.seenTimers.set(
              target,
              window.setTimeout(() => this.seenOnScreen(target), SEEN_AFTER_MS)
            );
          } else if (intersectionRatio < SEEN_RATIO && timer !== void 0) {
            window.clearTimeout(timer);
            this.seenTimers.delete(target);
          }
        }
      },
      { threshold: [0, SEEN_RATIO] }
    ));
    for (const element of this.renderRoot.querySelectorAll(".item.new:not(.seen)")) {
      this.seenObserver.observe(element);
    }
  }
  seenOnScreen(element) {
    this.seenTimers.delete(element);
    this.seenObserver?.unobserve(element);
    if (document.visibilityState !== "visible" || !element.isConnected) {
      this.requestUpdate();
      return;
    }
    const feed = this.feeds.find((f3) => f3.entity === element.dataset.feed);
    if (feed && element.dataset.key) {
      this.markSeen(feed, [element.dataset.key]);
    }
  }
  switchTo(target) {
    this.open = target;
    this.slide();
  }
  /** A fold set sliding, until its slide ends, or a second in case no end comes. */
  slide() {
    this.sliding = true;
    window.clearTimeout(this.slideTimer);
    this.slideTimer = window.setTimeout(() => this.sliding = false, 1e3);
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      const before = new Set(this.renderRoot.querySelectorAll(".fold.open"));
      void this.updateComplete.then(
        () => requestAnimationFrame(() => {
          this.renderRoot.querySelectorAll(".fold.open").forEach((fold) => !before.has(fold) && this.reveal(fold));
          window.clearTimeout(this.slideTimer);
          this.sliding = false;
        })
      );
    }
  }
  /**
   * Scrolls what scrolls around a fold to show what it opened, as it may have opened under an edge: a whole section
   * where the whole list scrolls, from its own top so the first one stays where it is, and the rest of a feed's items
   * with the button under them.
   */
  reveal(fold) {
    const scroller = fold.parentElement?.closest(".look-scroll");
    if (!scroller) {
      return;
    }
    if (fold.classList.contains("rest-fold")) {
      revealIn(scroller, fold, fold.nextElementSibling ?? fold);
    } else {
      const section = fold.parentElement ?? fold;
      revealIn(scroller, section, section);
    }
  }
  /** Content that slides open and shut. A shut one stays in the page, so the change can be animated. */
  fold(isOpen, content, kind = "") {
    return b2`<div class="fold ${kind} ${isOpen ? "open" : ""}" ?inert=${!isOpen}>
            <div class="fold-in">${content}</div>
        </div>`;
  }
  measureSoon() {
    cancelAnimationFrame(this.frame ?? 0);
    this.frame = requestAnimationFrame(() => {
      markBar(this, this.renderRoot.querySelector(".look-scroll"));
      const card = this.renderRoot.querySelector("ha-card");
      const width = card?.offsetWidth ?? 0;
      const narrow = width > 0 && width < NARROW_PX;
      const held = heightStyle(this.config ?? {}, this.layout) !== "";
      const cramped = held && width > 0 && (card?.offsetHeight ?? 0) < rowsHeight(this.config ? minRows(this.config) : 0);
      if (narrow !== this.narrow || cramped !== this.cramped) {
        this.narrow = narrow;
        this.cramped = cramped;
        return;
      }
      if (!this.findCutTitles()) {
        this.fillRows();
      }
    });
  }
  /**
   * Following its content in a sections view, the card ends on a whole row, so the cards under it stay on the rows. What
   * that leaves over goes to the part that scrolls, when it does. The height is the one the card comes to once its
   * folds have slid, so the card slides there with them rather than a row at a time.
   */
  fillRows() {
    const card = this.renderRoot.querySelector("ha-card");
    if (!card) {
      return;
    }
    const list = card.querySelector(":scope > .list");
    const bodies = [...card.querySelectorAll(".body")];
    const config = this.config ?? {};
    if (this.layout !== "grid" || heightStyle(config, this.layout) !== "") {
      card.style.minHeight = "";
      [list, ...bodies].forEach((part) => part?.style.removeProperty("max-height"));
      return;
    }
    if (!list) {
      card.style.minHeight = "";
      card.style.minHeight = `${wholeRows(card.getBoundingClientRect().height - 0.01)}px`;
      return;
    }
    const box = card.getBoundingClientRect();
    const style = getComputedStyle(card);
    const foot = px(style.paddingBottom) + px(style.borderBottomWidth);
    const listBox = list.getBoundingClientRect();
    let scroller = list;
    let rest = listBox.top - box.top + foot;
    let tall;
    if (this.scrollMode() === "list") {
      tall = (list.scrollHeight > list.clientHeight ? list.scrollHeight : listBox.height) + slideLeft(list);
    } else {
      const folds = [...list.querySelectorAll(":scope > .sect > .fold")];
      rest += listBox.height - folds.reduce((sum, fold) => sum + fold.getBoundingClientRect().height, 0);
      scroller = list.querySelector(":scope > .sect.open > .fold .body");
      tall = scroller ? [...scroller.children].reduce((sum, part) => sum + part.getBoundingClientRect().height, 0) : 0;
      tall += scroller ? slideLeft(scroller) : 0;
    }
    const fill = filledHeights(rest, tall, listHeight(config));
    card.style.minHeight = `${fill.card}px`;
    for (const part of [list, ...bodies]) {
      if (part === scroller && fill.list !== void 0) {
        part.style.maxHeight = `${fill.list}px`;
      } else {
        part.style.removeProperty("max-height");
      }
    }
  }
  /** The card's inline style: the height it is held to, or the most its scrolling part takes while it follows its content. */
  cardStyle() {
    const config = this.config ?? {};
    return heightStyle(config, this.layout) || `--fc-list: ${listHeight(config)}px`;
  }
  cardClass() {
    const held = heightStyle(this.config ?? {}, this.layout) !== "";
    return [held ? "held" : "follows", this.narrow && "narrow", this.sliding && "look-sliding"].filter(Boolean).join(" ");
  }
  text(key, values = {}) {
    return Object.entries(values).reduce(
      (text2, [name, value]) => text2.replaceAll(`{${name}}`, String(value)),
      translate(this.language(), key)
    );
  }
  language() {
    return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
  }
  static get styles() {
    return [
      lookHeader,
      lookMessage,
      lookScroll,
      i`
                /* A column held to its rows: the header stays put, and the open section or the list scrolls. */
                ha-card {
                    /* ha-card's own transition covers every property, so a change of its height would animate. */
                    transition: none;
                    box-sizing: border-box;
                    display: flex;
                    flex-direction: column;
                    overflow: hidden;
                    padding: 16px;
                    container-type: inline-size;
                    --fc-info: var(--info-color, #039be5);
                }

                /* Under 400 px the card's padding is 12 px, with the scrollbar in its middle. */
                ha-card.narrow {
                    padding: 12px;
                    --look-pad: 12px;
                }

                button {
                    font: inherit;
                    color: inherit;
                    background: none;
                    border: 0;
                    margin: 0;
                    padding: 0;
                    text-align: start;
                    cursor: pointer;
                }

                button:focus-visible,
                a:focus-visible {
                    outline: 2px solid var(--primary-color);
                    outline-offset: 1px;
                }

                /* As wide as the card, so the outline is inside them. */
                .gh:focus-visible,
                .cover:focus-visible,
                .more:focus-visible {
                    outline-offset: -2px;
                    border-radius: 4px;
                }

                /* With no title, what is new stands in its place beside the icon, at its own size. */
                .look-title.status {
                    font-size: 12px;
                    line-height: 16px;
                    color: var(--secondary-text-color);
                }

                /* The count of new items beside the title. */
                .pill {
                    flex: none;
                    font-size: 12px;
                    line-height: 18px;
                    padding: 0 8px;
                    border-radius: 999px;
                    white-space: nowrap;
                    color: var(--fc-info);
                    background: color-mix(in srgb, var(--fc-info) 15%, transparent);
                }

                .look-sub {
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }

                /*
                 * The sections one under another. The room above them is a margin, so a scrollbar starts where the first
                 * section does. At their start they reach into the card's padding, so a focus ring there is whole.
                 */
                .list {
                    flex: 1 1 auto;
                    min-height: 0;
                    margin-top: 12px;
                    display: flex;
                    flex-direction: column;
                    margin-inline-start: -6px;
                    padding-inline-start: 6px;
                }

                .follows > .list {
                    flex: 0 1 auto;
                }

                /* The scrollbar starts and ends where the content does: at a panel's edge, a plain heading's text or a date. */
                .plain.look-scroll::-webkit-scrollbar-track {
                    margin-block: 10px;
                }

                .body.look-scroll::-webkit-scrollbar-track {
                    margin-block: 7px;
                }

                /* Following its content, the part that scrolls grows to the height the config gives it. */
                .follows > .list.by-list,
                .follows .by-section .body {
                    max-height: var(--fc-list);
                }

                /* A column, so the open section can take the room the others leave when only it scrolls. */
                .sect {
                    flex: none;
                    min-width: 0;
                    min-height: 0;
                    display: flex;
                    flex-direction: column;
                }

                .by-section > .sect.open,
                .by-section > .sect > .fold {
                    flex: 0 1 auto;
                    min-height: 0;
                }

                /* A section is a panel, its name the first line, so what belongs to a feed is plain to see. */
                .panels > .sect {
                    padding: 4px 10px;
                    border-radius: 10px;
                    background: color-mix(in srgb, var(--secondary-text-color) 6%, transparent);
                }

                .panels > .sect + .sect {
                    margin-top: 10px;
                }

                .plain > .sect {
                    padding: 4px 0;
                }

                .plain > .sect + .sect {
                    border-top: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
                }

                /* An only feed has no heading, so its items start at the list's top. */
                .single > .sect {
                    padding: 0;
                }

                .single.look-scroll::-webkit-scrollbar-track {
                    margin-block: 7px;
                }

                .gh {
                    flex: none;
                    position: relative;
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    box-sizing: border-box;
                    width: 100%;
                    min-height: 32px;
                    padding: 6px 0;
                    font-size: 14px;
                    font-weight: 600;
                    line-height: 18px;
                    color: var(--primary-text-color);
                }

                .gh-name {
                    flex: 1 1 auto;
                    min-width: 0;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }

                /* The new list's switch, under its name and over the whole heading. */
                .cover {
                    position: absolute;
                    inset: 0;
                }

                .cover ~ .gh-name,
                .cover ~ .chev-end {
                    pointer-events: none;
                }

                .dot {
                    flex: none;
                    width: 8px;
                    height: 8px;
                    border-radius: 2px;
                    background: var(--fc);
                }

                .count {
                    flex: none;
                    font-size: 12px;
                    font-weight: 400;
                    color: var(--secondary-text-color);
                }

                /* Points right while what it opens is shut, and turns down as it opens. */
                .chev {
                    flex: none;
                    --mdc-icon-size: 20px;
                    color: var(--secondary-text-color);
                    transition: transform var(--ha-animation-duration-normal, 250ms) ease;
                }

                .sect.open > .gh .chev,
                .item.opened .chev {
                    transform: rotate(90deg);
                }

                /* A button that is only text in a colour. On a card too narrow for its text it is its icon. */
                .tbtn {
                    flex: none;
                    position: relative;
                    font-size: 12px;
                    font-weight: 400;
                    line-height: 18px;
                    color: var(--primary-color);
                    --mdc-icon-size: 20px;
                }

                .tbtn ha-icon {
                    display: none;
                }

                /* In the header the title and the count need the room sooner. */
                .narrow .look-header .mark-text {
                    display: none;
                }

                .narrow .look-header .tbtn ha-icon {
                    display: flex;
                }

                /* 300 px of card, less its narrow padding and border. */
                @container (max-width: 274px) {
                    .mark-text {
                        display: none;
                    }

                    .tbtn ha-icon {
                        display: flex;
                    }
                }

                .fold {
                    display: grid;
                    grid-template-rows: 0fr;
                    min-width: 0;
                    transition: grid-template-rows var(--ha-animation-duration-normal, 250ms) ease;
                }

                .fold.open {
                    grid-template-rows: 1fr;
                }

                /*
                 * It clips what slides, so it reaches as far as a focus ring does at its start and the scrollbar at
                 * its end. A column, so the section in it can be shorter than its content and scroll.
                 */
                .fold-in {
                    min-height: 0;
                    overflow: hidden;
                    display: flex;
                    flex-direction: column;
                    margin-inline: -6px -10px;
                    padding-inline: 6px 10px;
                }

                /* Where the whole list scrolls, the list's own padding is all the room there is at its end. */
                .by-list .fold-in {
                    margin-inline-end: calc(-1 * var(--look-before-bar));
                    padding-inline-end: var(--look-before-bar);
                }

                /* The rest of a feed's items are inside what scrolls, and reach only as far as their buttons do. */
                .rest-fold > .fold-in {
                    margin-inline: 0 -3px;
                    padding-inline: 0 3px;
                }

                .by-list.panels .rest-fold > .fold-in {
                    margin-inline: 0 -6px;
                    padding-inline: 0 6px;
                }

                .fold-in > * {
                    flex: none;
                }

                .by-section .fold-in > .body {
                    flex: 0 1 auto;
                    min-height: 0;
                }

                /*
                 * On a panel the scrollbar is in the middle of the panel's 10 px, not of the card's padding, as the
                 * section ends at the panel's edge.
                 */
                .panels .body.look-scroll {
                    margin-inline-end: calc((10px + var(--look-bar, 0px)) / -2);
                    padding-inline-end: max(0px, (10px - var(--look-bar, 0px)) / 2);
                }

                .item {
                    position: relative;
                    display: flex;
                    align-items: flex-start;
                    gap: 12px;
                }

                /* On a panel a rule stands above each item but the first. */
                .panels .item.ruled::before {
                    content: "";
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    border-top: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
                }

                /* The date: the day, the month under it, and the year only when it isn't this one. */
                .badge {
                    flex: none;
                    position: relative;
                    width: 52px;
                    /* Whole pixels, as its lines alone come to a fraction less. */
                    min-height: 36px;
                    box-sizing: border-box;
                    margin: 7px 0;
                    text-align: center;
                    border-radius: 6px;
                    padding: 4px 0 3px;
                    line-height: 1.15;
                    box-shadow: inset 0 0 0 1px var(--divider-color, rgba(0, 0, 0, 0.12));
                }

                /* The line beside the date, in the feed's colour, as tall as the date. */
                .badge::after {
                    content: "";
                    position: absolute;
                    left: calc(100% + 12px);
                    top: 0;
                    bottom: 0;
                    width: 2px;
                    border-radius: 999px;
                    background: var(--fc);
                }

                /* A new item. Seen since the card was loaded, it has the plain border until the next load moves it to its feed. */
                .new:not(.seen) .badge {
                    box-shadow: inset 0 0 0 1.5px var(--fc-info);
                }

                .day {
                    font-size: 14px;
                    font-weight: 500;
                    white-space: nowrap;
                }

                .month,
                .year {
                    font-size: 11px;
                    text-transform: uppercase;
                    letter-spacing: 0.04em;
                    color: var(--secondary-text-color);
                }

                /* A year stands out, so a date a year old isn't read as this year's. */
                .year {
                    color: var(--warning-color, #ffa600);
                }

                /*
                 * The texts stand centred against a date of two lines, 36 px tall from 7 px down, so an item of up to
                 * two lines is 50 px tall, a title alone or with its feed's name above it. Anything more starts at the
                 * top and flows on below.
                 */
                .tx {
                    flex: 1 1 auto;
                    display: flex;
                    flex-direction: column;
                    justify-content: center;
                    min-width: 0;
                    min-height: 40px;
                    margin-left: 14px;
                    padding: 5px 0;
                }

                .from {
                    font-size: 12px;
                    line-height: 16px;
                    color: var(--secondary-text-color);
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }

                .ti {
                    line-height: 20px;
                    overflow-wrap: anywhere;
                }

                .ti.clamp {
                    display: -webkit-box;
                    -webkit-line-clamp: 2;
                    -webkit-box-orient: vertical;
                    overflow: hidden;
                }

                .ti.can {
                    cursor: pointer;
                }

                /*
                 * The item's buttons, centred against the date. Their icons are smaller than the buttons, so they are
                 * pulled out towards the scrollbar, 3 px off it. A panel's own scrollbar is that close to its content
                 * already, so there they stay where they are. Where the whole list scrolls, a panel has no scrollbar in
                 * it, and the last icon ends where the texts do.
                 */
                .act {
                    flex: none;
                    display: flex;
                    margin: 9px -3px 9px 0;
                }

                .by-section.panels .act {
                    margin-right: 0;
                }

                .by-list.panels .act {
                    margin-right: -6px;
                }

                /*
                 * A fold's chevron at a row's end stands where the row's content ends, as the row's start does. The
                 * arrow is narrower than its 20 px icon, so the icon is in a box that shows 15 px of it: pointing right
                 * the arrow ends 2 px short of the box's end, pointing down at it. The box clips, so the icon's corners
                 * reach nowhere as it turns, and nothing scrolls sideways for them.
                 */
                .chev-end {
                    flex: none;
                    width: 15px;
                    height: 20px;
                    overflow: hidden;
                }

                .chev-end > .chev {
                    display: flex;
                    width: 20px;
                }

                /* On a narrow card the button that marks an item read goes under the one that opens it. */
                .narrow .act {
                    flex-direction: column;
                }

                /* The narrow card's padding leaves its scrollbar 4 px off the content, so the buttons go 1 px out. */
                .narrow .plain .act {
                    margin-right: -1px;
                }

                /*
                 * A cut title's chevron, last on the row and in line with the headings' chevrons, centred against the date
                 * as the buttons are. The buttons before it stay inside the row, and their own air is the room between.
                 */
                .title-chev {
                    display: flex;
                    align-items: center;
                    height: 32px;
                    margin-top: 9px;
                }

                .title-chev > .chev {
                    flex: none;
                }

                .act + .title-chev {
                    margin-left: -12px;
                }

                .item > .act:has(+ .title-chev) {
                    margin-right: 0;
                }

                /* A round icon button: an item's link and its mark. */
                .ibtn {
                    flex: none;
                    display: grid;
                    place-items: center;
                    box-sizing: border-box;
                    width: 32px;
                    height: 32px;
                    border-radius: 50%;
                    color: var(--secondary-text-color);
                    cursor: pointer;
                    --mdc-icon-size: 20px;
                }

                .ibtn ha-icon {
                    display: flex;
                }

                /* The line that opens what the limit leaves out. It starts where the items' dates do. */
                .more {
                    display: block;
                    width: 100%;
                    padding: 2px 0 6px;
                    font-size: 12px;
                    line-height: 16px;
                    color: var(--secondary-text-color);
                }

                /* Under a feed's heading it has about the room an item has. */
                .body > .look-message {
                    padding: 3px 0 6px;
                }

                @media (hover: hover) {
                    .ibtn:hover {
                        background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                        color: var(--primary-text-color);
                    }

                    .more:hover,
                    button.gh:hover .chev,
                    .title-chev:hover .chev,
                    .item:has(.ti.can:hover) .chev,
                    .cover:hover ~ .chev-end .chev {
                        color: var(--primary-text-color);
                    }

                    .tbtn:hover,
                    .more:hover {
                        text-decoration: underline;
                    }
                }

                /* The card slides to its new height with the fold that changes it. */
                ha-card.look-sliding {
                    transition: min-height var(--ha-animation-duration-normal, 250ms) ease;
                }

                @media (prefers-reduced-motion: reduce) {
                    .fold,
                    .chev,
                    ha-card.look-sliding {
                        transition: none;
                    }
                }
            `,
      fadeStyles
    ];
  }
};
__decorateClass([
  n4({ attribute: false })
], FeedsCard.prototype, "hass", 2);
__decorateClass([
  n4({ attribute: false })
], FeedsCard.prototype, "layout", 2);
__decorateClass([
  r5()
], FeedsCard.prototype, "config", 2);
__decorateClass([
  r5()
], FeedsCard.prototype, "open", 2);
__decorateClass([
  r5()
], FeedsCard.prototype, "showAll", 2);
__decorateClass([
  r5()
], FeedsCard.prototype, "openedTitles", 2);
__decorateClass([
  r5()
], FeedsCard.prototype, "cutTitles", 2);
__decorateClass([
  r5()
], FeedsCard.prototype, "sliding", 2);
__decorateClass([
  r5()
], FeedsCard.prototype, "narrow", 2);
__decorateClass([
  r5()
], FeedsCard.prototype, "cramped", 2);
if (!customElements.get("feeds-card")) {
  customElements.define("feeds-card", FeedsCard);
  console.info(
    `%c  FEEDS-CARD 
%c  ${CARD_VERSION}    `,
    "color: orange; font-weight: bold; background: black",
    "color: white; font-weight: bold; background: dimgray"
  );
  const registry = window;
  registry.customCards = registry.customCards ?? [];
  registry.customCards.push({
    type: "feeds-card",
    name: translate(browserLanguage(), "common.name"),
    description: translate(browserLanguage(), "common.description"),
    documentationURL: "https://github.com/jesmak/feeds-card",
    preview: true
  });
}
export {
  FeedsCard,
  minRows
};
