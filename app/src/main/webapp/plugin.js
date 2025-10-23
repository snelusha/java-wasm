"use strict";
let $rt_seed = 2463534242,
  $rt_nextId = () => {
    let x = $rt_seed;
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    $rt_seed = x;
    return x;
  },
  $rt_eraseClinit = (target) => (target.$clinit = () => {}),
  $dbg_class = (obj) => {
    let cls = obj.constructor;
    let arrayDegree = 0;
    while (cls.$meta && cls.$meta.item) {
      ++arrayDegree;
      cls = cls.$meta.item;
    }
    let clsName = "";
    if (cls.$meta.primitive) {
      clsName = cls.$meta.name;
    } else {
      clsName = cls.$meta ? cls.$meta.name || "a/" + cls.name : "@" + cls.name;
    }
    while (arrayDegree-- > 0) {
      clsName += "[]";
    }
    return clsName;
  },
  $rt_classWithoutFields = (superclass) => {
    if (superclass === 0) {
      return function () {};
    }
    if (superclass === void 0) {
      superclass = $rt_objcls();
    }
    return function () {
      superclass.call(this);
    };
  },
  $rt_cls = (cls) => jl_Class_getClass(cls),
  $rt_objcls = () => jl_Object,
  $rt_callWithReceiver = (f) =>
    function () {
      return f.apply(
        null,
        [this].concat(Array.prototype.slice.call(arguments)),
      );
    },
  $rt_createcls = () => {
    return {
      $array: null,
      classObject: null,
      $meta: { supertypes: [], superclass: null },
    };
  },
  $rt_createPrimitiveCls = (name, binaryName) => {
    let cls = $rt_createcls();
    cls.$meta.primitive = true;
    cls.$meta.name = name;
    cls.$meta.binaryName = binaryName;
    cls.$meta.enum = false;
    cls.$meta.item = null;
    cls.$meta.simpleName = null;
    cls.$meta.declaringClass = null;
    cls.$meta.enclosingClass = null;
    return cls;
  },
  $rt_charcls = $rt_createPrimitiveCls("char", "C"),
  $rt_intcls = $rt_createPrimitiveCls("int", "I"),
  $rt_udiv = (a, b) => ((a >>> 0) / (b >>> 0)) >>> 0,
  $rt_umod = (a, b) => (a >>> 0) % (b >>> 0) >>> 0,
  $rt_ucmp = (a, b) => {
    a >>>= 0;
    b >>>= 0;
    return a < b ? -1 : a > b ? 1 : 0;
  },
  $rt_createArray = (cls, sz) => {
    let data = new Array(sz);
    data.fill(null);
    return new ($rt_arraycls(cls))(data);
  },
  $rt_createCharArray = (sz) => new $rt_charArrayCls(new Uint16Array(sz)),
  $rt_arraycls = (cls) => {
    let result = cls.$array;
    if (result === null) {
      function JavaArray(data) {
        $rt_objcls().call(this);
        this.data = data;
      }
      JavaArray.prototype = Object.create($rt_objcls().prototype);
      JavaArray.prototype.type = cls;
      JavaArray.prototype.constructor = JavaArray;
      JavaArray.prototype.toString = function () {
        let str = "[";
        for (let i = 0; i < this.data.length; ++i) {
          if (i > 0) {
            str += ", ";
          }
          str += this.data[i].toString();
        }
        str += "]";
        return str;
      };
      JavaArray.prototype.$clone = function () {
        let dataCopy;
        if ("slice" in this.data) {
          dataCopy = this.data.slice();
        } else {
          dataCopy = new this.data.constructor(this.data.length);
          for (let i = 0; i < dataCopy.length; ++i) {
            dataCopy[i] = this.data[i];
          }
        }
        return new ($rt_arraycls(this.type))(dataCopy);
      };
      let name = "[" + cls.$meta.binaryName;
      JavaArray.$meta = {
        item: cls,
        supertypes: [$rt_objcls()],
        primitive: false,
        superclass: $rt_objcls(),
        name: name,
        binaryName: name,
        enum: false,
        simpleName: null,
        declaringClass: null,
        enclosingClass: null,
      };
      JavaArray.classObject = null;
      JavaArray.$array = null;
      result = JavaArray;
      cls.$array = JavaArray;
    }
    return result;
  },
  $rt_stringPool_instance,
  $rt_stringPool = (strings) => {
    $rt_stringClassInit();
    $rt_stringPool_instance = new Array(strings.length);
    for (let i = 0; i < strings.length; ++i) {
      $rt_stringPool_instance[i] = $rt_intern($rt_str(strings[i]));
    }
  },
  $rt_s = (index) => $rt_stringPool_instance[index],
  $rt_charArrayToString = (array, offset, count) => {
    let result = "";
    let limit = offset + count;
    for (let i = offset; i < limit; i = (i + 1024) | 0) {
      let next = Math.min(limit, (i + 1024) | 0);
      result += String.fromCharCode.apply(null, array.subarray(i, next));
    }
    return result;
  },
  $rt_str = (str) => (str === null ? null : jl_String__init_2(str)),
  $rt_ustr = (str) => (str === null ? null : str.$nativeString),
  $rt_stringClassInit = () => (() => {})(),
  $rt_intern;
{
  $rt_intern = (str) => str;
}
let $rt_throw = (ex) => {
    throw $rt_exception(ex);
  },
  $rt_javaExceptionProp = Symbol("javaException"),
  $rt_exception = (ex) => {
    if (!ex.$jsException) {
      $rt_fillNativeException(ex);
    }
    return ex.$jsException;
  },
  $rt_fillNativeException = (ex) => {
    let javaCause = $rt_throwableCause(ex);
    let jsCause = javaCause !== null ? javaCause.$jsException : void 0;
    let cause = typeof jsCause === "object" ? { cause: jsCause } : void 0;
    let err = new JavaError("Java exception thrown", cause);
    if (typeof Error.captureStackTrace === "function") {
      Error.captureStackTrace(err);
    }
    err[$rt_javaExceptionProp] = ex;
    ex.$jsException = err;
    $rt_fillStack(err, ex);
  },
  $rt_fillStack = (err, ex) => {
    if (typeof $rt_decodeStack === "function" && err.stack) {
      let stack = $rt_decodeStack(err.stack);
      let javaStack = $rt_createArray($rt_stecls(), stack.length);
      let elem;
      let noStack = false;
      for (let i = 0; i < stack.length; ++i) {
        let element = stack[i];
        elem = $rt_createStackElement(
          $rt_str(element.className),
          $rt_str(element.methodName),
          $rt_str(element.fileName),
          element.lineNumber,
        );
        if (elem == null) {
          noStack = true;
          break;
        }
        javaStack.data[i] = elem;
      }
      if (!noStack) {
        $rt_setStack(ex, javaStack);
      }
    }
  },
  JavaError;
