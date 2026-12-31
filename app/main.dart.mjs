// Compiles a dart2wasm-generated main module from `source` which can then
// be instantiated via the `instantiate` method.
//
// `source` needs to be a `Response` object (or promise thereof) e.g. created
// via the `fetch()` JS API.
export async function compileStreaming(source) {
  const builtins = {builtins: ['js-string'], importedStringConstants: ''};
  return new CompiledApp(
      await _compileStreaming(source, builtins), builtins);
}

// Compiles a dart2wasm-generated wasm module from `bytes` which is then
// instantiable via the `instantiate` method.
export async function compile(bytes) {
  const builtins = {builtins: ['js-string'], importedStringConstants: ''};
  return new CompiledApp(await WebAssembly.compile(bytes, builtins), builtins);
}

let _isCompileStreamingSupported;
async function _compileStreaming(source, builtins) {
  _isCompileStreamingSupported ??= WebAssembly.compileStreaming(
    new Response(
      new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,2,23,1,14,119,97,115,109,58,106,115,45,115,116,114,105,110,103,4,99,97,115,116,0,0]),
      {headers: {'Content-Type': 'application/wasm'}},
    ),
    builtins,
  ).then(() => false, (e) => e instanceof WebAssembly.CompileError);
  if (await _isCompileStreamingSupported) {
    return WebAssembly.compileStreaming(source, builtins);
  }
  return WebAssembly.compile(await (await source).arrayBuffer(), builtins);
}

class CompiledApp {
  constructor(module, builtins) {
    this.module = module;
    this.builtins = builtins;
  }