if (typeof Reflect === "object") {
  let defaultMessage = Symbol("defaultMessage");
  JavaError = function JavaError(message, cause) {
    let self = Reflect.construct(Error, [void 0, cause], JavaError);
    Object.setPrototypeOf(self, JavaError.prototype);
    self[defaultMessage] = message;
    return self;
  };
  JavaError.prototype = Object.create(Error.prototype, {
    constructor: { configurable: true, writable: true, value: JavaError },
    message: {
      get() {
        try {
          let javaException = this[$rt_javaExceptionProp];
          if (typeof javaException === "object") {
            let javaMessage = $rt_throwableMessage(javaException);
            if (typeof javaMessage === "object") {
              return javaMessage !== null ? javaMessage.toString() : null;
            }
          }
          return this[defaultMessage];
        } catch (e) {
          return (
            "Exception occurred trying to extract Java exception message: " + e
          );
        }
      },
    },
  });
} else {
  JavaError = Error;
}
let $rt_throwableMessage = (t) => jl_Throwable_getMessage(t),
  $rt_throwableCause = (t) => jl_Throwable_getCause(t),
  $rt_stecls = () => $rt_objcls(),
  $rt_createStackElement = (className, methodName, fileName, lineNumber) => {
    {
      return null;
    }
  },
  $rt_setStack = (e, stack) => {},
  $rt_createOutputFunction = (outputFunction) => {
    let buffer = "";
    return (msg) => {
      let index = 0;
      while (true) {
        let next = msg.indexOf("\n", index);
        if (next < 0) {
          break;
        }
        outputFunction(buffer + msg.substring(index, next));
        buffer = "";
        index = next + 1;
      }
      buffer += msg.substring(index);
    };
  },
  $rt_putStdout =
    typeof $rt_putStdoutCustom === "function"
      ? $rt_putStdoutCustom
      : typeof console === "object"
        ? $rt_createOutputFunction((msg) => console.info(msg))
        : () => {},
  $rt_packageData = null,
  $rt_packages = (data) => {
    let i = 0;
    let packages = new Array(data.length);
    for (let j = 0; j < data.length; ++j) {
      let prefixIndex = data[i++];
      let prefix = prefixIndex >= 0 ? packages[prefixIndex] : "";
      packages[j] = prefix + data[i++] + ".";
    }
    $rt_packageData = packages;
  },
  $rt_metadata = (data) => {
    let packages = $rt_packageData;
    let i = 0;
    while (i < data.length) {
      let cls = data[i++];
      cls.$meta = {};
      let m = cls.$meta;
      let className = data[i++];
      m.name = className !== 0 ? className : null;
      if (m.name !== null) {
        let packageIndex = data[i++];
        if (packageIndex >= 0) {
          m.name = packages[packageIndex] + m.name;
        }
      }
      m.binaryName = "L" + m.name + ";";
      let superclass = data[i++];
      m.superclass = superclass !== 0 ? superclass : null;
      m.supertypes = data[i++];
      if (m.superclass) {
        m.supertypes.push(m.superclass);
        cls.prototype = Object.create(m.superclass.prototype);
      } else {
        cls.prototype = {};
      }
      let flags = data[i++];
      m.enum = (flags & 8) !== 0;
      m.flags = flags;
      m.primitive = false;
      m.item = null;
      cls.prototype.constructor = cls;
      cls.classObject = null;
      m.accessLevel = data[i++];
      let innerClassInfo = data[i++];
      if (innerClassInfo === 0) {
        m.simpleName = null;
        m.declaringClass = null;
        m.enclosingClass = null;
      } else {
        let enclosingClass = innerClassInfo[0];
        m.enclosingClass = enclosingClass !== 0 ? enclosingClass : null;
        let declaringClass = innerClassInfo[1];
        m.declaringClass = declaringClass !== 0 ? declaringClass : null;
        let simpleName = innerClassInfo[2];
        m.simpleName = simpleName !== 0 ? simpleName : null;
      }
      let clinit = data[i++];
      cls.$clinit = clinit !== 0 ? clinit : function () {};
      let virtualMethods = data[i++];
      if (virtualMethods !== 0) {
        for (let j = 0; j < virtualMethods.length; j += 2) {
          let name = virtualMethods[j];
          let func = virtualMethods[j + 1];
          if (typeof name === "string") {
            name = [name];
          }
          for (let k = 0; k < name.length; ++k) {
            cls.prototype[name[k]] = func;
          }
        }
      }
      cls.$array = null;
    }
  };
function jl_Object() {
  this.$id$ = 0;
}
let jl_Object_getClass = ($this) => {
    return jl_Class_getClass($this.constructor);
  },
  jl_Object_toString = ($this) => {
    let var$1,
      var$2,
      var$3,
      var$4,
      var$5,
      var$6,
      var$7,
      var$8,
      var$9,
      var$10,
      var$11,
      var$12;
    var$1 = jl_Object_getClass($this);
    if (var$1.$name === null)
      var$1.$name = $rt_str(var$1.$platformClass.$meta.name);
    var$2 = var$1.$name;
    var$1 = $this;
    if (!var$1.$id$) var$1.$id$ = $rt_nextId();
    var$3 = $this.$id$;
    if (!var$3) var$4 = $rt_s(0);
    else {
      if (!var$3) var$5 = 32;
      else {
        var$6 = 0;
        var$5 = (var$3 >>> 16) | 0;
        if (var$5) var$6 = 16;
        else var$5 = var$3;
        var$7 = (var$5 >>> 8) | 0;
        if (!var$7) var$7 = var$5;
        else var$6 = var$6 | 8;
        var$5 = (var$7 >>> 4) | 0;
        if (!var$5) var$5 = var$7;
        else var$6 = var$6 | 4;
        var$7 = (var$5 >>> 2) | 0;
        if (!var$7) var$7 = var$5;
        else var$6 = var$6 | 2;
        if ((var$7 >>> 1) | 0) var$6 = var$6 | 1;
        var$5 = (((32 - var$6) | 0) - 1) | 0;
      }
      var$5 = (((((((32 - var$5) | 0) + 4) | 0) - 1) | 0) / 4) | 0;
      var$8 = $rt_createCharArray(var$5);
      var$9 = var$8.data;
      var$6 = (((var$5 - 1) | 0) * 4) | 0;
      var$7 = 0;
      while (var$6 >= 0) {
        var$10 = (var$7 + 1) | 0;
        var$9[var$7] = jl_Character_forDigit(((var$3 >>> var$6) | 0) & 15, 16);
        var$6 = (var$6 - 4) | 0;
        var$7 = var$10;
      }
      var$4 = jl_String__init_1(var$8);
    }
    var$1 = jl_StringBuilder__init_();
    var$11 = jl_StringBuilder_append(var$1, var$2);
    var$12 = var$11.$length;
    var$2 = var$11;
    jl_AbstractStringBuilder_insertSpace(var$2, var$12, (var$12 + 1) | 0);
    var$2.$buffer.data[var$12] = 64;
    jl_StringBuilder_append(var$11, var$4);
    return jl_StringBuilder_toString(var$1);
  },
  jlr_AnnotatedElement = $rt_classWithoutFields(0),
  jlr_Type = $rt_classWithoutFields(0);