  // The second argument is an options object containing:
  // `loadDeferredModules` is a JS function that takes an array of module names
  //   matching wasm files produced by the dart2wasm compiler. It also takes a
  //   callback that should be invoked for each loaded module with 2 arguments:
  //   (1) the module name, (2) the loaded module in a format supported by
  //   `WebAssembly.compile` or `WebAssembly.compileStreaming`. The callback
  //   returns a Promise that resolves when the module is instantiated.
  //   loadDeferredModules should return a Promise that resolves when all the
  //   modules have been loaded and the callback promises have resolved.
  // `loadDeferredId` is a JS function that takes load ID produced by the
  //   compiler when the `use-load-ids` option is passed. Each load ID maps to
  //   one or more wasm files as specified in the emitted JSON file. It also
  //   takes a callback that should be invoked for each loaded module with 2
  //   arguments: (1) the module name, (2) the loaded module in a format
  //   supported by `WebAssembly.compile` or `WebAssembly.compileStreaming`.
  //   The callback returns a Promise that resolves when the module is
  //   instantiated.
  //   loadDeferredId should return a Promise that resolves when all the
  //   modules have been loaded and the callback promises have resolved.
  async instantiate(additionalImports, {loadDeferredModules, loadDeferredId} = {}) {
    let dartInstance;

    // Prints to the console
    function printToConsole(value) {
      if (typeof dartPrint == "function") {
        dartPrint(value);
        return;
      }
      if (typeof console == "object" && typeof console.log != "undefined") {
        console.log(value);
        return;
      }
      if (typeof print == "function") {
        print(value);
        return;
      }

      throw "Unable to print message: " + value;
    }

    // A special symbol attached to functions that wrap Dart functions.
    const jsWrappedDartFunctionSymbol = Symbol("JSWrappedDartFunction");

    function finalizeWrapper(dartFunction, wrapped) {
      wrapped.dartFunction = dartFunction;
      wrapped[jsWrappedDartFunctionSymbol] = true;
      return wrapped;
    }

    // Imports
    const dart2wasm = {
            AB: x0 => new Int16Array(x0),
      AC: (o, start, length) => new Uint8Array(o.buffer, o.byteOffset + start, length),
      AD: o => {
        if (o === null || o === undefined) return 0;
        if (typeof(o) === 'string') return 1;
        return 2;
      },
      AE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      AF: x0 => x0.touches,
      AG: (x0,x1) => x0.querySelectorAll(x1),
      AH: (x0,x1) => x0.writeText(x1),
      AI: x0 => x0.offsetWidth,
      AJ: x0 => x0.displayHeight,
      AK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      AL: (x0,x1) => { x0.playsInline = x1 },
      AM: (x0,x1,x2) => x0.set(x1,x2),
      AN: x0 => x0.x,
      AO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      B: s => printToConsole(s),
      BB: x0 => new Uint16Array(x0),
      BC: (o, start, length) => new Int8Array(o.buffer, o.byteOffset + start, length),
      BD: x0 => x0.tabIndex,
      BE: x0 => x0.matches,
      BF: x0 => x0.pressure,
      BG: (x0,x1) => x0.requestAnimationFrame(x1),
      BH: x0 => x0.unlock(),
      BI: x0 => x0.stopPropagation(),
      BJ: x0 => x0.displayWidth,
      BK: (x0,x1,x2,x3) => x0.removeEventListener(x1,x2,x3),
      BL: (x0,x1) => { x0.pointerEvents = x1 },
      BM: (x0,x1) => x0.querySelector(x1),
      BN: x0 => x0.cornerPoints,
      BO: (x0,x1) => ({createScript: x0,createScriptURL: x1}),
      C: Function.prototype.call.bind(Number.prototype.toString),
      CB: x0 => new Int32Array(x0),
      CC: (x0,x1) => x0.querySelector(x1),
      CD: (x0,x1) => x0.contains(x1),
      CE: (x0,x1) => x0.matchMedia(x1),
      CF: x0 => x0.tiltY,
      CG: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      CH: (x0,x1) => x0.lock(x1),
      CI: x0 => x0.disabled,
      CJ: x0 => x0.duration,
      CK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      CL: (x0,x1) => { x0.transformOrigin = x1 },
      CM: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      CN: x0 => x0.nextSibling,
      CO: (x0,x1,x2) => x0.createPolicy(x1,x2),
      D: Function.prototype.call.bind(BigInt.prototype.toString),
      DB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      DC: (x0,x1) => x0.item(x1),
      DD: x0 => x0.activeElement,
      DE: x0 => x0.matches,
      DF: x0 => x0.tiltX,
      DG: x0 => x0.now(),
      DH: x0 => x0.orientation,
      DI: (x0,x1) => { x0.min = x1 },
      DJ: (x0,x1) => ({frameIndex: x0,completeFramesOnly: x1}),
      DK: (o, t) => typeof o === t,
      DL: (x0,x1) => { x0.objectFit = x1 },
      DM: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      DN: (x0,x1) => x0.debug(x1),
      DO: (x0,x1) => x0.createScriptURL(x1),
      E: (exn) => {
        let stackString = exn.toString();
        let frames = stackString.split('\n');
        let drop = 4;
        if (frames[0].startsWith('Error')) {
            drop += 1;
        }
        return frames.slice(drop).join('\n');
      },
      EB: x0 => new Uint32Array(x0),
      EC: x0 => x0.length,
      ED: x0 => x0.parentNode,
      EE: o => typeof o === 'function' && o[jsWrappedDartFunctionSymbol] === true,
      EF: x0 => x0.pointerType,
      EG: x0 => x0.performance,
      EH: (x0,x1) => x0.querySelector(x1),
      EI: (x0,x1) => { x0.max = x1 },
      EJ: (x0,x1) => x0.decode(x1),
      EK: x0 => x0.data,
      EL: (x0,x1) => { x0.width = x1 },
      EM: (x0,x1) => x0.appendChild(x1),
      EN: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      EO: (x0,x1,x2) => x0.createScript(x1,x2),
      F: () => new Error().stack,
      FB: x0 => new Float32Array(x0),
      FC: (x0,x1) => x0.querySelectorAll(x1),
      FD: x0 => x0.tagName,
      FE: f => f.dartFunction,
      FF: x0 => x0.pointerId,
      FG: (d, digits) => d.toFixed(digits),
      FH: (x0,x1) => { x0.title = x1 },
      FI: (x0,x1) => { x0.disabled = x1 },
      FJ: x0 => x0.image,
      FK: (x0,x1,x2) => x0.close(x1,x2),
      FL: (x0,x1) => { x0.height = x1 },
      FM: x0 => x0.head,
      FN: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      FO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      G: s => JSON.stringify(s),
      GB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      GC: (x0,x1) => x0.getAttribute(x1),
      GD: x0 => x0.target,
      GE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      GF: x0 => x0.getCoalescedEvents(),
      GG: x0 => x0.maxHeight,
      GH: (x0,x1) => x0.vibrate(x1),
      GI: (x0,x1) => { x0.scrollLeft = x1 },
      GJ: x0 => x0.close(),
      GK: (x0,x1) => x0.close(x1),
      GL: x0 => x0.getSupportedConstraints(),
      GM: (x0,x1) => { x0.onerror = x1 },
      GN: (x0,x1) => ({next: x0,error: x1}),
      GO: (o, p) => delete o[p],
      H: Function.prototype.call.bind(Number.prototype.toString),
      HB: x0 => new Float64Array(x0),
      HC: x0 => x0.remove(),
      HD: x0 => x0.clientY,
      HE: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      HF: s => s.trimLeft(),
      HG: x0 => x0.maxWidth,
      HH: x0 => x0.arrayBuffer(),
      HI: (x0,x1) => { x0.spellcheck = x1 },
      HJ: (x0,x1,x2,x3,x4) => ({type: x0,data: x1,premultiplyAlpha: x2,colorSpaceConversion: x3,preferAnimation: x4}),
      HK: x0 => x0.close(),
      HL: x0 => ({ideal: x0}),
      HM: (x0,x1) => x0.removeChild(x1),
      HN: (x0,x1) => globalThis.firebase_messaging.onRegistered(x0,x1),
      HO: (o, p, v) => o[p] = v,
      I: Function.prototype.call.bind(String.prototype.indexOf),
      IB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF64ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      IC: (x0,x1) => x0.appendChild(x1),
      ID: x0 => x0.clientX,
      IE: (p, s, f) => p.then(s, (e) => f(e, e === undefined)),
      IF: (x0,x1) => x0[x1],
      IG: x0 => x0.minHeight,
      IH: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof ArrayBuffer) return 1;
        if (globalThis.SharedArrayBuffer !== undefined &&
            o instanceof SharedArrayBuffer) {
          return 2;
        }
        return 3;
      },
      II: (x0,x1) => { x0.disabled = x1 },
      IJ: x0 => new window.ImageDecoder(x0),
      IK: (x0,x1) => x0.send(x1),
      IL: (x0,x1,x2) => ({width: x0,height: x1,deviceId: x2}),
      IM: (x0,x1) => { x0.onload = x1 },
      IN: x0 => x0.link,
      IO: (x0,x1) => { x0.text = x1 },
      J: (s, p, i) => s.lastIndexOf(p, i),
      JB: x0 => new ArrayBuffer(x0),
      JC: (x0,x1) => x0.append(x1),
      JD: (x0,x1,x2) => x0.addEventListener(x1,x2),
      JE: (o, i) => o[i],
      JF: x0 => x0.index,
      JG: x0 => x0.minWidth,
      JH: x0 => x0.status,
      JI: x0 => x0.onLine,
      JJ: x0 => x0.name,
      JK: x0 => x0.readyState,
      JL: x0 => ({video: x0}),
      JM: (x0,x1) => { x0.src = x1 },
      JN: x0 => x0.analyticsLabel,
      JO: (x0,x1) => { x0.text = x1 },
      K: (exn) => {
        if (exn instanceof Error) {
          return exn.stack;
        } else {
          return null;
        }
      },
      KB: (x0,x1,x2) => new Uint8Array(x0,x1,x2),
      KC: (x0,x1,x2,x3) => x0.setProperty(x1,x2,x3),
      KD: (x0,x1,x2) => x0.setAttribute(x1,x2),
      KE: o => o.length,
      KF: s => s.toUpperCase(),
      KG: (x0,x1) => x0.removeProperty(x1),
      KH: (x0,x1) => x0.fetch(x1),
      KI: x0 => x0.navigator,
      KJ: x0 => x0.repetitionCount,
      KK: (x0,x1) => { x0.binaryType = x1 },
      KL: (x0,x1) => ({width: x0,height: x1}),
      KM: (x0,x1) => { x0.crossOrigin = x1 },
      KN: x0 => x0.image,
      KO: x0 => x0.trustedTypes,
      L: o => o === undefined,
      LB: (x0,x1,x2) => new DataView(x0,x1,x2),
      LC: x0 => x0.style,
      LD: (x0,x1) => x0.closest(x1),
      LE: o => {
        if (o === undefined) return 1;
        var type = typeof o;
        if (type === 'boolean') return 2;
        if (type === 'number') return 3;
        if (type === 'string') return 4;
        if (o instanceof Array) return 5;
        if (ArrayBuffer.isView(o)) {
          if (o instanceof Int8Array) return 6;
          if (o instanceof Uint8Array) return 7;
          if (o instanceof Uint8ClampedArray) return 8;
          if (o instanceof Int16Array) return 9;
          if (o instanceof Uint16Array) return 10;
          if (o instanceof Int32Array) return 11;
          if (o instanceof Uint32Array) return 12;
          if (o instanceof Float32Array) return 13;
          if (o instanceof Float64Array) return 14;
          if (o instanceof DataView) return 15;
        }
        if (o instanceof ArrayBuffer) return 16;
        // Feature check for `SharedArrayBuffer` before doing a type-check.
        if (globalThis.SharedArrayBuffer !== undefined &&
            o instanceof SharedArrayBuffer) {
            return 17;
        }
        if (o instanceof Promise) return 18;
        return 19;
      },
      LF: x0 => x0.pop(),
      LG: (x0,x1) => x0.add(x1),
      LH: x0 => x0.content,
      LI: () => globalThis.window,
      LJ: x0 => x0.frameCount,
      LK: x0 => new BroadcastChannel(x0),
      LL: (x0,x1,x2) => ({width: x0,height: x1,facingMode: x2}),
      LM: (x0,x1) => { x0.lang = x1 },
      LN: x0 => x0.body,
      LO: () => globalThis.console,
      M: o => String(o),
      MB: (o, p) => o[p],
      MC: x0 => x0.debugShowSemanticsNodes,
      MD: (ms, c) =>
      setTimeout(() => dartInstance.exports.$invokeCallback(c),ms),
      ME: x0 => x0.language,
      MF: x0 => x0.flags,
      MG: x0 => x0.data,
      MH: x0 => x0.document,
      MI: x0 => new WeakRef(x0),
      MJ: x0 => x0.selectedTrack,
      MK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      ML: (x0,x1) => x0.getUserMedia(x1),
      MM: (x0,x1) => { x0.type = x1 },
      MN: x0 => x0.title,
      MO: x0 => x0.trustedTypes,
      N: (c) =>
      queueMicrotask(() => dartInstance.exports.$invokeCallback(c)),
      NB: (o) => new DataView(o.buffer, o.byteOffset, o.byteLength),
      NC: o => o,
      ND: (handle) => clearTimeout(handle),
      NE: (x0,x1,x2,x3) => x0.register(x1,x2,x3),
      NF: (a, s) => a.join(s),
      NG: (x0,x1) => x0.removeAttribute(x1),
      NH: () => typeof dartUseDateNowForTicks !== "undefined",
      NI: x0 => x0.deref(),
      NJ: x0 => x0.completed,
      NK: x0 => x0.close(),
      NL: x0 => x0.deviceId,
      NM: (x0,x1) => { x0.defer = x1 },
      NN: x0 => x0.fcmOptions,
      NO: (o) => Array.isArray(o) || o instanceof Array,
      O: (x0,x1) => x0.didCreateEngineInitializer(x1),
      OB: Function.prototype.call.bind(Object.getOwnPropertyDescriptor(DataView.prototype, 'byteLength').get),
      OC: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'boolean') return 1;
        return 2;
      },
      OD: x0 => x0.maxTouchPoints,
      OE: () => globalThis.window.FinalizationRegistry,
      OF: (x0,x1) => x0.error(x1),
      OG: (x0,x1) => { x0.value = x1 },
      OH: () => Date.now(),
      OI: () => globalThis.WeakRef,
      OJ: x0 => x0.ready,
      OK: (x0,x1) => x0.postMessage(x1),
      OL: x0 => x0.getCapabilities(),
      OM: (x0,x1) => { x0.async = x1 },
      ON: x0 => x0.notification,
      OO: x0 => x0.extraAssets,
      P: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      PB: o => o.byteOffset,
      PC: (x0,x1) => x0.warn(x1),
      PD: x0 => x0.platform,
      PE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      PF: () => globalThis.console,
      PG: (x0,x1) => { x0.value = x1 },
      PH: () => 1000 * performance.now(),
      PI: (o, offsetInBytes, lengthInBytes) => {
        var dst = new ArrayBuffer(lengthInBytes);
        new Uint8Array(dst).set(new Uint8Array(o, offsetInBytes, lengthInBytes));
        return new DataView(dst);
      },
      PJ: x0 => x0.tracks,
      PK: (x0,x1) => { x0.onmessage = x1 },
      PL: () => ({}),
      PM: (x0,x1) => { x0.id = x1 },
      PN: x0 => x0.messageId,
      PO: x0 => x0.fontManifest,
      Q: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      QB: o => o.buffer,
      QC: x0 => x0.console,
      QD: s => new Date(s * 1000).getTimezoneOffset() * 60,
      QE: x0 => new window.FinalizationRegistry(x0),
      QF: s => s.trimRight(),
      QG: x0 => x0.value,
      QH: x0 => new Uint8Array(x0),
      QI: (a, s, e) => a.slice(s, e),
      QJ: () => globalThis.window.ImageDecoder,
      QK: x0 => x0.input,
      QL: (x0,x1) => x0.applyConstraints(x1),
      QM: x0 => x0.videoHeight,
      QN: x0 => x0.from,
      QO: x0 => x0.assetManifest,
      R: (x0,x1) => ({initializeEngine: x0,autoStart: x1}),
      RB: Function.prototype.call.bind(DataView.prototype.getUint8),
      RC: () => globalThis.window,
      RD: Date.now,
      RE: (x0,x1) => x0.unregister(x1),
      RF: x0 => x0.blur(),
      RG: x0 => x0.selectionDirection,
      RH: (x0,x1,x2) => x0.slice(x1,x2),
      RI: (a, i) => a.splice(i, 1),
      RJ: (x0,x1) => x0.getRandomValues(x1),
      RK: (x0,x1,x2,x3,x4,x5,x6,x7,x8,x9) => x0.drawImage(x1,x2,x3,x4,x5,x6,x7,x8,x9),
      RL: (x0,x1) => { x0.whiteBalanceMode = x1 },
      RM: x0 => x0.videoWidth,
      RN: x0 => x0.collapseKey,
      RO: x0 => x0.buildConfig,
      S: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      SB: (b, o) => new DataView(b, o),
      SC: (o, c) => o instanceof c,
      SD: (x0,x1) => x0.contains(x1),
      SE: x0 => x0.preventDefault(),
      SF: x0 => x0.button,
      SG: x0 => x0.selectionStart,
      SH: (x0,x1) => x0.decode(x1),
      SI: a => a.pop(),
      SJ: () => globalThis.crypto,
      SK: (x0,x1) => x0.getContext(x1),
      SL: x0 => x0.whiteBalanceMode,
      SM: x0 => x0.stream,
      SN: x0 => x0.data,
      SO: x0 => x0.length,
      T: x0 => new Promise(x0),
      TB: (b, o, l) => new DataView(b, o, l),
      TC: (x0,x1) => x0.exec(x1),
      TD: (decoder, codeUnits) => decoder.decode(codeUnits),
      TE: x0 => x0.parent,
      TF: (x0,x1) => x0.prepend(x1),
      TG: x0 => x0.selectionEnd,
      TH: (x0,x1) => x0.adoptText(x1),
      TI: (o, p) => p in o,
      TJ: l => new DataView(new ArrayBuffer(l)),
      TK: (x0,x1) => { x0.height = x1 },
      TL: (x0,x1) => { x0.exposureMode = x1 },
      TM: x0 => x0.play(),
      TN: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      TO: x0 => x0.getReader(),
      U: (x0,x1,x2) => x0.call(x1,x2),
      UB: Function.prototype.call.bind(DataView.prototype.getFloat64),
      UC: x0 => x0.length,
      UD: () => new TextDecoder("utf-8", {fatal: true}),
      UE: x0 => x0.timeStamp,
      UF: x0 => x0.parentElement,
      UG: x0 => x0.value,
      UH: x0 => x0.first(),
      UI: x0 => x0.groups,
      UJ: x0 => ({type: x0}),
      UK: (x0,x1) => { x0.width = x1 },
      UL: x0 => x0.exposureMode,
      UM: x0 => x0.paused,
      UN: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      UO: x0 => x0.value,
      V: (constructor, args) => {
        const factoryFunction = constructor.bind.apply(
            constructor, [null, ...args]);
        return new factoryFunction();
      },
      VB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float64Array) return 1;
        return 2;
      },
      VC: (x0,x1) => { x0.lastIndex = x1 },
      VD: () => new TextDecoder("utf-8", {fatal: false}),
      VE: (x0,x1) => x0.hasAttribute(x1),
      VF: x0 => x0.innerHeight,
      VG: x0 => x0.selectionDirection,
      VH: x0 => x0.next(),
      VI: () => {
        return typeof process != "undefined" &&
               Object.prototype.toString.call(process) == "[object process]" &&
               process.platform == "win32"
      },
      VJ: (x0,x1) => new Blob(x0,x1),
      VK: (x0,x1) => x0.transferFromImageBitmap(x1),
      VL: (x0,x1) => { x0.focusMode = x1 },
      VM: (x0,x1,x2,x3) => x0.drawImage(x1,x2,x3),
      VN: (x0,x1) => globalThis.firebase_messaging.onMessage(x0,x1),
      VO: x0 => x0.done,
      W: x0 => new Array(x0),
      WB: Function.prototype.call.bind(DataView.prototype.setFloat64),
      WC: (s, m) => {
        try {
          return new RegExp(s, m);
        } catch (e) {
          return String(e);
        }
      },
      WD: (a, i, v) => a[i] = v,
      WE: x0 => x0.type,
      WF: x0 => x0.innerWidth,
      WG: x0 => x0.selectionStart,
      WH: x0 => x0.current(),
      WI: () => {
        // On browsers return `globalThis.location.href`
        if (globalThis.location != null) {
          return globalThis.location.href;
        }
        return null;
      },
      WJ: x0 => globalThis.URL.createObjectURL(x0),
      WK: x0 => x0.rasterEndMilliseconds,
      WL: x0 => x0.focusMode,
      WM: (x0,x1,x2,x3,x4) => x0.getImageData(x1,x2,x3,x4),
      WN: x0 => globalThis.firebase_messaging.getMessaging(x0),
      WO: x0 => x0.read(),
      X: o => [o],
      XB: (t, s) => t.set(s),
      XC: o => o instanceof RegExp,
      XD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI8ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      XE: (x0,x1) => x0.getModifierState(x1),
      XF: x0 => x0.height,
      XG: x0 => x0.selectionEnd,
      XH: (x0,x1) => new Intl.v8BreakIterator(x0,x1),
      XI: () => new AbortController(),
      XJ: (x0,x1) => x0.append(x1),
      XK: x0 => x0.rasterStartMilliseconds,
      XL: x0 => x0.enumerateDevices(),
      XM: (x0,x1,x2) => x0.readBarcodes(x1,x2),
      XN: x0 => globalThis.firebase_core.getApp(x0),
      XO: x0 => x0.body,
      Y: (o0, o1) => [o0, o1],
      YB: Function.prototype.call.bind(DataView.prototype.setFloat32),
      YC: (string, times) => string.repeat(times),
      YD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI32ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      YE: x0 => x0.buttons,
      YF: x0 => x0.width,
      YG: (x0,x1) => { x0.name = x1 },
      YH: x0 => x0.v8BreakIterator,
      YI: (x0,x1,x2,x3,x4,x5) => ({method: x0,headers: x1,body: x2,credentials: x3,redirect: x4,signal: x5}),
      YJ: x0 => x0.click(),
      YK: x0 => x0.imageBitmaps,
      YL: x0 => x0.deviceId,
      YM: x0 => x0.text,
      YN: () => globalThis.firebase_core.getApp(),
      YO: (x0,x1) => new OffscreenCanvas(x0,x1),
      Z: (o0, o1, o2) => [o0, o1, o2],
      ZB: Function.prototype.call.bind(DataView.prototype.getFloat32),
      ZC: x0 => x0.dotAll,
      ZD: (s) => +s,
      ZE: x0 => x0.ctrlKey,
      ZF: x0 => x0.clientHeight,
      ZG: (x0,x1) => { x0.placeholder = x1 },
      ZH: () => globalThis.Intl,
      ZI: (x0,x1) => globalThis.fetch(x0,x1),
      ZJ: x0 => x0.remove(),
      ZK: x0 => x0.canvasKitMaximumSurfaces,
      ZL: x0 => x0.kind,
      ZM: x0 => x0.format,
      ZN: () => globalThis.Notification.permission,
      ZO: x0 => x0.assetBase,
      a: (o0, o1, o2, o3) => [o0, o1, o2, o3],
      aB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float32Array) return 1;
        return 2;
      },
      aC: x0 => x0.unicode,
      aD: s => {
        if (!/^\s*[+-]?(?:Infinity|NaN|(?:\.\d+|\d+(?:\.\d*)?)(?:[eE][+-]?\d+)?)\s*$/.test(s)) {
          return NaN;
        }
        return parseFloat(s);
      },
      aE: x0 => x0.getBoundingClientRect(),
      aF: x0 => x0.clientWidth,
      aG: (x0,x1) => { x0.autocomplete = x1 },
      aH: (x0,x1) => x0.segment(x1),
      aI: (x0,x1) => x0.get(x1),
      aJ: x0 => globalThis.URL.revokeObjectURL(x0),
      aK: x0 => x0.hostElement,
      aL: x0 => x0.mediaDevices,
      aM: x0 => x0.bytes,
      aN: x0 => x0.message,
      aO: x0 => x0.loader,
      b: (x0,x1,x2) => { x0[x1] = x2 },
      bB: Function.prototype.call.bind(DataView.prototype.getUint32),
      bC: x0 => x0.ignoreCase,
      bD: s => s.trim(),
      bE: x0 => x0.y,
      bF: x0 => x0.isConnected,
      bG: (x0,x1) => { x0.type = x1 },
      bH: x0 => x0.index,
      bI: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2) { return wasmFunction(f,arguments.length,x0,x1,x2) }),
      bJ: x0 => x0.body,
      bK: x0 => x0.location,
      bL: x0 => x0.facingMode,
      bM: x0 => x0.y,
      bN: x0 => x0.code,
      bO: () => globalThis._flutter,
      c: o => o,
      cB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint32Array) return 1;
        return 2;
      },
      cC: x0 => x0.multiline,
      cD: x0 => x0.classList,
      cE: x0 => x0.x,
      cF: x0 => x0.head,
      cG: (x0,x1) => { x0.name = x1 },
      cH: x0 => x0.next(),
      cI: (x0,x1) => x0.forEach(x1),
      cJ: () => globalThis.document,
      cK: (x0,x1) => x0.getModifierState(x1),
      cL: x0 => x0.mediaDevices,
      cM: x0 => x0.x,
      cN: () => globalThis.Notification.requestPermission(),
      d: (o, p) => o[p],
      dB: Function.prototype.call.bind(DataView.prototype.getInt32),
      dC: (string, token) => string.split(token),
      dD: x0 => x0.relatedTarget,
      dE: x0 => x0.top,
      dF: (x0,x1) => { x0.content = x1 },
      dG: (x0,x1) => { x0.placeholder = x1 },
      dH: x0 => x0.value,
      dI: x0 => x0.name,
      dJ: (x0,x1) => { x0.display = x1 },
      dK: x0 => x0.metaKey,
      dL: () => globalThis.BarcodeDetector.getSupportedFormats(),
      dM: x0 => x0.bottomLeft,
      dN: (x0,x1) => globalThis.firebase_messaging.register(x0,x1),
      e: () => globalThis,
      eB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int32Array) return 1;
        return 2;
      },
      eC: o => o instanceof Array,
      eD: x0 => x0.hasFocus(),
      eE: x0 => x0.left,
      eF: (x0,x1) => { x0.name = x1 },
      eG: (x0,x1) => { x0.scrollTop = x1 },
      eH: x0 => x0.done,
      eI: x0 => x0.statusText,
      eJ: x0 => x0.style,
      eK: x0 => x0.altKey,
      eL: (x0,x1) => x0.call(x1),
      eM: x0 => x0.bottomRight,
      eN: (x0,x1) => x0.register(x1),
      f: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      fB: o => o instanceof Uint16Array,
      fC: (a, i) => a[i],
      fD: x0 => x0.shiftKey,
      fE: x0 => x0.scrollTop,
      fF: (x0,x1) => x0.removeChild(x1),
      fG: (x0,x1,x2) => x0.setSelectionRange(x1,x2),
      fH: (o, m, a) => o[m].apply(o, a),
      fI: x0 => x0.url,
      fJ: (x0,x1) => { x0.download = x1 },
      fK: x0 => x0.ctrlKey,
      fL: x0 => x0.reset,
      fM: x0 => x0.topRight,
      fN: (x0,x1) => ({vapidKey: x0,serviceWorkerRegistration: x1}),
      g: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      gB: Function.prototype.call.bind(DataView.prototype.getUint16),
      gC: a => a.length,
      gD: x0 => x0.body,
      gE: x0 => x0.offsetTop,
      gF: x0 => x0.firstChild,
      gG: (x0,x1,x2) => x0.setSelectionRange(x1,x2),
      gH: x0 => x0.iterator,
      gI: x0 => x0.status,
      gJ: (x0,x1) => { x0.href = x1 },
      gK: x0 => x0.isComposing,
      gL: x0 => x0.stopContinuousDecode,
      gM: x0 => x0.topLeft,
      gN: x0 => x0.serviceWorker,
      h: (x0,x1) => ({addView: x0,removeView: x1}),
      hB: o => o instanceof Int16Array,
      hC: (x0,x1) => x0.test(x1),
      hD: x0 => x0.visibilityState,
      hE: x0 => x0.scrollLeft,
      hF: x0 => x0.viewConstraints,
      hG: s => {
        if (/[[\]{}()*+?.\\^$|]/.test(s)) {
            s = s.replace(/[[\]{}()*+?.\\^$|]/g, '\\$&');
        }
        return s;
      },
      hH: () => globalThis.Symbol,
      hI: x0 => x0.getReader(),
      hJ: (x0,x1) => x0.createElement(x1),
      hK: x0 => x0.code,
      hL: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      hM: x0 => x0.position,
      hN: (x0,x1,x2) => globalThis.firebase_core.registerVersion(x0,x1,x2),
      i: (l, r) => l === r,
      iB: Function.prototype.call.bind(DataView.prototype.getInt16),
      iC: x0 => x0.userAgent,
      iD: (x0,x1,x2) => x0.removeEventListener(x1,x2),
      iE: x0 => x0.offsetLeft,
      iF: x0 => x0.hostElement,
      iG: x0 => x0.keyCode,
      iH: (x0,x1) => new Intl.Segmenter(x0,x1),
      iI: x0 => x0.read(),
      iJ: x0 => ({type: x0}),
      iK: x0 => x0.repeat,
      iL: (x0,x1,x2,x3) => x0.call(x1,x2,x3),
      iM: x0 => x0.isValid,
      iN: x0 => x0.sessionStorage,
      j: x0 => x0.random(),
      jB: o => o instanceof Uint8ClampedArray,
      jC: x0 => x0.navigator,
      jD: x0 => x0.disconnect(),
      jE: x0 => x0.offsetParent,
      jF: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      jG: (x0,x1) => x0.scrollIntoView(x1),
      jH: x0 => x0.Segmenter,
      jI: x0 => x0.value,
      jJ: (x0,x1,x2) => new File(x0,x1,x2),
      jK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      jL: x0 => x0.text,
      jM: (x0,x1,x2,x3) => ({formats: x0,tryHarder: x1,tryRotate: x2,tryInvert: x3}),
      jN: x0 => x0.measurementId,
      k: o => o,
      kB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint8Array) return 1;
        return 2;
      },
      kC: Function.prototype.call.bind(String.prototype.toLowerCase),
      kD: x0 => new Intl.Locale(x0),
      kE: x0 => x0.offsetY,
      kF: x0 => ({runApp: x0}),
      kG: x0 => x0.multiViewEnabled,
      kH: x0 => x0.buffer,
      kI: x0 => x0.done,
      kJ: (x0,x1) => ({files: x0,title: x1}),
      kK: x0 => x0.userAgent,
      kL: x0 => x0.barcodeFormat,
      kM: (x0,x1,x2) => ({tryHarder: x0,tryRotate: x1,tryInvert: x2}),
      kN: x0 => x0.appId,
      l: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'number') return 1;
        return 2;
      },
      lB: Function.prototype.call.bind(DataView.prototype.setInt32),
      lC: Object.is,
      lD: x0 => x0.region,
      lE: x0 => x0.offsetX,
      lF: Function.prototype.call.bind(DataView.prototype.getBigInt64),
      lG: (x0,x1) => x0.replaceWith(x1),
      lH: x0 => x0.wasmMemory,
      lI: x0 => x0.cancel(),
      lJ: (x0,x1) => x0.canShare(x1),
      lK: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      lL: x0 => x0.rawBytes,
      lM: () => globalThis.ZXingWASM,
      lN: x0 => x0.messagingSenderId,
      m: () => globalThis.Math,
      mB: Function.prototype.call.bind(DataView.prototype.setUint32),
      mC: x0 => x0.vendor,
      mD: x0 => x0.script,
      mE: (o, p, r) => o.replace(p, () => r),
      mF: Function.prototype.call.bind(DataView.prototype.setBigInt64),
      mG: (x0,x1) => { x0.className = x1 },
      mH: () => globalThis.window._flutter_skwasmInstance,
      mI: x0 => x0.body,
      mJ: (x0,x1) => x0.share(x1),
      mK: (x0,x1) => x0.key(x1),
      mL: x0 => x0.y,
      mM: (x0,x1) => { x0.height = x1 },
      mN: x0 => x0.authDomain,
      n: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      nB: Function.prototype.call.bind(DataView.prototype.setInt16),
      nC: (x0,x1) => x0.createTextNode(x1),
      nD: x0 => x0.language,
      nE: (o, p, r) => o.replaceAll(p, () => r),
      nF: (o, start, length) => new BigInt64Array(o.buffer, o.byteOffset + start, length),
      nG: (x0,x1) => { x0.tabIndex = x1 },
      nH: () => new TextDecoder(),
      nI: x0 => x0.headers,
      nJ: (x0,x1) => x0.getItem(x1),
      nK: x0 => x0.length,
      nL: x0 => x0.x,
      nM: (x0,x1) => { x0.width = x1 },
      nN: x0 => x0.projectId,
      o: b => !!b,
      oB: Function.prototype.call.bind(DataView.prototype.setUint16),
      oC: (x0,x1) => { x0.id = x1 },
      oD: x0 => x0.languages,
      oE: x0 => x0.deltaMode,
      oF: (x0,x1,x2,x3) => x0.pushState(x1,x2,x3),
      oG: (x0,x1) => { x0.action = x1 },
      oH: (map, o, v) => map.set(o, v),
      oI: x0 => x0.signal,
      oJ: x0 => x0.localStorage,
      oK: x0 => x0.getTracks(),
      oL: x0 => x0.resultPoints,
      oM: x0 => x0.height,
      oN: x0 => x0.name,
      p: () => globalThis.document,
      pB: Function.prototype.call.bind(DataView.prototype.setUint8),
      pC: (x0,x1) => { x0.nonce = x1 },
      pD: (x0,x1) => x0.observe(x1),
      pE: x0 => x0.deltaY,
      pF: x0 => x0.history,
      pG: (x0,x1) => { x0.method = x1 },
      pH: (map, o) => map.get(o),
      pI: x0 => x0.abort(),
      pJ: (x0,x1,x2,x3) => x0.replaceState(x1,x2,x3),
      pK: x0 => x0.stop(),
      pL: x0 => x0.message,
      pM: x0 => x0.width,
      pN: x0 => x0.name,
      q: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      qB: Function.prototype.call.bind(DataView.prototype.setInt8),
      qC: x0 => x0.nonce,
      qD: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      qE: x0 => x0.deltaX,
      qF: x0 => x0.search,
      qG: (x0,x1) => { x0.noValidate = x1 },
      qH: () => new WeakMap(),
      qI: x0 => x0.close(),
      qJ: x0 => x0.history,
      qK: (x0,x1) => { x0.transform = x1 },
      qL: x0 => x0.videoElement,
      qM: (x0,x1) => { x0.srcObject = x1 },
      qN: (x0,x1,x2,x3,x4,x5,x6,x7) => ({apiKey: x0,authDomain: x1,databaseURL: x2,projectId: x3,storageBucket: x4,messagingSenderId: x5,measurementId: x6,appId: x7}),
      r: (x0,x1) => x0.focus(x1),
      rB: Function.prototype.call.bind(DataView.prototype.getInt8),
      rC: () => globalThis.window.flutterConfiguration,
      rD: x0 => new ResizeObserver(x0),
      rE: x0 => x0.wheelDeltaY,
      rF: x0 => x0.location,
      rG: x0 => x0.click(),
      rH: x0 => x0.debugSkipFontRetryDelay,
      rI: x0 => x0.height,
      rJ: x0 => x0.href,
      rK: x0 => x0.getVideoTracks(),
      rL: x0 => x0.decodeContinuously,
      rM: x0 => ({willReadFrequently: x0}),
      rN: (x0,x1) => globalThis.firebase_core.initializeApp(x0,x1),
      s: () => ({}),
      sB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int8Array) return 1;
        return 2;
      },
      sC: (x0,x1) => x0.attachShadow(x1),
      sD: (x0,x1) => x0.getPropertyValue(x1),
      sE: x0 => x0.wheelDeltaX,
      sF: x0 => x0.pathname,
      sG: (x0,x1) => x0.getElementsByClassName(x1),
      sH: (x0,x1,x2) => x0.set(x1,x2),
      sI: x0 => x0.width,
      sJ: x0 => x0.location,
      sK: x0 => x0.getSettings(),
      sL: (x0,x1) => new ZXing.BrowserMultiFormatReader(x0,x1),
      sM: (x0,x1,x2) => x0.getContext(x1,x2),
      sN: x0 => globalThis.firebase_core.initializeApp(x0),
      t: (o, p, v) => o[p] = v,
      tB: (o, start, length) => new Float64Array(o.buffer, o.byteOffset + start, length),
      tC: (x0,x1) => x0.createElement(x1),
      tD: x0 => globalThis.parseFloat(x0),
      tE: x0 => x0.bottom,
      tF: (x0,x1,x2,x3) => x0.replaceState(x1,x2,x3),
      tG: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmF32ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      tH: x0 => x0.fontFallbackBaseUrl,
      tI: (x0,x1,x2,x3,x4,x5) => x0.createImageBitmap(x1,x2,x3,x4,x5),
      tJ: (x0,x1) => x0.removeItem(x1),
      tK: x0 => x0.facingMode,
      tL: (x0,x1) => ({width: x0,height: x1}),
      tM: () => new BarcodeDetector(),
      tN: x0 => x0.storageBucket,
      u: () => [],
      uB: (o, start, length) => new Float32Array(o.buffer, o.byteOffset + start, length),
      uC: x0 => x0.scale,
      uD: (x0,x1) => x0.getComputedStyle(x1),
      uE: x0 => x0.right,
      uF: o => {
        const proto = Object.getPrototypeOf(o);
        return proto === Object.prototype || proto === null;
      },
      uG: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmF64ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      uH: (handle) => clearInterval(handle),
      uI: (x0,x1) => x0.createImageBitmap(x1),
      uJ: (x0,x1,x2) => x0.setItem(x1,x2),
      uK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      uL: (x0,x1,x2) => ({width: x0,height: x1,facingMode: x2}),
      uM: x0 => ({formats: x0}),
      uN: x0 => x0.databaseURL,
      v: (a, i) => a.push(i),
      vB: (o, start, length) => new Uint32Array(o.buffer, o.byteOffset + start, length),
      vC: x0 => x0.visualViewport,
      vD: x0 => x0.documentElement,
      vE: x0 => x0.clientY,
      vF: o => Object.keys(o),
      vG: (x0,x1) => x0.dispatchEvent(x1),
      vH: (ms, c) =>
      setInterval(() => dartInstance.exports.$invokeCallback(c), ms),
      vI: x0 => new Blob(x0),
      vJ: () => new Array(),
      vK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      vL: x0 => x0.facingMode,
      vM: x0 => new BarcodeDetector(x0),
      vN: x0 => x0.apiKey,
      w: x0 => new Int8Array(x0),
      wB: (o, start, length) => new Int32Array(o.buffer, o.byteOffset + start, length),
      wC: x0 => x0.devicePixelRatio,
      wD: x0 => x0.computedStyleMap(),
      wE: x0 => x0.clientX,
      wF: x0 => x0.state,
      wG: (x0,x1) => x0.createEvent(x1),
      wH: () => Date.now(),
      wI: x0 => x0.close(),
      wJ: (x0,x1) => new WebSocket(x0,x1),
      wK: (x0,x1) => { x0.onpause = x1 },
      wL: x0 => x0.height,
      wM: (x0,x1) => x0.detect(x1),
      wN: x0 => x0.options,
      x: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI8ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      xB: (o, start, length) => new Uint16Array(o.buffer, o.byteOffset + start, length),
      xC: x0 => x0.height,
      xD: (x0,x1) => x0.get(x1),
      xE: x0 => x0.changedTouches,
      xF: x0 => x0.hash,
      xG: (x0,x1,x2,x3) => x0.initEvent(x1,x2,x3),
      xH: (x0,x1,x2) => x0.insertBefore(x1,x2),
      xI: x0 => x0.naturalHeight,
      xJ: x0 => x0.reason,
      xK: (x0,x1) => { x0.onplay = x1 },
      xL: x0 => x0.width,
      xM: x0 => x0.rawValue,
      xN: () => globalThis.firebase_core.SDK_VERSION,
      y: x0 => new Uint8Array(x0),
      yB: (o, start, length) => new Int16Array(o.buffer, o.byteOffset + start, length),
      yC: x0 => x0.width,
      yD: (o, p) => p in o,
      yE: x0 => x0.key,
      yF: x0 => x0.state,
      yG: x0 => x0.readText(),
      yH: x0 => x0.id,
      yI: x0 => x0.naturalWidth,
      yJ: x0 => x0.code,
      yK: (x0,x1) => { x0.controls = x1 },
      yL: x0 => x0.attachStreamToVideo,
      yM: x0 => x0.format,
      yN: (x0,x1) => x0.debug(x1),
      z: x0 => new Uint8ClampedArray(x0),
      zB: (o, start, length) => new Uint8ClampedArray(o.buffer, o.byteOffset + start, length),
      zC: x0 => x0.screen,
      zD: (x0,x1) => { x0.textContent = x1 },
      zE: x0 => x0.identifier,
      zF: (x0,x1) => x0.go(x1),
      zG: x0 => x0.clipboard,
      zH: x0 => x0.offsetHeight,
      zI: (x0,x1) => { x0.src = x1 },
      zJ: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      zK: (x0,x1) => { x0.muted = x1 },
      zL: () => new Map(),
      zM: x0 => x0.y,
      zN: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),

    };

    const baseImports = {
      _: dart2wasm,
      Math: Math,
      Date: Date,
      Object: Object,
      Array: Array,
      Reflect: Reflect,
      WebAssembly: {
        JSTag: WebAssembly.JSTag,
      },
      "": new Proxy({}, { get(_, prop) { return prop; } }),

    };

    

    dartInstance = await WebAssembly.instantiate(this.module, {
      ...baseImports,
      ...additionalImports,
      
    });

    return new InstantiatedApp(this, dartInstance);
  }
}

class InstantiatedApp {
  constructor(compiledApp, instantiatedModule) {
    this.compiledApp = compiledApp;
    this.instantiatedModule = instantiatedModule;
  }

  // Call the main function with the given arguments.
  invokeMain(...args) {
    this.instantiatedModule.exports.$invokeMain(args);
  }
}