function jl_Class() {
  let a = this;
  jl_Object.call(a);
  a.$name = null;
  a.$platformClass = null;
}
let jl_Class_getClass = ($cls) => {
    let $result;
    if ($cls === null) return null;
    $result = $cls.classObject;
    if ($result === null) {
      $result = new jl_Class();
      $result.$platformClass = $cls;
      $cls.classObject = $result;
    }
    return $result;
  },
  otji_JS = $rt_classWithoutFields(),
  otp_Platform = $rt_classWithoutFields();
function jl_Throwable() {
  let a = this;
  jl_Object.call(a);
  a.$message = null;
  a.$cause = null;
  a.$suppressionEnabled = 0;
  a.$writableStackTrace = 0;
}
let jl_Throwable_fillInStackTrace = ($this) => {
    return $this;
  },
  jl_Throwable_initNativeException = ($this) => {
    $rt_fillNativeException($this);
  },
  jl_Throwable_getMessage = ($this) => {
    return $this.$message;
  },
  jl_Throwable_getCause = ($this) => {
    let var$1;
    var$1 = $this.$cause;
    if (var$1 === $this) var$1 = null;
    return var$1;
  },
  jl_Exception = $rt_classWithoutFields(jl_Throwable),
  jl_RuntimeException = $rt_classWithoutFields(jl_Exception),
  jl_RuntimeException__init_ = ($this, $message) => {
    jl_Throwable_initNativeException($this);
    $this.$suppressionEnabled = 1;
    $this.$writableStackTrace = 1;
    $this.$message = $message;
  },
  jl_RuntimeException__init_0 = (var_0) => {
    let var_1 = new jl_RuntimeException();
    jl_RuntimeException__init_(var_1, var_0);
    return var_1;
  },
  jl_ClassCastException = $rt_classWithoutFields(jl_RuntimeException),
  ji_Serializable = $rt_classWithoutFields(0),
  jl_Comparable = $rt_classWithoutFields(0),
  jl_CharSequence = $rt_classWithoutFields(0),
  jl_String = $rt_classWithoutFields(),
  jl_String_EMPTY_CHARS = null,
  jl_String_EMPTY = null,
  jl_String_CASE_INSENSITIVE_ORDER = null,
  jl_String__init_0 = ($this, $characters) => {
    $this.$nativeString = $rt_charArrayToString(
      $characters.data,
      0,
      $characters.data.length,
    );
  },
  jl_String__init_1 = (var_0) => {
    let var_1 = new jl_String();
    jl_String__init_0(var_1, var_0);
    return var_1;
  },
  jl_String__init_ = (var$0, var$1) => {
    var$0.$nativeString = var$1;
  },
  jl_String__init_2 = (var_0) => {
    let var_1 = new jl_String();
    jl_String__init_(var_1, var_0);
    return var_1;
  },
  jl_String__clinit_ = () => {
    let var$1;
    jl_String_EMPTY_CHARS = $rt_createCharArray(0);
    var$1 = new jl_String();
    var$1.$nativeString = "";
    jl_String_EMPTY = var$1;
    jl_String_CASE_INSENSITIVE_ORDER = new jl_String$_clinit_$lambda$_115_0();
  },
  jl_Number = $rt_classWithoutFields(),
  jl_Integer = $rt_classWithoutFields(jl_Number),
  jl_Integer_TYPE = null,
  jl_Integer__clinit_ = () => {
    jl_Integer_TYPE = $rt_cls($rt_intcls);
  };
function jl_AbstractStringBuilder() {
  let a = this;
  jl_Object.call(a);
  a.$buffer = null;
  a.$length = 0;
}
let jl_AbstractStringBuilder_insertSpace = ($this, $start, $end) => {
    let var$3, $sz, $i, var$6;
    var$3 = $this.$length;
    $sz = (var$3 - $start) | 0;
    var$3 = (((var$3 + $end) | 0) - $start) | 0;
    jl_StringBuilder_ensureCapacity($this, var$3);
    $i = ($sz - 1) | 0;
    while ($i >= 0) {
      var$6 = $this.$buffer.data;
      var$6[($end + $i) | 0] = var$6[($start + $i) | 0];
      $i = ($i + -1) | 0;
    }
    $this.$length = ($this.$length + (($end - $start) | 0)) | 0;
  },
  jl_Appendable = $rt_classWithoutFields(0),
  jl_StringBuilder = $rt_classWithoutFields(jl_AbstractStringBuilder),
  jl_StringBuilder__init_0 = ($this) => {
    $this.$buffer = $rt_createCharArray(16);
  },
  jl_StringBuilder__init_ = () => {
    let var_0 = new jl_StringBuilder();
    jl_StringBuilder__init_0(var_0);
    return var_0;
  },
  jl_StringBuilder_append = ($this, $obj) => {
    let var$2, var$3, var$4, var$5, var$6, var$7, var$8;
    var$2 = $this.$length;
    var$3 = $this;
    $obj = $obj === null ? $rt_s(1) : $obj;
    var$4 = var$3;
    if (var$2 >= 0 && var$2 <= var$4.$length) {
      a: {
        b: {
          if ($obj === null) $obj = $rt_s(1);
          else if ($obj.$nativeString.length ? 0 : 1) break b;
          var$5 = (var$4.$length + $obj.$nativeString.length) | 0;
          jl_StringBuilder_ensureCapacity(var$4, var$5);
          var$6 = (var$4.$length - 1) | 0;
          while (var$6 >= var$2) {
            var$4.$buffer.data[(var$6 + $obj.$nativeString.length) | 0] =
              var$4.$buffer.data[var$6];
            var$6 = (var$6 + -1) | 0;
          }
          var$4.$length = (var$4.$length + $obj.$nativeString.length) | 0;
          var$5 = 0;
          while (var$5 < $obj.$nativeString.length) {
            var$7 = var$4.$buffer;
            var$8 = (var$2 + 1) | 0;
            if (var$5 < 0) break a;
            if (var$5 >= $obj.$nativeString.length) break a;
            var$7.data[var$2] = $obj.$nativeString.charCodeAt(var$5);
            var$5 = (var$5 + 1) | 0;
            var$2 = var$8;
          }
        }
        return $this;
      }
      $rt_throw(jl_StringIndexOutOfBoundsException__init_());
    }
    $obj = new jl_StringIndexOutOfBoundsException();
    jl_IndexOutOfBoundsException__init_($obj);
    $rt_throw($obj);
  },
  jl_StringBuilder_toString = ($this) => {
    let var$1, var$2, var$3, var$4, var$5;
    var$1 = new jl_String();
    var$2 = $this.$buffer;
    var$3 = var$2.data;
    var$4 = $this.$length;
    var$5 = var$3.length;
    if (var$4 >= 0 && var$4 <= ((var$5 - 0) | 0)) {
      var$1.$nativeString = $rt_charArrayToString(var$2.data, 0, var$4);
      return var$1;
    }
    $rt_throw(jl_IndexOutOfBoundsException__init_0());
  },
  jl_StringBuilder_ensureCapacity = ($this, var$1) => {
    let var$2, var$3, var$4, var$5, var$6;
    var$2 = $this.$buffer.data.length;
    if (var$2 < var$1) {
      var$1 =
        var$2 >= 1073741823
          ? 2147483647
          : jl_Math_max(var$1, jl_Math_max((var$2 * 2) | 0, 5));
      var$3 = $this.$buffer.data;
      var$4 = $rt_createCharArray(var$1);
      var$5 = var$3.length;
      if (var$1 < var$5) var$5 = var$1;
      var$6 = var$4.data;
      var$2 = 0;
      while (var$2 < var$5) {
        var$6[var$2] = var$3[var$2];
        var$2 = (var$2 + 1) | 0;
      }
      $this.$buffer = var$4;
    }
  },
  otcir_FieldInfo = $rt_classWithoutFields(),
  otcir_MethodInfo = $rt_classWithoutFields(),
  otcir_ClassList = $rt_classWithoutFields(),
  opa_PluginJS = $rt_classWithoutFields(),
  opa_PluginJS_$callClinit = () => {
    opa_PluginJS_$callClinit = $rt_eraseClinit(opa_PluginJS);
    opa_PluginJS__clinit_();
  },
  opa_PluginJS_greet$exported$0 = (var$1) => {
    let var$2,
      var$3,
      var$4,
      var$5,
      var$6,
      var$7,
      var$8,
      var$9,
      var$10,
      var$11,
      var$12,
      var$13;
    opa_PluginJS_$callClinit();
    var$1 = var$1;
    console.log("Hello from PluginJS! You passed: " + var$1.x);
    if (jl_System_outCache === null) {
      var$2 = new otcic_JSStdoutPrintStream();
      var$3 = null;
      var$4 = null;
      var$2.$out = var$3;
      var$2.$sb = jl_StringBuilder__init_();
      var$2.$buffer0 = $rt_createCharArray(32);
      var$2.$autoFlush = 0;
      var$2.$charset = var$4;
      jl_System_outCache = var$2;
    }
    var$2 = jl_System_outCache;
    var$5 = var$1.$x;
    var$1 = jl_StringBuilder__init_();
    var$3 = jl_StringBuilder_append(var$1, $rt_s(2));
    var$6 = var$3.$length;
    var$7 = 1;
    if (var$5 < 0) {
      var$7 = 0;
      var$5 = -var$5 | 0;
    }
    a: {
      if ($rt_ucmp(var$5, 10) < 0) {
        if (var$7)
          jl_AbstractStringBuilder_insertSpace(var$3, var$6, (var$6 + 1) | 0);
        else {
          jl_AbstractStringBuilder_insertSpace(var$3, var$6, (var$6 + 2) | 0);
          var$8 = var$3.$buffer.data;
          var$9 = (var$6 + 1) | 0;
          var$8[var$6] = 45;
          var$6 = var$9;
        }
        var$3.$buffer.data[var$6] = jl_Character_forDigit(var$5, 10);
      } else {
        var$10 = 1;
        var$11 = 1;
        var$12 = $rt_udiv(-1, 10);
        b: {
          while (true) {
            var$13 = (var$10 * 10) | 0;
            if ($rt_ucmp(var$13, var$5) > 0) {
              var$13 = var$10;
              break b;
            }
            var$11 = (var$11 + 1) | 0;
            if ($rt_ucmp(var$13, var$12) > 0) break;
            var$10 = var$13;
          }
        }
        if (!var$7) var$11 = (var$11 + 1) | 0;
        jl_AbstractStringBuilder_insertSpace(
          var$3,
          var$6,
          (var$6 + var$11) | 0,
        );
        if (var$7) var$9 = var$6;
        else {
          var$8 = var$3.$buffer.data;
          var$9 = (var$6 + 1) | 0;
          var$8[var$6] = 45;
        }
        while (true) {
          if (!var$13) break a;
          var$8 = var$3.$buffer.data;
          var$6 = (var$9 + 1) | 0;
          var$8[var$9] = jl_Character_forDigit($rt_udiv(var$5, var$13), 10);
          var$5 = $rt_umod(var$5, var$13);
          var$13 = $rt_udiv(var$13, 10);
          var$9 = var$6;
        }
      }
    }
    var$1 = jl_StringBuilder_toString(var$1);
    var$2 = var$2;
    console.log(`final: ${var$1}`);
    otcic_JSStdoutPrintStream_print(var$2, var$1);
    otcic_JSStdoutPrintStream_print(var$2, $rt_s(3));
  },
  opa_PluginJS__clinit_ = () => {
    jl_String__clinit_();
    jl_Integer__clinit_();
    jl_Character__clinit_();
  },
  otci_IntegerUtil = $rt_classWithoutFields(),
  ju_Comparator = $rt_classWithoutFields(0),
  jl_String$_clinit_$lambda$_115_0 = $rt_classWithoutFields(),
  jl_Character = $rt_classWithoutFields(),
  jl_Character_TYPE = null,
  jl_Character_characterCache = null,
  jl_Character_forDigit = ($digit, $radix) => {
    if ($radix >= 2 && $radix <= 36 && $digit >= 0 && $digit < $radix)
      return $digit < 10
        ? ((48 + $digit) | 0) & 65535
        : ((((97 + $digit) | 0) - 10) | 0) & 65535;
    return 0;
  },
  jl_Character__clinit_ = () => {
    jl_Character_TYPE = $rt_cls($rt_charcls);
    jl_Character_characterCache = $rt_createArray(jl_Character, 128);
  },
  otji_JSWrapper = $rt_classWithoutFields();
function opa_Foo() {
  jl_Object.call(this);
  this.$x = 0;
}
let opa_Foo_setX$exported$0 = (var$1, var$2) => {
    let var$3;
    var$3 = var$2;
    var$1.$x = var$3;
  },
  opa_Foo_getX$exported$1 = (var$1) => {
    return var$1.$x;
  },
  ju_Objects = $rt_classWithoutFields(),
  jl_System = $rt_classWithoutFields(),
  jl_System_outCache = null,
  jl_IndexOutOfBoundsException = $rt_classWithoutFields(jl_RuntimeException),
  jl_IndexOutOfBoundsException__init_ = ($this) => {
    jl_Throwable_initNativeException($this);
    $this.$suppressionEnabled = 1;
    $this.$writableStackTrace = 1;
  },
  jl_IndexOutOfBoundsException__init_0 = () => {
    let var_0 = new jl_IndexOutOfBoundsException();
    jl_IndexOutOfBoundsException__init_(var_0);
    return var_0;
  },
  jl_AutoCloseable = $rt_classWithoutFields(0),
  ji_Closeable = $rt_classWithoutFields(0),
  ji_Flushable = $rt_classWithoutFields(0),
  ji_OutputStream = $rt_classWithoutFields();
function ji_FilterOutputStream() {
  ji_OutputStream.call(this);
  this.$out = null;
}
function ji_PrintStream() {
  let a = this;
  ji_FilterOutputStream.call(a);
  a.$autoFlush = 0;
  a.$sb = null;
  a.$buffer0 = null;
  a.$charset = null;
}
let otcic_JsConsolePrintStream = $rt_classWithoutFields(ji_PrintStream),
  otcic_JSStdoutPrintStream = $rt_classWithoutFields(
    otcic_JsConsolePrintStream,
  ),
  otcic_JSStdoutPrintStream_print = ($this, $s) => {
    if ($s === null) $s = $rt_s(1);
    $rt_putStdout($rt_ustr($s));
  },
  jnc_Charset = $rt_classWithoutFields(),
  jl_Math = $rt_classWithoutFields(),
  jl_Math_max = ($a, $b) => {
    if ($a > $b) $b = $a;
    return $b;
  },
  ju_Arrays = $rt_classWithoutFields(),
  jl_StringIndexOutOfBoundsException = $rt_classWithoutFields(
    jl_IndexOutOfBoundsException,
  ),
  jl_StringIndexOutOfBoundsException__init_0 = ($this) => {
    jl_IndexOutOfBoundsException__init_($this);
  },
  jl_StringIndexOutOfBoundsException__init_ = () => {
    let var_0 = new jl_StringIndexOutOfBoundsException();
    jl_StringIndexOutOfBoundsException__init_0(var_0);
    return var_0;
  };
$rt_packages([-1, "java", 0, "lang"]);
$rt_metadata([
  jl_Object,
  "Object",
  1,
  0,
  [],
  0,
  3,
  0,
  0,
  0,
  jlr_AnnotatedElement,
  0,
  jl_Object,
  [],
  3,
  3,
  0,
  0,
  0,
  jlr_Type,
  0,
  jl_Object,
  [],
  3,
  3,
  0,
  0,
  0,
  jl_Class,
  0,
  jl_Object,
  [jlr_AnnotatedElement, jlr_Type],
  4,
  3,
  0,
  0,
  0,
  otji_JS,
  0,
  jl_Object,
  [],
  4,
  3,
  0,
  0,
  0,
  otp_Platform,
  0,
  jl_Object,
  [],
  4,
  3,
  0,
  0,
  0,
  jl_Throwable,
  0,
  jl_Object,
  [],
  0,
  3,
  0,
  0,
  0,
  jl_Exception,
  0,
  jl_Throwable,
  [],
  0,
  3,
  0,
  0,
  0,
  jl_RuntimeException,
  0,
  jl_Exception,
  [],
  0,
  3,
  0,
  0,
  0,
  jl_ClassCastException,
  0,
  jl_RuntimeException,
  [],
  0,
  3,
  0,
  0,
  0,
  ji_Serializable,
  0,
  jl_Object,
  [],
  3,
  3,
  0,
  0,
  0,
  jl_Comparable,
  0,
  jl_Object,
  [],
  3,
  3,
  0,
  0,
  0,
  jl_CharSequence,
  0,
  jl_Object,
  [],
  3,
  3,
  0,
  0,
  0,
  jl_String,
  0,
  jl_Object,
  [ji_Serializable, jl_Comparable, jl_CharSequence],
  0,
  3,
  0,
  0,
  0,
  jl_Number,
  0,
  jl_Object,
  [ji_Serializable],
  1,
  3,
  0,
  0,
  0,
  jl_Integer,
  0,
  jl_Number,
  [jl_Comparable],
  0,
  3,
  0,
  0,
  0,
  jl_AbstractStringBuilder,
  0,
  jl_Object,
  [ji_Serializable, jl_CharSequence],
  0,
  0,
  0,
  0,
  0,
  jl_Appendable,
  0,
  jl_Object,
  [],
  3,
  3,
  0,
  0,
  0,
  jl_StringBuilder,
  0,
  jl_AbstractStringBuilder,
  [jl_Appendable],
  0,
  3,
  0,
  0,
  0,
  otcir_FieldInfo,
  0,
  jl_Object,
  [],
  0,
  3,
  0,
  0,
  0,
  otcir_MethodInfo,
  0,
  jl_Object,
  [],
  0,
  3,
  0,
  0,
  0,
  otcir_ClassList,
  0,
  jl_Object,
  [],
  0,
  3,
  0,
  0,
  0,
  opa_PluginJS,
  0,
  jl_Object,
  [],
  0,
  3,
  0,
  opa_PluginJS_$callClinit,
  0,
  otci_IntegerUtil,
  0,
  jl_Object,
  [],
  4,
  3,
  0,
  0,
  0,
  ju_Comparator,
  0,
  jl_Object,
  [],
  3,
  3,
  0,
  0,
  0,
  jl_String$_clinit_$lambda$_115_0,
  0,
  jl_Object,
  [ju_Comparator],
  0,
  3,
  0,
  0,
  0,
  jl_Character,
  0,
  jl_Object,
  [jl_Comparable],
  0,
  3,
  0,
  0,
  0,
  otji_JSWrapper,
  0,
  jl_Object,
  [],
  4,
  3,
  0,
  0,
  0,
  opa_Foo,
  0,
  jl_Object,
  [],
  0,
  3,
  0,
  0,
  0,
  ju_Objects,
  0,
  jl_Object,
  [],
  4,
  3,
  0,
  0,
  0,
  jl_System,
  0,
  jl_Object,
  [],
  4,
  3,
  0,
  0,
  0,
  jl_IndexOutOfBoundsException,
  0,
  jl_RuntimeException,
  [],
  0,
  3,
  0,
  0,
  0,
  jl_AutoCloseable,
  0,
  jl_Object,
  [],
  3,
  3,
  0,
  0,
  0,
  ji_Closeable,
  0,
  jl_Object,
  [jl_AutoCloseable],
  3,
  3,
  0,
  0,
  0,
  ji_Flushable,
  0,
  jl_Object,
  [],
  3,
  3,
  0,
  0,
  0,
  ji_OutputStream,
  0,
  jl_Object,
  [ji_Closeable, ji_Flushable],
  1,
  3,
  0,
  0,
  0,
  ji_FilterOutputStream,
  0,
  ji_OutputStream,
  [],
  0,
  3,
  0,
  0,
  0,
  ji_PrintStream,
  0,
  ji_FilterOutputStream,
  [jl_Appendable],
  0,
  3,
  0,
  0,
  0,
  otcic_JsConsolePrintStream,
  0,
  ji_PrintStream,
  [],
  1,
  3,
  0,
  0,
  0,
  otcic_JSStdoutPrintStream,
  0,
  otcic_JsConsolePrintStream,
  [],
  0,
  3,
  0,
  0,
  0,
  jnc_Charset,
  0,
  jl_Object,
  [jl_Comparable],
  1,
  3,
  0,
  0,
  0,
  jl_Math,
  0,
  jl_Object,
  [],
  4,
  3,
  0,
  0,
  0,
  ju_Arrays,
  0,
  jl_Object,
  [],
  0,
  3,
  0,
  0,
  0,
  jl_StringIndexOutOfBoundsException,
  0,
  jl_IndexOutOfBoundsException,
  [],
  0,
  3,
  0,
  0,
  0,
]);
let $rt_charArrayCls = $rt_arraycls($rt_charcls);
$rt_stringPool(["0", "null", "Greetings from PluginJS! Foo.x = ", "\n"]);
jl_String.prototype.toString = function () {
  return $rt_ustr(this);
};
jl_String.prototype.valueOf = jl_String.prototype.toString;
jl_Object.prototype.toString = function () {
  return $rt_ustr(jl_Object_toString(this));
};
jl_Object.prototype.__teavm_class__ = function () {
  return $dbg_class(this);
};
let $rt_jso_marker = Symbol("jsoClass");
(() => {
  let c;
  c = opa_Foo.prototype;
  Object.defineProperty(c, "x", {
    get: $rt_callWithReceiver(opa_Foo_getX$exported$1),
    set: $rt_callWithReceiver(opa_Foo_setX$exported$0),
  });
})();
function $rt_export_class_Foo_27() {
  throw new Error("Can't instantiate this class directly");
}
$rt_export_class_Foo_27.prototype = opa_Foo.prototype;
export {
  $rt_export_class_Foo_27 as Foo,
  opa_PluginJS_greet$exported$0 as greet,
};
