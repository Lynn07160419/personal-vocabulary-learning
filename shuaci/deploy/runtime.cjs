"use strict";
var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// deploy/runtime.ts
var import_node_http = require("node:http");
var import_node_stream = require("node:stream");
var import_node_fs9 = require("node:fs");
var import_node_path9 = require("node:path");

// app/api/notebook/route.ts
var route_exports = {};
__export(route_exports, {
  GET: () => GET,
  POST: () => POST,
  dynamic: () => dynamic,
  runtime: () => runtime
});

// ../../../../Desktop/大三上/刷词/node_modules/zod/v3/external.js
var external_exports = {};
__export(external_exports, {
  BRAND: () => BRAND,
  DIRTY: () => DIRTY,
  EMPTY_PATH: () => EMPTY_PATH,
  INVALID: () => INVALID,
  NEVER: () => NEVER,
  OK: () => OK,
  ParseStatus: () => ParseStatus,
  Schema: () => ZodType,
  ZodAny: () => ZodAny,
  ZodArray: () => ZodArray,
  ZodBigInt: () => ZodBigInt,
  ZodBoolean: () => ZodBoolean,
  ZodBranded: () => ZodBranded,
  ZodCatch: () => ZodCatch,
  ZodDate: () => ZodDate,
  ZodDefault: () => ZodDefault,
  ZodDiscriminatedUnion: () => ZodDiscriminatedUnion,
  ZodEffects: () => ZodEffects,
  ZodEnum: () => ZodEnum,
  ZodError: () => ZodError,
  ZodFirstPartyTypeKind: () => ZodFirstPartyTypeKind,
  ZodFunction: () => ZodFunction,
  ZodIntersection: () => ZodIntersection,
  ZodIssueCode: () => ZodIssueCode,
  ZodLazy: () => ZodLazy,
  ZodLiteral: () => ZodLiteral,
  ZodMap: () => ZodMap,
  ZodNaN: () => ZodNaN,
  ZodNativeEnum: () => ZodNativeEnum,
  ZodNever: () => ZodNever,
  ZodNull: () => ZodNull,
  ZodNullable: () => ZodNullable,
  ZodNumber: () => ZodNumber,
  ZodObject: () => ZodObject,
  ZodOptional: () => ZodOptional,
  ZodParsedType: () => ZodParsedType,
  ZodPipeline: () => ZodPipeline,
  ZodPromise: () => ZodPromise,
  ZodReadonly: () => ZodReadonly,
  ZodRecord: () => ZodRecord,
  ZodSchema: () => ZodType,
  ZodSet: () => ZodSet,
  ZodString: () => ZodString,
  ZodSymbol: () => ZodSymbol,
  ZodTransformer: () => ZodEffects,
  ZodTuple: () => ZodTuple,
  ZodType: () => ZodType,
  ZodUndefined: () => ZodUndefined,
  ZodUnion: () => ZodUnion,
  ZodUnknown: () => ZodUnknown,
  ZodVoid: () => ZodVoid,
  addIssueToContext: () => addIssueToContext,
  any: () => anyType,
  array: () => arrayType,
  bigint: () => bigIntType,
  boolean: () => booleanType,
  coerce: () => coerce,
  custom: () => custom,
  date: () => dateType,
  datetimeRegex: () => datetimeRegex,
  defaultErrorMap: () => en_default,
  discriminatedUnion: () => discriminatedUnionType,
  effect: () => effectsType,
  enum: () => enumType,
  function: () => functionType,
  getErrorMap: () => getErrorMap,
  getParsedType: () => getParsedType,
  instanceof: () => instanceOfType,
  intersection: () => intersectionType,
  isAborted: () => isAborted,
  isAsync: () => isAsync,
  isDirty: () => isDirty,
  isValid: () => isValid,
  late: () => late,
  lazy: () => lazyType,
  literal: () => literalType,
  makeIssue: () => makeIssue,
  map: () => mapType,
  nan: () => nanType,
  nativeEnum: () => nativeEnumType,
  never: () => neverType,
  null: () => nullType,
  nullable: () => nullableType,
  number: () => numberType,
  object: () => objectType,
  objectUtil: () => objectUtil,
  oboolean: () => oboolean,
  onumber: () => onumber,
  optional: () => optionalType,
  ostring: () => ostring,
  pipeline: () => pipelineType,
  preprocess: () => preprocessType,
  promise: () => promiseType,
  quotelessJson: () => quotelessJson,
  record: () => recordType,
  set: () => setType,
  setErrorMap: () => setErrorMap,
  strictObject: () => strictObjectType,
  string: () => stringType,
  symbol: () => symbolType,
  transformer: () => effectsType,
  tuple: () => tupleType,
  undefined: () => undefinedType,
  union: () => unionType,
  unknown: () => unknownType,
  util: () => util,
  void: () => voidType
});

// ../../../../Desktop/大三上/刷词/node_modules/zod/v3/helpers/util.js
var util;
(function(util2) {
  util2.assertEqual = (_) => {
  };
  function assertIs(_arg) {
  }
  util2.assertIs = assertIs;
  function assertNever(_x) {
    throw new Error();
  }
  util2.assertNever = assertNever;
  util2.arrayToEnum = (items) => {
    const obj = {};
    for (const item of items) {
      obj[item] = item;
    }
    return obj;
  };
  util2.getValidEnumValues = (obj) => {
    const validKeys = util2.objectKeys(obj).filter((k) => typeof obj[obj[k]] !== "number");
    const filtered = {};
    for (const k of validKeys) {
      filtered[k] = obj[k];
    }
    return util2.objectValues(filtered);
  };
  util2.objectValues = (obj) => {
    return util2.objectKeys(obj).map(function(e) {
      return obj[e];
    });
  };
  util2.objectKeys = typeof Object.keys === "function" ? (obj) => Object.keys(obj) : (object) => {
    const keys = [];
    for (const key in object) {
      if (Object.prototype.hasOwnProperty.call(object, key)) {
        keys.push(key);
      }
    }
    return keys;
  };
  util2.find = (arr, checker) => {
    for (const item of arr) {
      if (checker(item))
        return item;
    }
    return void 0;
  };
  util2.isInteger = typeof Number.isInteger === "function" ? (val) => Number.isInteger(val) : (val) => typeof val === "number" && Number.isFinite(val) && Math.floor(val) === val;
  function joinValues(array, separator = " | ") {
    return array.map((val) => typeof val === "string" ? `'${val}'` : val).join(separator);
  }
  util2.joinValues = joinValues;
  util2.jsonStringifyReplacer = (_, value) => {
    if (typeof value === "bigint") {
      return value.toString();
    }
    return value;
  };
})(util || (util = {}));
var objectUtil;
(function(objectUtil2) {
  objectUtil2.mergeShapes = (first, second) => {
    return {
      ...first,
      ...second
      // second overwrites first
    };
  };
})(objectUtil || (objectUtil = {}));
var ZodParsedType = util.arrayToEnum([
  "string",
  "nan",
  "number",
  "integer",
  "float",
  "boolean",
  "date",
  "bigint",
  "symbol",
  "function",
  "undefined",
  "null",
  "array",
  "object",
  "unknown",
  "promise",
  "void",
  "never",
  "map",
  "set"
]);
var getParsedType = (data) => {
  const t = typeof data;
  switch (t) {
    case "undefined":
      return ZodParsedType.undefined;
    case "string":
      return ZodParsedType.string;
    case "number":
      return Number.isNaN(data) ? ZodParsedType.nan : ZodParsedType.number;
    case "boolean":
      return ZodParsedType.boolean;
    case "function":
      return ZodParsedType.function;
    case "bigint":
      return ZodParsedType.bigint;
    case "symbol":
      return ZodParsedType.symbol;
    case "object":
      if (Array.isArray(data)) {
        return ZodParsedType.array;
      }
      if (data === null) {
        return ZodParsedType.null;
      }
      if (data.then && typeof data.then === "function" && data.catch && typeof data.catch === "function") {
        return ZodParsedType.promise;
      }
      if (typeof Map !== "undefined" && data instanceof Map) {
        return ZodParsedType.map;
      }
      if (typeof Set !== "undefined" && data instanceof Set) {
        return ZodParsedType.set;
      }
      if (typeof Date !== "undefined" && data instanceof Date) {
        return ZodParsedType.date;
      }
      return ZodParsedType.object;
    default:
      return ZodParsedType.unknown;
  }
};

// ../../../../Desktop/大三上/刷词/node_modules/zod/v3/ZodError.js
var ZodIssueCode = util.arrayToEnum([
  "invalid_type",
  "invalid_literal",
  "custom",
  "invalid_union",
  "invalid_union_discriminator",
  "invalid_enum_value",
  "unrecognized_keys",
  "invalid_arguments",
  "invalid_return_type",
  "invalid_date",
  "invalid_string",
  "too_small",
  "too_big",
  "invalid_intersection_types",
  "not_multiple_of",
  "not_finite"
]);
var quotelessJson = (obj) => {
  const json2 = JSON.stringify(obj, null, 2);
  return json2.replace(/"([^"]+)":/g, "$1:");
};
var ZodError = class _ZodError extends Error {
  get errors() {
    return this.issues;
  }
  constructor(issues) {
    super();
    this.issues = [];
    this.addIssue = (sub) => {
      this.issues = [...this.issues, sub];
    };
    this.addIssues = (subs = []) => {
      this.issues = [...this.issues, ...subs];
    };
    const actualProto = new.target.prototype;
    if (Object.setPrototypeOf) {
      Object.setPrototypeOf(this, actualProto);
    } else {
      this.__proto__ = actualProto;
    }
    this.name = "ZodError";
    this.issues = issues;
  }
  format(_mapper) {
    const mapper = _mapper || function(issue) {
      return issue.message;
    };
    const fieldErrors = { _errors: [] };
    const processError = (error) => {
      for (const issue of error.issues) {
        if (issue.code === "invalid_union") {
          issue.unionErrors.map(processError);
        } else if (issue.code === "invalid_return_type") {
          processError(issue.returnTypeError);
        } else if (issue.code === "invalid_arguments") {
          processError(issue.argumentsError);
        } else if (issue.path.length === 0) {
          fieldErrors._errors.push(mapper(issue));
        } else {
          let curr = fieldErrors;
          let i = 0;
          while (i < issue.path.length) {
            const el = issue.path[i];
            const terminal = i === issue.path.length - 1;
            if (!terminal) {
              curr[el] = curr[el] || { _errors: [] };
            } else {
              curr[el] = curr[el] || { _errors: [] };
              curr[el]._errors.push(mapper(issue));
            }
            curr = curr[el];
            i++;
          }
        }
      }
    };
    processError(this);
    return fieldErrors;
  }
  static assert(value) {
    if (!(value instanceof _ZodError)) {
      throw new Error(`Not a ZodError: ${value}`);
    }
  }
  toString() {
    return this.message;
  }
  get message() {
    return JSON.stringify(this.issues, util.jsonStringifyReplacer, 2);
  }
  get isEmpty() {
    return this.issues.length === 0;
  }
  flatten(mapper = (issue) => issue.message) {
    const fieldErrors = {};
    const formErrors = [];
    for (const sub of this.issues) {
      if (sub.path.length > 0) {
        const firstEl = sub.path[0];
        fieldErrors[firstEl] = fieldErrors[firstEl] || [];
        fieldErrors[firstEl].push(mapper(sub));
      } else {
        formErrors.push(mapper(sub));
      }
    }
    return { formErrors, fieldErrors };
  }
  get formErrors() {
    return this.flatten();
  }
};
ZodError.create = (issues) => {
  const error = new ZodError(issues);
  return error;
};

// ../../../../Desktop/大三上/刷词/node_modules/zod/v3/locales/en.js
var errorMap = (issue, _ctx) => {
  let message;
  switch (issue.code) {
    case ZodIssueCode.invalid_type:
      if (issue.received === ZodParsedType.undefined) {
        message = "Required";
      } else {
        message = `Expected ${issue.expected}, received ${issue.received}`;
      }
      break;
    case ZodIssueCode.invalid_literal:
      message = `Invalid literal value, expected ${JSON.stringify(issue.expected, util.jsonStringifyReplacer)}`;
      break;
    case ZodIssueCode.unrecognized_keys:
      message = `Unrecognized key(s) in object: ${util.joinValues(issue.keys, ", ")}`;
      break;
    case ZodIssueCode.invalid_union:
      message = `Invalid input`;
      break;
    case ZodIssueCode.invalid_union_discriminator:
      message = `Invalid discriminator value. Expected ${util.joinValues(issue.options)}`;
      break;
    case ZodIssueCode.invalid_enum_value:
      message = `Invalid enum value. Expected ${util.joinValues(issue.options)}, received '${issue.received}'`;
      break;
    case ZodIssueCode.invalid_arguments:
      message = `Invalid function arguments`;
      break;
    case ZodIssueCode.invalid_return_type:
      message = `Invalid function return type`;
      break;
    case ZodIssueCode.invalid_date:
      message = `Invalid date`;
      break;
    case ZodIssueCode.invalid_string:
      if (typeof issue.validation === "object") {
        if ("includes" in issue.validation) {
          message = `Invalid input: must include "${issue.validation.includes}"`;
          if (typeof issue.validation.position === "number") {
            message = `${message} at one or more positions greater than or equal to ${issue.validation.position}`;
          }
        } else if ("startsWith" in issue.validation) {
          message = `Invalid input: must start with "${issue.validation.startsWith}"`;
        } else if ("endsWith" in issue.validation) {
          message = `Invalid input: must end with "${issue.validation.endsWith}"`;
        } else {
          util.assertNever(issue.validation);
        }
      } else if (issue.validation !== "regex") {
        message = `Invalid ${issue.validation}`;
      } else {
        message = "Invalid";
      }
      break;
    case ZodIssueCode.too_small:
      if (issue.type === "array")
        message = `Array must contain ${issue.exact ? "exactly" : issue.inclusive ? `at least` : `more than`} ${issue.minimum} element(s)`;
      else if (issue.type === "string")
        message = `String must contain ${issue.exact ? "exactly" : issue.inclusive ? `at least` : `over`} ${issue.minimum} character(s)`;
      else if (issue.type === "number")
        message = `Number must be ${issue.exact ? `exactly equal to ` : issue.inclusive ? `greater than or equal to ` : `greater than `}${issue.minimum}`;
      else if (issue.type === "bigint")
        message = `Number must be ${issue.exact ? `exactly equal to ` : issue.inclusive ? `greater than or equal to ` : `greater than `}${issue.minimum}`;
      else if (issue.type === "date")
        message = `Date must be ${issue.exact ? `exactly equal to ` : issue.inclusive ? `greater than or equal to ` : `greater than `}${new Date(Number(issue.minimum))}`;
      else
        message = "Invalid input";
      break;
    case ZodIssueCode.too_big:
      if (issue.type === "array")
        message = `Array must contain ${issue.exact ? `exactly` : issue.inclusive ? `at most` : `less than`} ${issue.maximum} element(s)`;
      else if (issue.type === "string")
        message = `String must contain ${issue.exact ? `exactly` : issue.inclusive ? `at most` : `under`} ${issue.maximum} character(s)`;
      else if (issue.type === "number")
        message = `Number must be ${issue.exact ? `exactly` : issue.inclusive ? `less than or equal to` : `less than`} ${issue.maximum}`;
      else if (issue.type === "bigint")
        message = `BigInt must be ${issue.exact ? `exactly` : issue.inclusive ? `less than or equal to` : `less than`} ${issue.maximum}`;
      else if (issue.type === "date")
        message = `Date must be ${issue.exact ? `exactly` : issue.inclusive ? `smaller than or equal to` : `smaller than`} ${new Date(Number(issue.maximum))}`;
      else
        message = "Invalid input";
      break;
    case ZodIssueCode.custom:
      message = `Invalid input`;
      break;
    case ZodIssueCode.invalid_intersection_types:
      message = `Intersection results could not be merged`;
      break;
    case ZodIssueCode.not_multiple_of:
      message = `Number must be a multiple of ${issue.multipleOf}`;
      break;
    case ZodIssueCode.not_finite:
      message = "Number must be finite";
      break;
    default:
      message = _ctx.defaultError;
      util.assertNever(issue);
  }
  return { message };
};
var en_default = errorMap;

// ../../../../Desktop/大三上/刷词/node_modules/zod/v3/errors.js
var overrideErrorMap = en_default;
function setErrorMap(map) {
  overrideErrorMap = map;
}
function getErrorMap() {
  return overrideErrorMap;
}

// ../../../../Desktop/大三上/刷词/node_modules/zod/v3/helpers/parseUtil.js
var makeIssue = (params) => {
  const { data, path, errorMaps, issueData } = params;
  const fullPath = [...path, ...issueData.path || []];
  const fullIssue = {
    ...issueData,
    path: fullPath
  };
  if (issueData.message !== void 0) {
    return {
      ...issueData,
      path: fullPath,
      message: issueData.message
    };
  }
  let errorMessage = "";
  const maps = errorMaps.filter((m) => !!m).slice().reverse();
  for (const map of maps) {
    errorMessage = map(fullIssue, { data, defaultError: errorMessage }).message;
  }
  return {
    ...issueData,
    path: fullPath,
    message: errorMessage
  };
};
var EMPTY_PATH = [];
function addIssueToContext(ctx, issueData) {
  const overrideMap = getErrorMap();
  const issue = makeIssue({
    issueData,
    data: ctx.data,
    path: ctx.path,
    errorMaps: [
      ctx.common.contextualErrorMap,
      // contextual error map is first priority
      ctx.schemaErrorMap,
      // then schema-bound map if available
      overrideMap,
      // then global override map
      overrideMap === en_default ? void 0 : en_default
      // then global default map
    ].filter((x) => !!x)
  });
  ctx.common.issues.push(issue);
}
var ParseStatus = class _ParseStatus {
  constructor() {
    this.value = "valid";
  }
  dirty() {
    if (this.value === "valid")
      this.value = "dirty";
  }
  abort() {
    if (this.value !== "aborted")
      this.value = "aborted";
  }
  static mergeArray(status, results) {
    const arrayValue = [];
    for (const s of results) {
      if (s.status === "aborted")
        return INVALID;
      if (s.status === "dirty")
        status.dirty();
      arrayValue.push(s.value);
    }
    return { status: status.value, value: arrayValue };
  }
  static async mergeObjectAsync(status, pairs) {
    const syncPairs = [];
    for (const pair of pairs) {
      const key = await pair.key;
      const value = await pair.value;
      syncPairs.push({
        key,
        value
      });
    }
    return _ParseStatus.mergeObjectSync(status, syncPairs);
  }
  static mergeObjectSync(status, pairs) {
    const finalObject = {};
    for (const pair of pairs) {
      const { key, value } = pair;
      if (key.status === "aborted")
        return INVALID;
      if (value.status === "aborted")
        return INVALID;
      if (key.status === "dirty")
        status.dirty();
      if (value.status === "dirty")
        status.dirty();
      if (key.value !== "__proto__" && (typeof value.value !== "undefined" || pair.alwaysSet)) {
        finalObject[key.value] = value.value;
      }
    }
    return { status: status.value, value: finalObject };
  }
};
var INVALID = Object.freeze({
  status: "aborted"
});
var DIRTY = (value) => ({ status: "dirty", value });
var OK = (value) => ({ status: "valid", value });
var isAborted = (x) => x.status === "aborted";
var isDirty = (x) => x.status === "dirty";
var isValid = (x) => x.status === "valid";
var isAsync = (x) => typeof Promise !== "undefined" && x instanceof Promise;

// ../../../../Desktop/大三上/刷词/node_modules/zod/v3/helpers/errorUtil.js
var errorUtil;
(function(errorUtil2) {
  errorUtil2.errToObj = (message) => typeof message === "string" ? { message } : message || {};
  errorUtil2.toString = (message) => typeof message === "string" ? message : message?.message;
})(errorUtil || (errorUtil = {}));

// ../../../../Desktop/大三上/刷词/node_modules/zod/v3/types.js
var ParseInputLazyPath = class {
  constructor(parent, value, path, key) {
    this._cachedPath = [];
    this.parent = parent;
    this.data = value;
    this._path = path;
    this._key = key;
  }
  get path() {
    if (!this._cachedPath.length) {
      if (Array.isArray(this._key)) {
        this._cachedPath.push(...this._path, ...this._key);
      } else {
        this._cachedPath.push(...this._path, this._key);
      }
    }
    return this._cachedPath;
  }
};
var handleResult = (ctx, result) => {
  if (isValid(result)) {
    return { success: true, data: result.value };
  } else {
    if (!ctx.common.issues.length) {
      throw new Error("Validation failed but no issues detected.");
    }
    return {
      success: false,
      get error() {
        if (this._error)
          return this._error;
        const error = new ZodError(ctx.common.issues);
        this._error = error;
        return this._error;
      }
    };
  }
};
function processCreateParams(params) {
  if (!params)
    return {};
  const { errorMap: errorMap2, invalid_type_error, required_error, description } = params;
  if (errorMap2 && (invalid_type_error || required_error)) {
    throw new Error(`Can't use "invalid_type_error" or "required_error" in conjunction with custom error map.`);
  }
  if (errorMap2)
    return { errorMap: errorMap2, description };
  const customMap = (iss, ctx) => {
    const { message } = params;
    if (iss.code === "invalid_enum_value") {
      return { message: message ?? ctx.defaultError };
    }
    if (typeof ctx.data === "undefined") {
      return { message: message ?? required_error ?? ctx.defaultError };
    }
    if (iss.code !== "invalid_type")
      return { message: ctx.defaultError };
    return { message: message ?? invalid_type_error ?? ctx.defaultError };
  };
  return { errorMap: customMap, description };
}
var ZodType = class {
  get description() {
    return this._def.description;
  }
  _getType(input) {
    return getParsedType(input.data);
  }
  _getOrReturnCtx(input, ctx) {
    return ctx || {
      common: input.parent.common,
      data: input.data,
      parsedType: getParsedType(input.data),
      schemaErrorMap: this._def.errorMap,
      path: input.path,
      parent: input.parent
    };
  }
  _processInputParams(input) {
    return {
      status: new ParseStatus(),
      ctx: {
        common: input.parent.common,
        data: input.data,
        parsedType: getParsedType(input.data),
        schemaErrorMap: this._def.errorMap,
        path: input.path,
        parent: input.parent
      }
    };
  }
  _parseSync(input) {
    const result = this._parse(input);
    if (isAsync(result)) {
      throw new Error("Synchronous parse encountered promise.");
    }
    return result;
  }
  _parseAsync(input) {
    const result = this._parse(input);
    return Promise.resolve(result);
  }
  parse(data, params) {
    const result = this.safeParse(data, params);
    if (result.success)
      return result.data;
    throw result.error;
  }
  safeParse(data, params) {
    const ctx = {
      common: {
        issues: [],
        async: params?.async ?? false,
        contextualErrorMap: params?.errorMap
      },
      path: params?.path || [],
      schemaErrorMap: this._def.errorMap,
      parent: null,
      data,
      parsedType: getParsedType(data)
    };
    const result = this._parseSync({ data, path: ctx.path, parent: ctx });
    return handleResult(ctx, result);
  }
  "~validate"(data) {
    const ctx = {
      common: {
        issues: [],
        async: !!this["~standard"].async
      },
      path: [],
      schemaErrorMap: this._def.errorMap,
      parent: null,
      data,
      parsedType: getParsedType(data)
    };
    if (!this["~standard"].async) {
      try {
        const result = this._parseSync({ data, path: [], parent: ctx });
        return isValid(result) ? {
          value: result.value
        } : {
          issues: ctx.common.issues
        };
      } catch (err) {
        if (err?.message?.toLowerCase()?.includes("encountered")) {
          this["~standard"].async = true;
        }
        ctx.common = {
          issues: [],
          async: true
        };
      }
    }
    return this._parseAsync({ data, path: [], parent: ctx }).then((result) => isValid(result) ? {
      value: result.value
    } : {
      issues: ctx.common.issues
    });
  }
  async parseAsync(data, params) {
    const result = await this.safeParseAsync(data, params);
    if (result.success)
      return result.data;
    throw result.error;
  }
  async safeParseAsync(data, params) {
    const ctx = {
      common: {
        issues: [],
        contextualErrorMap: params?.errorMap,
        async: true
      },
      path: params?.path || [],
      schemaErrorMap: this._def.errorMap,
      parent: null,
      data,
      parsedType: getParsedType(data)
    };
    const maybeAsyncResult = this._parse({ data, path: ctx.path, parent: ctx });
    const result = await (isAsync(maybeAsyncResult) ? maybeAsyncResult : Promise.resolve(maybeAsyncResult));
    return handleResult(ctx, result);
  }
  refine(check, message) {
    const getIssueProperties = (val) => {
      if (typeof message === "string" || typeof message === "undefined") {
        return { message };
      } else if (typeof message === "function") {
        return message(val);
      } else {
        return message;
      }
    };
    return this._refinement((val, ctx) => {
      const result = check(val);
      const setError = () => ctx.addIssue({
        code: ZodIssueCode.custom,
        ...getIssueProperties(val)
      });
      if (typeof Promise !== "undefined" && result instanceof Promise) {
        return result.then((data) => {
          if (!data) {
            setError();
            return false;
          } else {
            return true;
          }
        });
      }
      if (!result) {
        setError();
        return false;
      } else {
        return true;
      }
    });
  }
  refinement(check, refinementData) {
    return this._refinement((val, ctx) => {
      if (!check(val)) {
        ctx.addIssue(typeof refinementData === "function" ? refinementData(val, ctx) : refinementData);
        return false;
      } else {
        return true;
      }
    });
  }
  _refinement(refinement) {
    return new ZodEffects({
      schema: this,
      typeName: ZodFirstPartyTypeKind.ZodEffects,
      effect: { type: "refinement", refinement }
    });
  }
  superRefine(refinement) {
    return this._refinement(refinement);
  }
  constructor(def) {
    this.spa = this.safeParseAsync;
    this._def = def;
    this.parse = this.parse.bind(this);
    this.safeParse = this.safeParse.bind(this);
    this.parseAsync = this.parseAsync.bind(this);
    this.safeParseAsync = this.safeParseAsync.bind(this);
    this.spa = this.spa.bind(this);
    this.refine = this.refine.bind(this);
    this.refinement = this.refinement.bind(this);
    this.superRefine = this.superRefine.bind(this);
    this.optional = this.optional.bind(this);
    this.nullable = this.nullable.bind(this);
    this.nullish = this.nullish.bind(this);
    this.array = this.array.bind(this);
    this.promise = this.promise.bind(this);
    this.or = this.or.bind(this);
    this.and = this.and.bind(this);
    this.transform = this.transform.bind(this);
    this.brand = this.brand.bind(this);
    this.default = this.default.bind(this);
    this.catch = this.catch.bind(this);
    this.describe = this.describe.bind(this);
    this.pipe = this.pipe.bind(this);
    this.readonly = this.readonly.bind(this);
    this.isNullable = this.isNullable.bind(this);
    this.isOptional = this.isOptional.bind(this);
    this["~standard"] = {
      version: 1,
      vendor: "zod",
      validate: (data) => this["~validate"](data)
    };
  }
  optional() {
    return ZodOptional.create(this, this._def);
  }
  nullable() {
    return ZodNullable.create(this, this._def);
  }
  nullish() {
    return this.nullable().optional();
  }
  array() {
    return ZodArray.create(this);
  }
  promise() {
    return ZodPromise.create(this, this._def);
  }
  or(option) {
    return ZodUnion.create([this, option], this._def);
  }
  and(incoming) {
    return ZodIntersection.create(this, incoming, this._def);
  }
  transform(transform) {
    return new ZodEffects({
      ...processCreateParams(this._def),
      schema: this,
      typeName: ZodFirstPartyTypeKind.ZodEffects,
      effect: { type: "transform", transform }
    });
  }
  default(def) {
    const defaultValueFunc = typeof def === "function" ? def : () => def;
    return new ZodDefault({
      ...processCreateParams(this._def),
      innerType: this,
      defaultValue: defaultValueFunc,
      typeName: ZodFirstPartyTypeKind.ZodDefault
    });
  }
  brand() {
    return new ZodBranded({
      typeName: ZodFirstPartyTypeKind.ZodBranded,
      type: this,
      ...processCreateParams(this._def)
    });
  }
  catch(def) {
    const catchValueFunc = typeof def === "function" ? def : () => def;
    return new ZodCatch({
      ...processCreateParams(this._def),
      innerType: this,
      catchValue: catchValueFunc,
      typeName: ZodFirstPartyTypeKind.ZodCatch
    });
  }
  describe(description) {
    const This = this.constructor;
    return new This({
      ...this._def,
      description
    });
  }
  pipe(target) {
    return ZodPipeline.create(this, target);
  }
  readonly() {
    return ZodReadonly.create(this);
  }
  isOptional() {
    return this.safeParse(void 0).success;
  }
  isNullable() {
    return this.safeParse(null).success;
  }
};
var cuidRegex = /^c[^\s-]{8,}$/i;
var cuid2Regex = /^[0-9a-z]+$/;
var ulidRegex = /^[0-9A-HJKMNP-TV-Z]{26}$/i;
var uuidRegex = /^[0-9a-fA-F]{8}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{12}$/i;
var nanoidRegex = /^[a-z0-9_-]{21}$/i;
var jwtRegex = /^[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+\.[A-Za-z0-9-_]*$/;
var durationRegex = /^[-+]?P(?!$)(?:(?:[-+]?\d+Y)|(?:[-+]?\d+[.,]\d+Y$))?(?:(?:[-+]?\d+M)|(?:[-+]?\d+[.,]\d+M$))?(?:(?:[-+]?\d+W)|(?:[-+]?\d+[.,]\d+W$))?(?:(?:[-+]?\d+D)|(?:[-+]?\d+[.,]\d+D$))?(?:T(?=[\d+-])(?:(?:[-+]?\d+H)|(?:[-+]?\d+[.,]\d+H$))?(?:(?:[-+]?\d+M)|(?:[-+]?\d+[.,]\d+M$))?(?:[-+]?\d+(?:[.,]\d+)?S)?)??$/;
var emailRegex = /^(?!\.)(?!.*\.\.)([A-Z0-9_'+\-\.]*)[A-Z0-9_+-]@([A-Z0-9][A-Z0-9\-]*\.)+[A-Z]{2,}$/i;
var _emojiRegex = `^(\\p{Extended_Pictographic}|\\p{Emoji_Component})+$`;
var emojiRegex;
var ipv4Regex = /^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])$/;
var ipv4CidrRegex = /^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\/(3[0-2]|[12]?[0-9])$/;
var ipv6Regex = /^(([0-9a-fA-F]{1,4}:){7,7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:)|fe80:(:[0-9a-fA-F]{0,4}){0,4}%[0-9a-zA-Z]{1,}|::(ffff(:0{1,4}){0,1}:){0,1}((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])|([0-9a-fA-F]{1,4}:){1,4}:((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9]))$/;
var ipv6CidrRegex = /^(([0-9a-fA-F]{1,4}:){7,7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:)|fe80:(:[0-9a-fA-F]{0,4}){0,4}%[0-9a-zA-Z]{1,}|::(ffff(:0{1,4}){0,1}:){0,1}((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])|([0-9a-fA-F]{1,4}:){1,4}:((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9]))\/(12[0-8]|1[01][0-9]|[1-9]?[0-9])$/;
var base64Regex = /^([0-9a-zA-Z+/]{4})*(([0-9a-zA-Z+/]{2}==)|([0-9a-zA-Z+/]{3}=))?$/;
var base64urlRegex = /^([0-9a-zA-Z-_]{4})*(([0-9a-zA-Z-_]{2}(==)?)|([0-9a-zA-Z-_]{3}(=)?))?$/;
var dateRegexSource = `((\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-((0[13578]|1[02])-(0[1-9]|[12]\\d|3[01])|(0[469]|11)-(0[1-9]|[12]\\d|30)|(02)-(0[1-9]|1\\d|2[0-8])))`;
var dateRegex = new RegExp(`^${dateRegexSource}$`);
function timeRegexSource(args) {
  let secondsRegexSource = `[0-5]\\d`;
  if (args.precision) {
    secondsRegexSource = `${secondsRegexSource}\\.\\d{${args.precision}}`;
  } else if (args.precision == null) {
    secondsRegexSource = `${secondsRegexSource}(\\.\\d+)?`;
  }
  const secondsQuantifier = args.precision ? "+" : "?";
  return `([01]\\d|2[0-3]):[0-5]\\d(:${secondsRegexSource})${secondsQuantifier}`;
}
function timeRegex(args) {
  return new RegExp(`^${timeRegexSource(args)}$`);
}
function datetimeRegex(args) {
  let regex = `${dateRegexSource}T${timeRegexSource(args)}`;
  const opts = [];
  opts.push(args.local ? `Z?` : `Z`);
  if (args.offset)
    opts.push(`([+-]\\d{2}:?\\d{2})`);
  regex = `${regex}(${opts.join("|")})`;
  return new RegExp(`^${regex}$`);
}
function isValidIP(ip, version2) {
  if ((version2 === "v4" || !version2) && ipv4Regex.test(ip)) {
    return true;
  }
  if ((version2 === "v6" || !version2) && ipv6Regex.test(ip)) {
    return true;
  }
  return false;
}
function isValidJWT(jwt, alg) {
  if (!jwtRegex.test(jwt))
    return false;
  try {
    const [header] = jwt.split(".");
    if (!header)
      return false;
    const base64 = header.replace(/-/g, "+").replace(/_/g, "/").padEnd(header.length + (4 - header.length % 4) % 4, "=");
    const decoded = JSON.parse(atob(base64));
    if (typeof decoded !== "object" || decoded === null)
      return false;
    if ("typ" in decoded && decoded?.typ !== "JWT")
      return false;
    if (!decoded.alg)
      return false;
    if (alg && decoded.alg !== alg)
      return false;
    return true;
  } catch {
    return false;
  }
}
function isValidCidr(ip, version2) {
  if ((version2 === "v4" || !version2) && ipv4CidrRegex.test(ip)) {
    return true;
  }
  if ((version2 === "v6" || !version2) && ipv6CidrRegex.test(ip)) {
    return true;
  }
  return false;
}
var ZodString = class _ZodString extends ZodType {
  _parse(input) {
    if (this._def.coerce) {
      input.data = String(input.data);
    }
    const parsedType = this._getType(input);
    if (parsedType !== ZodParsedType.string) {
      const ctx2 = this._getOrReturnCtx(input);
      addIssueToContext(ctx2, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.string,
        received: ctx2.parsedType
      });
      return INVALID;
    }
    const status = new ParseStatus();
    let ctx = void 0;
    for (const check of this._def.checks) {
      if (check.kind === "min") {
        if (input.data.length < check.value) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.too_small,
            minimum: check.value,
            type: "string",
            inclusive: true,
            exact: false,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "max") {
        if (input.data.length > check.value) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.too_big,
            maximum: check.value,
            type: "string",
            inclusive: true,
            exact: false,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "length") {
        const tooBig = input.data.length > check.value;
        const tooSmall = input.data.length < check.value;
        if (tooBig || tooSmall) {
          ctx = this._getOrReturnCtx(input, ctx);
          if (tooBig) {
            addIssueToContext(ctx, {
              code: ZodIssueCode.too_big,
              maximum: check.value,
              type: "string",
              inclusive: true,
              exact: true,
              message: check.message
            });
          } else if (tooSmall) {
            addIssueToContext(ctx, {
              code: ZodIssueCode.too_small,
              minimum: check.value,
              type: "string",
              inclusive: true,
              exact: true,
              message: check.message
            });
          }
          status.dirty();
        }
      } else if (check.kind === "email") {
        if (!emailRegex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "email",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "emoji") {
        if (!emojiRegex) {
          emojiRegex = new RegExp(_emojiRegex, "u");
        }
        if (!emojiRegex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "emoji",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "uuid") {
        if (!uuidRegex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "uuid",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "nanoid") {
        if (!nanoidRegex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "nanoid",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "cuid") {
        if (!cuidRegex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "cuid",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "cuid2") {
        if (!cuid2Regex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "cuid2",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "ulid") {
        if (!ulidRegex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "ulid",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "url") {
        try {
          new URL(input.data);
        } catch {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "url",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "regex") {
        check.regex.lastIndex = 0;
        const testResult = check.regex.test(input.data);
        if (!testResult) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "regex",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "trim") {
        input.data = input.data.trim();
      } else if (check.kind === "includes") {
        if (!input.data.includes(check.value, check.position)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.invalid_string,
            validation: { includes: check.value, position: check.position },
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "toLowerCase") {
        input.data = input.data.toLowerCase();
      } else if (check.kind === "toUpperCase") {
        input.data = input.data.toUpperCase();
      } else if (check.kind === "startsWith") {
        if (!input.data.startsWith(check.value)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.invalid_string,
            validation: { startsWith: check.value },
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "endsWith") {
        if (!input.data.endsWith(check.value)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.invalid_string,
            validation: { endsWith: check.value },
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "datetime") {
        const regex = datetimeRegex(check);
        if (!regex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.invalid_string,
            validation: "datetime",
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "date") {
        const regex = dateRegex;
        if (!regex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.invalid_string,
            validation: "date",
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "time") {
        const regex = timeRegex(check);
        if (!regex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.invalid_string,
            validation: "time",
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "duration") {
        if (!durationRegex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "duration",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "ip") {
        if (!isValidIP(input.data, check.version)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "ip",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "jwt") {
        if (!isValidJWT(input.data, check.alg)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "jwt",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "cidr") {
        if (!isValidCidr(input.data, check.version)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "cidr",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "base64") {
        if (!base64Regex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "base64",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "base64url") {
        if (!base64urlRegex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "base64url",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else {
        util.assertNever(check);
      }
    }
    return { status: status.value, value: input.data };
  }
  _regex(regex, validation, message) {
    return this.refinement((data) => regex.test(data), {
      validation,
      code: ZodIssueCode.invalid_string,
      ...errorUtil.errToObj(message)
    });
  }
  _addCheck(check) {
    return new _ZodString({
      ...this._def,
      checks: [...this._def.checks, check]
    });
  }
  email(message) {
    return this._addCheck({ kind: "email", ...errorUtil.errToObj(message) });
  }
  url(message) {
    return this._addCheck({ kind: "url", ...errorUtil.errToObj(message) });
  }
  emoji(message) {
    return this._addCheck({ kind: "emoji", ...errorUtil.errToObj(message) });
  }
  uuid(message) {
    return this._addCheck({ kind: "uuid", ...errorUtil.errToObj(message) });
  }
  nanoid(message) {
    return this._addCheck({ kind: "nanoid", ...errorUtil.errToObj(message) });
  }
  cuid(message) {
    return this._addCheck({ kind: "cuid", ...errorUtil.errToObj(message) });
  }
  cuid2(message) {
    return this._addCheck({ kind: "cuid2", ...errorUtil.errToObj(message) });
  }
  ulid(message) {
    return this._addCheck({ kind: "ulid", ...errorUtil.errToObj(message) });
  }
  base64(message) {
    return this._addCheck({ kind: "base64", ...errorUtil.errToObj(message) });
  }
  base64url(message) {
    return this._addCheck({
      kind: "base64url",
      ...errorUtil.errToObj(message)
    });
  }
  jwt(options) {
    return this._addCheck({ kind: "jwt", ...errorUtil.errToObj(options) });
  }
  ip(options) {
    return this._addCheck({ kind: "ip", ...errorUtil.errToObj(options) });
  }
  cidr(options) {
    return this._addCheck({ kind: "cidr", ...errorUtil.errToObj(options) });
  }
  datetime(options) {
    if (typeof options === "string") {
      return this._addCheck({
        kind: "datetime",
        precision: null,
        offset: false,
        local: false,
        message: options
      });
    }
    return this._addCheck({
      kind: "datetime",
      precision: typeof options?.precision === "undefined" ? null : options?.precision,
      offset: options?.offset ?? false,
      local: options?.local ?? false,
      ...errorUtil.errToObj(options?.message)
    });
  }
  date(message) {
    return this._addCheck({ kind: "date", message });
  }
  time(options) {
    if (typeof options === "string") {
      return this._addCheck({
        kind: "time",
        precision: null,
        message: options
      });
    }
    return this._addCheck({
      kind: "time",
      precision: typeof options?.precision === "undefined" ? null : options?.precision,
      ...errorUtil.errToObj(options?.message)
    });
  }
  duration(message) {
    return this._addCheck({ kind: "duration", ...errorUtil.errToObj(message) });
  }
  regex(regex, message) {
    return this._addCheck({
      kind: "regex",
      regex,
      ...errorUtil.errToObj(message)
    });
  }
  includes(value, options) {
    return this._addCheck({
      kind: "includes",
      value,
      position: options?.position,
      ...errorUtil.errToObj(options?.message)
    });
  }
  startsWith(value, message) {
    return this._addCheck({
      kind: "startsWith",
      value,
      ...errorUtil.errToObj(message)
    });
  }
  endsWith(value, message) {
    return this._addCheck({
      kind: "endsWith",
      value,
      ...errorUtil.errToObj(message)
    });
  }
  min(minLength, message) {
    return this._addCheck({
      kind: "min",
      value: minLength,
      ...errorUtil.errToObj(message)
    });
  }
  max(maxLength, message) {
    return this._addCheck({
      kind: "max",
      value: maxLength,
      ...errorUtil.errToObj(message)
    });
  }
  length(len, message) {
    return this._addCheck({
      kind: "length",
      value: len,
      ...errorUtil.errToObj(message)
    });
  }
  /**
   * Equivalent to `.min(1)`
   */
  nonempty(message) {
    return this.min(1, errorUtil.errToObj(message));
  }
  trim() {
    return new _ZodString({
      ...this._def,
      checks: [...this._def.checks, { kind: "trim" }]
    });
  }
  toLowerCase() {
    return new _ZodString({
      ...this._def,
      checks: [...this._def.checks, { kind: "toLowerCase" }]
    });
  }
  toUpperCase() {
    return new _ZodString({
      ...this._def,
      checks: [...this._def.checks, { kind: "toUpperCase" }]
    });
  }
  get isDatetime() {
    return !!this._def.checks.find((ch) => ch.kind === "datetime");
  }
  get isDate() {
    return !!this._def.checks.find((ch) => ch.kind === "date");
  }
  get isTime() {
    return !!this._def.checks.find((ch) => ch.kind === "time");
  }
  get isDuration() {
    return !!this._def.checks.find((ch) => ch.kind === "duration");
  }
  get isEmail() {
    return !!this._def.checks.find((ch) => ch.kind === "email");
  }
  get isURL() {
    return !!this._def.checks.find((ch) => ch.kind === "url");
  }
  get isEmoji() {
    return !!this._def.checks.find((ch) => ch.kind === "emoji");
  }
  get isUUID() {
    return !!this._def.checks.find((ch) => ch.kind === "uuid");
  }
  get isNANOID() {
    return !!this._def.checks.find((ch) => ch.kind === "nanoid");
  }
  get isCUID() {
    return !!this._def.checks.find((ch) => ch.kind === "cuid");
  }
  get isCUID2() {
    return !!this._def.checks.find((ch) => ch.kind === "cuid2");
  }
  get isULID() {
    return !!this._def.checks.find((ch) => ch.kind === "ulid");
  }
  get isIP() {
    return !!this._def.checks.find((ch) => ch.kind === "ip");
  }
  get isCIDR() {
    return !!this._def.checks.find((ch) => ch.kind === "cidr");
  }
  get isBase64() {
    return !!this._def.checks.find((ch) => ch.kind === "base64");
  }
  get isBase64url() {
    return !!this._def.checks.find((ch) => ch.kind === "base64url");
  }
  get minLength() {
    let min = null;
    for (const ch of this._def.checks) {
      if (ch.kind === "min") {
        if (min === null || ch.value > min)
          min = ch.value;
      }
    }
    return min;
  }
  get maxLength() {
    let max = null;
    for (const ch of this._def.checks) {
      if (ch.kind === "max") {
        if (max === null || ch.value < max)
          max = ch.value;
      }
    }
    return max;
  }
};
ZodString.create = (params) => {
  return new ZodString({
    checks: [],
    typeName: ZodFirstPartyTypeKind.ZodString,
    coerce: params?.coerce ?? false,
    ...processCreateParams(params)
  });
};
function floatSafeRemainder(val, step) {
  const valDecCount = (val.toString().split(".")[1] || "").length;
  const stepDecCount = (step.toString().split(".")[1] || "").length;
  const decCount = valDecCount > stepDecCount ? valDecCount : stepDecCount;
  const valInt = Number.parseInt(val.toFixed(decCount).replace(".", ""));
  const stepInt = Number.parseInt(step.toFixed(decCount).replace(".", ""));
  return valInt % stepInt / 10 ** decCount;
}
var ZodNumber = class _ZodNumber extends ZodType {
  constructor() {
    super(...arguments);
    this.min = this.gte;
    this.max = this.lte;
    this.step = this.multipleOf;
  }
  _parse(input) {
    if (this._def.coerce) {
      input.data = Number(input.data);
    }
    const parsedType = this._getType(input);
    if (parsedType !== ZodParsedType.number) {
      const ctx2 = this._getOrReturnCtx(input);
      addIssueToContext(ctx2, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.number,
        received: ctx2.parsedType
      });
      return INVALID;
    }
    let ctx = void 0;
    const status = new ParseStatus();
    for (const check of this._def.checks) {
      if (check.kind === "int") {
        if (!util.isInteger(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.invalid_type,
            expected: "integer",
            received: "float",
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "min") {
        const tooSmall = check.inclusive ? input.data < check.value : input.data <= check.value;
        if (tooSmall) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.too_small,
            minimum: check.value,
            type: "number",
            inclusive: check.inclusive,
            exact: false,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "max") {
        const tooBig = check.inclusive ? input.data > check.value : input.data >= check.value;
        if (tooBig) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.too_big,
            maximum: check.value,
            type: "number",
            inclusive: check.inclusive,
            exact: false,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "multipleOf") {
        if (floatSafeRemainder(input.data, check.value) !== 0) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.not_multiple_of,
            multipleOf: check.value,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "finite") {
        if (!Number.isFinite(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.not_finite,
            message: check.message
          });
          status.dirty();
        }
      } else {
        util.assertNever(check);
      }
    }
    return { status: status.value, value: input.data };
  }
  gte(value, message) {
    return this.setLimit("min", value, true, errorUtil.toString(message));
  }
  gt(value, message) {
    return this.setLimit("min", value, false, errorUtil.toString(message));
  }
  lte(value, message) {
    return this.setLimit("max", value, true, errorUtil.toString(message));
  }
  lt(value, message) {
    return this.setLimit("max", value, false, errorUtil.toString(message));
  }
  setLimit(kind, value, inclusive, message) {
    return new _ZodNumber({
      ...this._def,
      checks: [
        ...this._def.checks,
        {
          kind,
          value,
          inclusive,
          message: errorUtil.toString(message)
        }
      ]
    });
  }
  _addCheck(check) {
    return new _ZodNumber({
      ...this._def,
      checks: [...this._def.checks, check]
    });
  }
  int(message) {
    return this._addCheck({
      kind: "int",
      message: errorUtil.toString(message)
    });
  }
  positive(message) {
    return this._addCheck({
      kind: "min",
      value: 0,
      inclusive: false,
      message: errorUtil.toString(message)
    });
  }
  negative(message) {
    return this._addCheck({
      kind: "max",
      value: 0,
      inclusive: false,
      message: errorUtil.toString(message)
    });
  }
  nonpositive(message) {
    return this._addCheck({
      kind: "max",
      value: 0,
      inclusive: true,
      message: errorUtil.toString(message)
    });
  }
  nonnegative(message) {
    return this._addCheck({
      kind: "min",
      value: 0,
      inclusive: true,
      message: errorUtil.toString(message)
    });
  }
  multipleOf(value, message) {
    return this._addCheck({
      kind: "multipleOf",
      value,
      message: errorUtil.toString(message)
    });
  }
  finite(message) {
    return this._addCheck({
      kind: "finite",
      message: errorUtil.toString(message)
    });
  }
  safe(message) {
    return this._addCheck({
      kind: "min",
      inclusive: true,
      value: Number.MIN_SAFE_INTEGER,
      message: errorUtil.toString(message)
    })._addCheck({
      kind: "max",
      inclusive: true,
      value: Number.MAX_SAFE_INTEGER,
      message: errorUtil.toString(message)
    });
  }
  get minValue() {
    let min = null;
    for (const ch of this._def.checks) {
      if (ch.kind === "min") {
        if (min === null || ch.value > min)
          min = ch.value;
      }
    }
    return min;
  }
  get maxValue() {
    let max = null;
    for (const ch of this._def.checks) {
      if (ch.kind === "max") {
        if (max === null || ch.value < max)
          max = ch.value;
      }
    }
    return max;
  }
  get isInt() {
    return !!this._def.checks.find((ch) => ch.kind === "int" || ch.kind === "multipleOf" && util.isInteger(ch.value));
  }
  get isFinite() {
    let max = null;
    let min = null;
    for (const ch of this._def.checks) {
      if (ch.kind === "finite" || ch.kind === "int" || ch.kind === "multipleOf") {
        return true;
      } else if (ch.kind === "min") {
        if (min === null || ch.value > min)
          min = ch.value;
      } else if (ch.kind === "max") {
        if (max === null || ch.value < max)
          max = ch.value;
      }
    }
    return Number.isFinite(min) && Number.isFinite(max);
  }
};
ZodNumber.create = (params) => {
  return new ZodNumber({
    checks: [],
    typeName: ZodFirstPartyTypeKind.ZodNumber,
    coerce: params?.coerce || false,
    ...processCreateParams(params)
  });
};
var ZodBigInt = class _ZodBigInt extends ZodType {
  constructor() {
    super(...arguments);
    this.min = this.gte;
    this.max = this.lte;
  }
  _parse(input) {
    if (this._def.coerce) {
      try {
        input.data = BigInt(input.data);
      } catch {
        return this._getInvalidInput(input);
      }
    }
    const parsedType = this._getType(input);
    if (parsedType !== ZodParsedType.bigint) {
      return this._getInvalidInput(input);
    }
    let ctx = void 0;
    const status = new ParseStatus();
    for (const check of this._def.checks) {
      if (check.kind === "min") {
        const tooSmall = check.inclusive ? input.data < check.value : input.data <= check.value;
        if (tooSmall) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.too_small,
            type: "bigint",
            minimum: check.value,
            inclusive: check.inclusive,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "max") {
        const tooBig = check.inclusive ? input.data > check.value : input.data >= check.value;
        if (tooBig) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.too_big,
            type: "bigint",
            maximum: check.value,
            inclusive: check.inclusive,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "multipleOf") {
        if (input.data % check.value !== BigInt(0)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.not_multiple_of,
            multipleOf: check.value,
            message: check.message
          });
          status.dirty();
        }
      } else {
        util.assertNever(check);
      }
    }
    return { status: status.value, value: input.data };
  }
  _getInvalidInput(input) {
    const ctx = this._getOrReturnCtx(input);
    addIssueToContext(ctx, {
      code: ZodIssueCode.invalid_type,
      expected: ZodParsedType.bigint,
      received: ctx.parsedType
    });
    return INVALID;
  }
  gte(value, message) {
    return this.setLimit("min", value, true, errorUtil.toString(message));
  }
  gt(value, message) {
    return this.setLimit("min", value, false, errorUtil.toString(message));
  }
  lte(value, message) {
    return this.setLimit("max", value, true, errorUtil.toString(message));
  }
  lt(value, message) {
    return this.setLimit("max", value, false, errorUtil.toString(message));
  }
  setLimit(kind, value, inclusive, message) {
    return new _ZodBigInt({
      ...this._def,
      checks: [
        ...this._def.checks,
        {
          kind,
          value,
          inclusive,
          message: errorUtil.toString(message)
        }
      ]
    });
  }
  _addCheck(check) {
    return new _ZodBigInt({
      ...this._def,
      checks: [...this._def.checks, check]
    });
  }
  positive(message) {
    return this._addCheck({
      kind: "min",
      value: BigInt(0),
      inclusive: false,
      message: errorUtil.toString(message)
    });
  }
  negative(message) {
    return this._addCheck({
      kind: "max",
      value: BigInt(0),
      inclusive: false,
      message: errorUtil.toString(message)
    });
  }
  nonpositive(message) {
    return this._addCheck({
      kind: "max",
      value: BigInt(0),
      inclusive: true,
      message: errorUtil.toString(message)
    });
  }
  nonnegative(message) {
    return this._addCheck({
      kind: "min",
      value: BigInt(0),
      inclusive: true,
      message: errorUtil.toString(message)
    });
  }
  multipleOf(value, message) {
    return this._addCheck({
      kind: "multipleOf",
      value,
      message: errorUtil.toString(message)
    });
  }
  get minValue() {
    let min = null;
    for (const ch of this._def.checks) {
      if (ch.kind === "min") {
        if (min === null || ch.value > min)
          min = ch.value;
      }
    }
    return min;
  }
  get maxValue() {
    let max = null;
    for (const ch of this._def.checks) {
      if (ch.kind === "max") {
        if (max === null || ch.value < max)
          max = ch.value;
      }
    }
    return max;
  }
};
ZodBigInt.create = (params) => {
  return new ZodBigInt({
    checks: [],
    typeName: ZodFirstPartyTypeKind.ZodBigInt,
    coerce: params?.coerce ?? false,
    ...processCreateParams(params)
  });
};
var ZodBoolean = class extends ZodType {
  _parse(input) {
    if (this._def.coerce) {
      input.data = Boolean(input.data);
    }
    const parsedType = this._getType(input);
    if (parsedType !== ZodParsedType.boolean) {
      const ctx = this._getOrReturnCtx(input);
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.boolean,
        received: ctx.parsedType
      });
      return INVALID;
    }
    return OK(input.data);
  }
};
ZodBoolean.create = (params) => {
  return new ZodBoolean({
    typeName: ZodFirstPartyTypeKind.ZodBoolean,
    coerce: params?.coerce || false,
    ...processCreateParams(params)
  });
};
var ZodDate = class _ZodDate extends ZodType {
  _parse(input) {
    if (this._def.coerce) {
      input.data = new Date(input.data);
    }
    const parsedType = this._getType(input);
    if (parsedType !== ZodParsedType.date) {
      const ctx2 = this._getOrReturnCtx(input);
      addIssueToContext(ctx2, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.date,
        received: ctx2.parsedType
      });
      return INVALID;
    }
    if (Number.isNaN(input.data.getTime())) {
      const ctx2 = this._getOrReturnCtx(input);
      addIssueToContext(ctx2, {
        code: ZodIssueCode.invalid_date
      });
      return INVALID;
    }
    const status = new ParseStatus();
    let ctx = void 0;
    for (const check of this._def.checks) {
      if (check.kind === "min") {
        if (input.data.getTime() < check.value) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.too_small,
            message: check.message,
            inclusive: true,
            exact: false,
            minimum: check.value,
            type: "date"
          });
          status.dirty();
        }
      } else if (check.kind === "max") {
        if (input.data.getTime() > check.value) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.too_big,
            message: check.message,
            inclusive: true,
            exact: false,
            maximum: check.value,
            type: "date"
          });
          status.dirty();
        }
      } else {
        util.assertNever(check);
      }
    }
    return {
      status: status.value,
      value: new Date(input.data.getTime())
    };
  }
  _addCheck(check) {
    return new _ZodDate({
      ...this._def,
      checks: [...this._def.checks, check]
    });
  }
  min(minDate, message) {
    return this._addCheck({
      kind: "min",
      value: minDate.getTime(),
      message: errorUtil.toString(message)
    });
  }
  max(maxDate, message) {
    return this._addCheck({
      kind: "max",
      value: maxDate.getTime(),
      message: errorUtil.toString(message)
    });
  }
  get minDate() {
    let min = null;
    for (const ch of this._def.checks) {
      if (ch.kind === "min") {
        if (min === null || ch.value > min)
          min = ch.value;
      }
    }
    return min != null ? new Date(min) : null;
  }
  get maxDate() {
    let max = null;
    for (const ch of this._def.checks) {
      if (ch.kind === "max") {
        if (max === null || ch.value < max)
          max = ch.value;
      }
    }
    return max != null ? new Date(max) : null;
  }
};
ZodDate.create = (params) => {
  return new ZodDate({
    checks: [],
    coerce: params?.coerce || false,
    typeName: ZodFirstPartyTypeKind.ZodDate,
    ...processCreateParams(params)
  });
};
var ZodSymbol = class extends ZodType {
  _parse(input) {
    const parsedType = this._getType(input);
    if (parsedType !== ZodParsedType.symbol) {
      const ctx = this._getOrReturnCtx(input);
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.symbol,
        received: ctx.parsedType
      });
      return INVALID;
    }
    return OK(input.data);
  }
};
ZodSymbol.create = (params) => {
  return new ZodSymbol({
    typeName: ZodFirstPartyTypeKind.ZodSymbol,
    ...processCreateParams(params)
  });
};
var ZodUndefined = class extends ZodType {
  _parse(input) {
    const parsedType = this._getType(input);
    if (parsedType !== ZodParsedType.undefined) {
      const ctx = this._getOrReturnCtx(input);
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.undefined,
        received: ctx.parsedType
      });
      return INVALID;
    }
    return OK(input.data);
  }
};
ZodUndefined.create = (params) => {
  return new ZodUndefined({
    typeName: ZodFirstPartyTypeKind.ZodUndefined,
    ...processCreateParams(params)
  });
};
var ZodNull = class extends ZodType {
  _parse(input) {
    const parsedType = this._getType(input);
    if (parsedType !== ZodParsedType.null) {
      const ctx = this._getOrReturnCtx(input);
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.null,
        received: ctx.parsedType
      });
      return INVALID;
    }
    return OK(input.data);
  }
};
ZodNull.create = (params) => {
  return new ZodNull({
    typeName: ZodFirstPartyTypeKind.ZodNull,
    ...processCreateParams(params)
  });
};
var ZodAny = class extends ZodType {
  constructor() {
    super(...arguments);
    this._any = true;
  }
  _parse(input) {
    return OK(input.data);
  }
};
ZodAny.create = (params) => {
  return new ZodAny({
    typeName: ZodFirstPartyTypeKind.ZodAny,
    ...processCreateParams(params)
  });
};
var ZodUnknown = class extends ZodType {
  constructor() {
    super(...arguments);
    this._unknown = true;
  }
  _parse(input) {
    return OK(input.data);
  }
};
ZodUnknown.create = (params) => {
  return new ZodUnknown({
    typeName: ZodFirstPartyTypeKind.ZodUnknown,
    ...processCreateParams(params)
  });
};
var ZodNever = class extends ZodType {
  _parse(input) {
    const ctx = this._getOrReturnCtx(input);
    addIssueToContext(ctx, {
      code: ZodIssueCode.invalid_type,
      expected: ZodParsedType.never,
      received: ctx.parsedType
    });
    return INVALID;
  }
};
ZodNever.create = (params) => {
  return new ZodNever({
    typeName: ZodFirstPartyTypeKind.ZodNever,
    ...processCreateParams(params)
  });
};
var ZodVoid = class extends ZodType {
  _parse(input) {
    const parsedType = this._getType(input);
    if (parsedType !== ZodParsedType.undefined) {
      const ctx = this._getOrReturnCtx(input);
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.void,
        received: ctx.parsedType
      });
      return INVALID;
    }
    return OK(input.data);
  }
};
ZodVoid.create = (params) => {
  return new ZodVoid({
    typeName: ZodFirstPartyTypeKind.ZodVoid,
    ...processCreateParams(params)
  });
};
var ZodArray = class _ZodArray extends ZodType {
  _parse(input) {
    const { ctx, status } = this._processInputParams(input);
    const def = this._def;
    if (ctx.parsedType !== ZodParsedType.array) {
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.array,
        received: ctx.parsedType
      });
      return INVALID;
    }
    if (def.exactLength !== null) {
      const tooBig = ctx.data.length > def.exactLength.value;
      const tooSmall = ctx.data.length < def.exactLength.value;
      if (tooBig || tooSmall) {
        addIssueToContext(ctx, {
          code: tooBig ? ZodIssueCode.too_big : ZodIssueCode.too_small,
          minimum: tooSmall ? def.exactLength.value : void 0,
          maximum: tooBig ? def.exactLength.value : void 0,
          type: "array",
          inclusive: true,
          exact: true,
          message: def.exactLength.message
        });
        status.dirty();
      }
    }
    if (def.minLength !== null) {
      if (ctx.data.length < def.minLength.value) {
        addIssueToContext(ctx, {
          code: ZodIssueCode.too_small,
          minimum: def.minLength.value,
          type: "array",
          inclusive: true,
          exact: false,
          message: def.minLength.message
        });
        status.dirty();
      }
    }
    if (def.maxLength !== null) {
      if (ctx.data.length > def.maxLength.value) {
        addIssueToContext(ctx, {
          code: ZodIssueCode.too_big,
          maximum: def.maxLength.value,
          type: "array",
          inclusive: true,
          exact: false,
          message: def.maxLength.message
        });
        status.dirty();
      }
    }
    if (ctx.common.async) {
      return Promise.all([...ctx.data].map((item, i) => {
        return def.type._parseAsync(new ParseInputLazyPath(ctx, item, ctx.path, i));
      })).then((result2) => {
        return ParseStatus.mergeArray(status, result2);
      });
    }
    const result = [...ctx.data].map((item, i) => {
      return def.type._parseSync(new ParseInputLazyPath(ctx, item, ctx.path, i));
    });
    return ParseStatus.mergeArray(status, result);
  }
  get element() {
    return this._def.type;
  }
  min(minLength, message) {
    return new _ZodArray({
      ...this._def,
      minLength: { value: minLength, message: errorUtil.toString(message) }
    });
  }
  max(maxLength, message) {
    return new _ZodArray({
      ...this._def,
      maxLength: { value: maxLength, message: errorUtil.toString(message) }
    });
  }
  length(len, message) {
    return new _ZodArray({
      ...this._def,
      exactLength: { value: len, message: errorUtil.toString(message) }
    });
  }
  nonempty(message) {
    return this.min(1, message);
  }
};
ZodArray.create = (schema3, params) => {
  return new ZodArray({
    type: schema3,
    minLength: null,
    maxLength: null,
    exactLength: null,
    typeName: ZodFirstPartyTypeKind.ZodArray,
    ...processCreateParams(params)
  });
};
function deepPartialify(schema3) {
  if (schema3 instanceof ZodObject) {
    const newShape = {};
    for (const key in schema3.shape) {
      const fieldSchema = schema3.shape[key];
      newShape[key] = ZodOptional.create(deepPartialify(fieldSchema));
    }
    return new ZodObject({
      ...schema3._def,
      shape: () => newShape
    });
  } else if (schema3 instanceof ZodArray) {
    return new ZodArray({
      ...schema3._def,
      type: deepPartialify(schema3.element)
    });
  } else if (schema3 instanceof ZodOptional) {
    return ZodOptional.create(deepPartialify(schema3.unwrap()));
  } else if (schema3 instanceof ZodNullable) {
    return ZodNullable.create(deepPartialify(schema3.unwrap()));
  } else if (schema3 instanceof ZodTuple) {
    return ZodTuple.create(schema3.items.map((item) => deepPartialify(item)));
  } else {
    return schema3;
  }
}
var ZodObject = class _ZodObject extends ZodType {
  constructor() {
    super(...arguments);
    this._cached = null;
    this.nonstrict = this.passthrough;
    this.augment = this.extend;
  }
  _getCached() {
    if (this._cached !== null)
      return this._cached;
    const shape = this._def.shape();
    const keys = util.objectKeys(shape);
    this._cached = { shape, keys };
    return this._cached;
  }
  _parse(input) {
    const parsedType = this._getType(input);
    if (parsedType !== ZodParsedType.object) {
      const ctx2 = this._getOrReturnCtx(input);
      addIssueToContext(ctx2, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.object,
        received: ctx2.parsedType
      });
      return INVALID;
    }
    const { status, ctx } = this._processInputParams(input);
    const { shape, keys: shapeKeys } = this._getCached();
    const extraKeys = [];
    if (!(this._def.catchall instanceof ZodNever && this._def.unknownKeys === "strip")) {
      for (const key in ctx.data) {
        if (!shapeKeys.includes(key)) {
          extraKeys.push(key);
        }
      }
    }
    const pairs = [];
    for (const key of shapeKeys) {
      const keyValidator = shape[key];
      const value = ctx.data[key];
      pairs.push({
        key: { status: "valid", value: key },
        value: keyValidator._parse(new ParseInputLazyPath(ctx, value, ctx.path, key)),
        alwaysSet: key in ctx.data
      });
    }
    if (this._def.catchall instanceof ZodNever) {
      const unknownKeys = this._def.unknownKeys;
      if (unknownKeys === "passthrough") {
        for (const key of extraKeys) {
          pairs.push({
            key: { status: "valid", value: key },
            value: { status: "valid", value: ctx.data[key] }
          });
        }
      } else if (unknownKeys === "strict") {
        if (extraKeys.length > 0) {
          addIssueToContext(ctx, {
            code: ZodIssueCode.unrecognized_keys,
            keys: extraKeys
          });
          status.dirty();
        }
      } else if (unknownKeys === "strip") {
      } else {
        throw new Error(`Internal ZodObject error: invalid unknownKeys value.`);
      }
    } else {
      const catchall = this._def.catchall;
      for (const key of extraKeys) {
        const value = ctx.data[key];
        pairs.push({
          key: { status: "valid", value: key },
          value: catchall._parse(
            new ParseInputLazyPath(ctx, value, ctx.path, key)
            //, ctx.child(key), value, getParsedType(value)
          ),
          alwaysSet: key in ctx.data
        });
      }
    }
    if (ctx.common.async) {
      return Promise.resolve().then(async () => {
        const syncPairs = [];
        for (const pair of pairs) {
          const key = await pair.key;
          const value = await pair.value;
          syncPairs.push({
            key,
            value,
            alwaysSet: pair.alwaysSet
          });
        }
        return syncPairs;
      }).then((syncPairs) => {
        return ParseStatus.mergeObjectSync(status, syncPairs);
      });
    } else {
      return ParseStatus.mergeObjectSync(status, pairs);
    }
  }
  get shape() {
    return this._def.shape();
  }
  strict(message) {
    errorUtil.errToObj;
    return new _ZodObject({
      ...this._def,
      unknownKeys: "strict",
      ...message !== void 0 ? {
        errorMap: (issue, ctx) => {
          const defaultError = this._def.errorMap?.(issue, ctx).message ?? ctx.defaultError;
          if (issue.code === "unrecognized_keys")
            return {
              message: errorUtil.errToObj(message).message ?? defaultError
            };
          return {
            message: defaultError
          };
        }
      } : {}
    });
  }
  strip() {
    return new _ZodObject({
      ...this._def,
      unknownKeys: "strip"
    });
  }
  passthrough() {
    return new _ZodObject({
      ...this._def,
      unknownKeys: "passthrough"
    });
  }
  // const AugmentFactory =
  //   <Def extends ZodObjectDef>(def: Def) =>
  //   <Augmentation extends ZodRawShape>(
  //     augmentation: Augmentation
  //   ): ZodObject<
  //     extendShape<ReturnType<Def["shape"]>, Augmentation>,
  //     Def["unknownKeys"],
  //     Def["catchall"]
  //   > => {
  //     return new ZodObject({
  //       ...def,
  //       shape: () => ({
  //         ...def.shape(),
  //         ...augmentation,
  //       }),
  //     }) as any;
  //   };
  extend(augmentation) {
    return new _ZodObject({
      ...this._def,
      shape: () => ({
        ...this._def.shape(),
        ...augmentation
      })
    });
  }
  /**
   * Prior to zod@1.0.12 there was a bug in the
   * inferred type of merged objects. Please
   * upgrade if you are experiencing issues.
   */
  merge(merging) {
    const merged = new _ZodObject({
      unknownKeys: merging._def.unknownKeys,
      catchall: merging._def.catchall,
      shape: () => ({
        ...this._def.shape(),
        ...merging._def.shape()
      }),
      typeName: ZodFirstPartyTypeKind.ZodObject
    });
    return merged;
  }
  // merge<
  //   Incoming extends AnyZodObject,
  //   Augmentation extends Incoming["shape"],
  //   NewOutput extends {
  //     [k in keyof Augmentation | keyof Output]: k extends keyof Augmentation
  //       ? Augmentation[k]["_output"]
  //       : k extends keyof Output
  //       ? Output[k]
  //       : never;
  //   },
  //   NewInput extends {
  //     [k in keyof Augmentation | keyof Input]: k extends keyof Augmentation
  //       ? Augmentation[k]["_input"]
  //       : k extends keyof Input
  //       ? Input[k]
  //       : never;
  //   }
  // >(
  //   merging: Incoming
  // ): ZodObject<
  //   extendShape<T, ReturnType<Incoming["_def"]["shape"]>>,
  //   Incoming["_def"]["unknownKeys"],
  //   Incoming["_def"]["catchall"],
  //   NewOutput,
  //   NewInput
  // > {
  //   const merged: any = new ZodObject({
  //     unknownKeys: merging._def.unknownKeys,
  //     catchall: merging._def.catchall,
  //     shape: () =>
  //       objectUtil.mergeShapes(this._def.shape(), merging._def.shape()),
  //     typeName: ZodFirstPartyTypeKind.ZodObject,
  //   }) as any;
  //   return merged;
  // }
  setKey(key, schema3) {
    return this.augment({ [key]: schema3 });
  }
  // merge<Incoming extends AnyZodObject>(
  //   merging: Incoming
  // ): //ZodObject<T & Incoming["_shape"], UnknownKeys, Catchall> = (merging) => {
  // ZodObject<
  //   extendShape<T, ReturnType<Incoming["_def"]["shape"]>>,
  //   Incoming["_def"]["unknownKeys"],
  //   Incoming["_def"]["catchall"]
  // > {
  //   // const mergedShape = objectUtil.mergeShapes(
  //   //   this._def.shape(),
  //   //   merging._def.shape()
  //   // );
  //   const merged: any = new ZodObject({
  //     unknownKeys: merging._def.unknownKeys,
  //     catchall: merging._def.catchall,
  //     shape: () =>
  //       objectUtil.mergeShapes(this._def.shape(), merging._def.shape()),
  //     typeName: ZodFirstPartyTypeKind.ZodObject,
  //   }) as any;
  //   return merged;
  // }
  catchall(index) {
    return new _ZodObject({
      ...this._def,
      catchall: index
    });
  }
  pick(mask) {
    const shape = {};
    for (const key of util.objectKeys(mask)) {
      if (mask[key] && this.shape[key]) {
        shape[key] = this.shape[key];
      }
    }
    return new _ZodObject({
      ...this._def,
      shape: () => shape
    });
  }
  omit(mask) {
    const shape = {};
    for (const key of util.objectKeys(this.shape)) {
      if (!mask[key]) {
        shape[key] = this.shape[key];
      }
    }
    return new _ZodObject({
      ...this._def,
      shape: () => shape
    });
  }
  /**
   * @deprecated
   */
  deepPartial() {
    return deepPartialify(this);
  }
  partial(mask) {
    const newShape = {};
    for (const key of util.objectKeys(this.shape)) {
      const fieldSchema = this.shape[key];
      if (mask && !mask[key]) {
        newShape[key] = fieldSchema;
      } else {
        newShape[key] = fieldSchema.optional();
      }
    }
    return new _ZodObject({
      ...this._def,
      shape: () => newShape
    });
  }
  required(mask) {
    const newShape = {};
    for (const key of util.objectKeys(this.shape)) {
      if (mask && !mask[key]) {
        newShape[key] = this.shape[key];
      } else {
        const fieldSchema = this.shape[key];
        let newField = fieldSchema;
        while (newField instanceof ZodOptional) {
          newField = newField._def.innerType;
        }
        newShape[key] = newField;
      }
    }
    return new _ZodObject({
      ...this._def,
      shape: () => newShape
    });
  }
  keyof() {
    return createZodEnum(util.objectKeys(this.shape));
  }
};
ZodObject.create = (shape, params) => {
  return new ZodObject({
    shape: () => shape,
    unknownKeys: "strip",
    catchall: ZodNever.create(),
    typeName: ZodFirstPartyTypeKind.ZodObject,
    ...processCreateParams(params)
  });
};
ZodObject.strictCreate = (shape, params) => {
  return new ZodObject({
    shape: () => shape,
    unknownKeys: "strict",
    catchall: ZodNever.create(),
    typeName: ZodFirstPartyTypeKind.ZodObject,
    ...processCreateParams(params)
  });
};
ZodObject.lazycreate = (shape, params) => {
  return new ZodObject({
    shape,
    unknownKeys: "strip",
    catchall: ZodNever.create(),
    typeName: ZodFirstPartyTypeKind.ZodObject,
    ...processCreateParams(params)
  });
};
var ZodUnion = class extends ZodType {
  _parse(input) {
    const { ctx } = this._processInputParams(input);
    const options = this._def.options;
    function handleResults(results) {
      for (const result of results) {
        if (result.result.status === "valid") {
          return result.result;
        }
      }
      for (const result of results) {
        if (result.result.status === "dirty") {
          ctx.common.issues.push(...result.ctx.common.issues);
          return result.result;
        }
      }
      const unionErrors = results.map((result) => new ZodError(result.ctx.common.issues));
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_union,
        unionErrors
      });
      return INVALID;
    }
    if (ctx.common.async) {
      return Promise.all(options.map(async (option) => {
        const childCtx = {
          ...ctx,
          common: {
            ...ctx.common,
            issues: []
          },
          parent: null
        };
        return {
          result: await option._parseAsync({
            data: ctx.data,
            path: ctx.path,
            parent: childCtx
          }),
          ctx: childCtx
        };
      })).then(handleResults);
    } else {
      let dirty = void 0;
      const issues = [];
      for (const option of options) {
        const childCtx = {
          ...ctx,
          common: {
            ...ctx.common,
            issues: []
          },
          parent: null
        };
        const result = option._parseSync({
          data: ctx.data,
          path: ctx.path,
          parent: childCtx
        });
        if (result.status === "valid") {
          return result;
        } else if (result.status === "dirty" && !dirty) {
          dirty = { result, ctx: childCtx };
        }
        if (childCtx.common.issues.length) {
          issues.push(childCtx.common.issues);
        }
      }
      if (dirty) {
        ctx.common.issues.push(...dirty.ctx.common.issues);
        return dirty.result;
      }
      const unionErrors = issues.map((issues2) => new ZodError(issues2));
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_union,
        unionErrors
      });
      return INVALID;
    }
  }
  get options() {
    return this._def.options;
  }
};
ZodUnion.create = (types, params) => {
  return new ZodUnion({
    options: types,
    typeName: ZodFirstPartyTypeKind.ZodUnion,
    ...processCreateParams(params)
  });
};
var getDiscriminator = (type) => {
  if (type instanceof ZodLazy) {
    return getDiscriminator(type.schema);
  } else if (type instanceof ZodEffects) {
    return getDiscriminator(type.innerType());
  } else if (type instanceof ZodLiteral) {
    return [type.value];
  } else if (type instanceof ZodEnum) {
    return type.options;
  } else if (type instanceof ZodNativeEnum) {
    return util.objectValues(type.enum);
  } else if (type instanceof ZodDefault) {
    return getDiscriminator(type._def.innerType);
  } else if (type instanceof ZodUndefined) {
    return [void 0];
  } else if (type instanceof ZodNull) {
    return [null];
  } else if (type instanceof ZodOptional) {
    return [void 0, ...getDiscriminator(type.unwrap())];
  } else if (type instanceof ZodNullable) {
    return [null, ...getDiscriminator(type.unwrap())];
  } else if (type instanceof ZodBranded) {
    return getDiscriminator(type.unwrap());
  } else if (type instanceof ZodReadonly) {
    return getDiscriminator(type.unwrap());
  } else if (type instanceof ZodCatch) {
    return getDiscriminator(type._def.innerType);
  } else {
    return [];
  }
};
var ZodDiscriminatedUnion = class _ZodDiscriminatedUnion extends ZodType {
  _parse(input) {
    const { ctx } = this._processInputParams(input);
    if (ctx.parsedType !== ZodParsedType.object) {
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.object,
        received: ctx.parsedType
      });
      return INVALID;
    }
    const discriminator = this.discriminator;
    const discriminatorValue = ctx.data[discriminator];
    const option = this.optionsMap.get(discriminatorValue);
    if (!option) {
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_union_discriminator,
        options: Array.from(this.optionsMap.keys()),
        path: [discriminator]
      });
      return INVALID;
    }
    if (ctx.common.async) {
      return option._parseAsync({
        data: ctx.data,
        path: ctx.path,
        parent: ctx
      });
    } else {
      return option._parseSync({
        data: ctx.data,
        path: ctx.path,
        parent: ctx
      });
    }
  }
  get discriminator() {
    return this._def.discriminator;
  }
  get options() {
    return this._def.options;
  }
  get optionsMap() {
    return this._def.optionsMap;
  }
  /**
   * The constructor of the discriminated union schema. Its behaviour is very similar to that of the normal z.union() constructor.
   * However, it only allows a union of objects, all of which need to share a discriminator property. This property must
   * have a different value for each object in the union.
   * @param discriminator the name of the discriminator property
   * @param types an array of object schemas
   * @param params
   */
  static create(discriminator, options, params) {
    const optionsMap = /* @__PURE__ */ new Map();
    for (const type of options) {
      const discriminatorValues = getDiscriminator(type.shape[discriminator]);
      if (!discriminatorValues.length) {
        throw new Error(`A discriminator value for key \`${discriminator}\` could not be extracted from all schema options`);
      }
      for (const value of discriminatorValues) {
        if (optionsMap.has(value)) {
          throw new Error(`Discriminator property ${String(discriminator)} has duplicate value ${String(value)}`);
        }
        optionsMap.set(value, type);
      }
    }
    return new _ZodDiscriminatedUnion({
      typeName: ZodFirstPartyTypeKind.ZodDiscriminatedUnion,
      discriminator,
      options,
      optionsMap,
      ...processCreateParams(params)
    });
  }
};
function mergeValues(a, b) {
  const aType = getParsedType(a);
  const bType = getParsedType(b);
  if (a === b) {
    return { valid: true, data: a };
  } else if (aType === ZodParsedType.object && bType === ZodParsedType.object) {
    const bKeys = util.objectKeys(b);
    const sharedKeys = util.objectKeys(a).filter((key) => bKeys.indexOf(key) !== -1);
    const newObj = { ...a, ...b };
    for (const key of sharedKeys) {
      const sharedValue = mergeValues(a[key], b[key]);
      if (!sharedValue.valid) {
        return { valid: false };
      }
      newObj[key] = sharedValue.data;
    }
    return { valid: true, data: newObj };
  } else if (aType === ZodParsedType.array && bType === ZodParsedType.array) {
    if (a.length !== b.length) {
      return { valid: false };
    }
    const newArray = [];
    for (let index = 0; index < a.length; index++) {
      const itemA = a[index];
      const itemB = b[index];
      const sharedValue = mergeValues(itemA, itemB);
      if (!sharedValue.valid) {
        return { valid: false };
      }
      newArray.push(sharedValue.data);
    }
    return { valid: true, data: newArray };
  } else if (aType === ZodParsedType.date && bType === ZodParsedType.date && +a === +b) {
    return { valid: true, data: a };
  } else {
    return { valid: false };
  }
}
var ZodIntersection = class extends ZodType {
  _parse(input) {
    const { status, ctx } = this._processInputParams(input);
    const handleParsed = (parsedLeft, parsedRight) => {
      if (isAborted(parsedLeft) || isAborted(parsedRight)) {
        return INVALID;
      }
      const merged = mergeValues(parsedLeft.value, parsedRight.value);
      if (!merged.valid) {
        addIssueToContext(ctx, {
          code: ZodIssueCode.invalid_intersection_types
        });
        return INVALID;
      }
      if (isDirty(parsedLeft) || isDirty(parsedRight)) {
        status.dirty();
      }
      return { status: status.value, value: merged.data };
    };
    if (ctx.common.async) {
      return Promise.all([
        this._def.left._parseAsync({
          data: ctx.data,
          path: ctx.path,
          parent: ctx
        }),
        this._def.right._parseAsync({
          data: ctx.data,
          path: ctx.path,
          parent: ctx
        })
      ]).then(([left, right]) => handleParsed(left, right));
    } else {
      return handleParsed(this._def.left._parseSync({
        data: ctx.data,
        path: ctx.path,
        parent: ctx
      }), this._def.right._parseSync({
        data: ctx.data,
        path: ctx.path,
        parent: ctx
      }));
    }
  }
};
ZodIntersection.create = (left, right, params) => {
  return new ZodIntersection({
    left,
    right,
    typeName: ZodFirstPartyTypeKind.ZodIntersection,
    ...processCreateParams(params)
  });
};
var ZodTuple = class _ZodTuple extends ZodType {
  _parse(input) {
    const { status, ctx } = this._processInputParams(input);
    if (ctx.parsedType !== ZodParsedType.array) {
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.array,
        received: ctx.parsedType
      });
      return INVALID;
    }
    if (ctx.data.length < this._def.items.length) {
      addIssueToContext(ctx, {
        code: ZodIssueCode.too_small,
        minimum: this._def.items.length,
        inclusive: true,
        exact: false,
        type: "array"
      });
      return INVALID;
    }
    const rest = this._def.rest;
    if (!rest && ctx.data.length > this._def.items.length) {
      addIssueToContext(ctx, {
        code: ZodIssueCode.too_big,
        maximum: this._def.items.length,
        inclusive: true,
        exact: false,
        type: "array"
      });
      status.dirty();
    }
    const items = [...ctx.data].map((item, itemIndex) => {
      const schema3 = this._def.items[itemIndex] || this._def.rest;
      if (!schema3)
        return null;
      return schema3._parse(new ParseInputLazyPath(ctx, item, ctx.path, itemIndex));
    }).filter((x) => !!x);
    if (ctx.common.async) {
      return Promise.all(items).then((results) => {
        return ParseStatus.mergeArray(status, results);
      });
    } else {
      return ParseStatus.mergeArray(status, items);
    }
  }
  get items() {
    return this._def.items;
  }
  rest(rest) {
    return new _ZodTuple({
      ...this._def,
      rest
    });
  }
};
ZodTuple.create = (schemas, params) => {
  if (!Array.isArray(schemas)) {
    throw new Error("You must pass an array of schemas to z.tuple([ ... ])");
  }
  return new ZodTuple({
    items: schemas,
    typeName: ZodFirstPartyTypeKind.ZodTuple,
    rest: null,
    ...processCreateParams(params)
  });
};
var ZodRecord = class _ZodRecord extends ZodType {
  get keySchema() {
    return this._def.keyType;
  }
  get valueSchema() {
    return this._def.valueType;
  }
  _parse(input) {
    const { status, ctx } = this._processInputParams(input);
    if (ctx.parsedType !== ZodParsedType.object) {
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.object,
        received: ctx.parsedType
      });
      return INVALID;
    }
    const pairs = [];
    const keyType = this._def.keyType;
    const valueType = this._def.valueType;
    for (const key in ctx.data) {
      pairs.push({
        key: keyType._parse(new ParseInputLazyPath(ctx, key, ctx.path, key)),
        value: valueType._parse(new ParseInputLazyPath(ctx, ctx.data[key], ctx.path, key)),
        alwaysSet: key in ctx.data
      });
    }
    if (ctx.common.async) {
      return ParseStatus.mergeObjectAsync(status, pairs);
    } else {
      return ParseStatus.mergeObjectSync(status, pairs);
    }
  }
  get element() {
    return this._def.valueType;
  }
  static create(first, second, third) {
    if (second instanceof ZodType) {
      return new _ZodRecord({
        keyType: first,
        valueType: second,
        typeName: ZodFirstPartyTypeKind.ZodRecord,
        ...processCreateParams(third)
      });
    }
    return new _ZodRecord({
      keyType: ZodString.create(),
      valueType: first,
      typeName: ZodFirstPartyTypeKind.ZodRecord,
      ...processCreateParams(second)
    });
  }
};
var ZodMap = class extends ZodType {
  get keySchema() {
    return this._def.keyType;
  }
  get valueSchema() {
    return this._def.valueType;
  }
  _parse(input) {
    const { status, ctx } = this._processInputParams(input);
    if (ctx.parsedType !== ZodParsedType.map) {
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.map,
        received: ctx.parsedType
      });
      return INVALID;
    }
    const keyType = this._def.keyType;
    const valueType = this._def.valueType;
    const pairs = [...ctx.data.entries()].map(([key, value], index) => {
      return {
        key: keyType._parse(new ParseInputLazyPath(ctx, key, ctx.path, [index, "key"])),
        value: valueType._parse(new ParseInputLazyPath(ctx, value, ctx.path, [index, "value"]))
      };
    });
    if (ctx.common.async) {
      const finalMap = /* @__PURE__ */ new Map();
      return Promise.resolve().then(async () => {
        for (const pair of pairs) {
          const key = await pair.key;
          const value = await pair.value;
          if (key.status === "aborted" || value.status === "aborted") {
            return INVALID;
          }
          if (key.status === "dirty" || value.status === "dirty") {
            status.dirty();
          }
          finalMap.set(key.value, value.value);
        }
        return { status: status.value, value: finalMap };
      });
    } else {
      const finalMap = /* @__PURE__ */ new Map();
      for (const pair of pairs) {
        const key = pair.key;
        const value = pair.value;
        if (key.status === "aborted" || value.status === "aborted") {
          return INVALID;
        }
        if (key.status === "dirty" || value.status === "dirty") {
          status.dirty();
        }
        finalMap.set(key.value, value.value);
      }
      return { status: status.value, value: finalMap };
    }
  }
};
ZodMap.create = (keyType, valueType, params) => {
  return new ZodMap({
    valueType,
    keyType,
    typeName: ZodFirstPartyTypeKind.ZodMap,
    ...processCreateParams(params)
  });
};
var ZodSet = class _ZodSet extends ZodType {
  _parse(input) {
    const { status, ctx } = this._processInputParams(input);
    if (ctx.parsedType !== ZodParsedType.set) {
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.set,
        received: ctx.parsedType
      });
      return INVALID;
    }
    const def = this._def;
    if (def.minSize !== null) {
      if (ctx.data.size < def.minSize.value) {
        addIssueToContext(ctx, {
          code: ZodIssueCode.too_small,
          minimum: def.minSize.value,
          type: "set",
          inclusive: true,
          exact: false,
          message: def.minSize.message
        });
        status.dirty();
      }
    }
    if (def.maxSize !== null) {
      if (ctx.data.size > def.maxSize.value) {
        addIssueToContext(ctx, {
          code: ZodIssueCode.too_big,
          maximum: def.maxSize.value,
          type: "set",
          inclusive: true,
          exact: false,
          message: def.maxSize.message
        });
        status.dirty();
      }
    }
    const valueType = this._def.valueType;
    function finalizeSet(elements2) {
      const parsedSet = /* @__PURE__ */ new Set();
      for (const element of elements2) {
        if (element.status === "aborted")
          return INVALID;
        if (element.status === "dirty")
          status.dirty();
        parsedSet.add(element.value);
      }
      return { status: status.value, value: parsedSet };
    }
    const elements = [...ctx.data.values()].map((item, i) => valueType._parse(new ParseInputLazyPath(ctx, item, ctx.path, i)));
    if (ctx.common.async) {
      return Promise.all(elements).then((elements2) => finalizeSet(elements2));
    } else {
      return finalizeSet(elements);
    }
  }
  min(minSize, message) {
    return new _ZodSet({
      ...this._def,
      minSize: { value: minSize, message: errorUtil.toString(message) }
    });
  }
  max(maxSize, message) {
    return new _ZodSet({
      ...this._def,
      maxSize: { value: maxSize, message: errorUtil.toString(message) }
    });
  }
  size(size, message) {
    return this.min(size, message).max(size, message);
  }
  nonempty(message) {
    return this.min(1, message);
  }
};
ZodSet.create = (valueType, params) => {
  return new ZodSet({
    valueType,
    minSize: null,
    maxSize: null,
    typeName: ZodFirstPartyTypeKind.ZodSet,
    ...processCreateParams(params)
  });
};
var ZodFunction = class _ZodFunction extends ZodType {
  constructor() {
    super(...arguments);
    this.validate = this.implement;
  }
  _parse(input) {
    const { ctx } = this._processInputParams(input);
    if (ctx.parsedType !== ZodParsedType.function) {
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.function,
        received: ctx.parsedType
      });
      return INVALID;
    }
    function makeArgsIssue(args, error) {
      return makeIssue({
        data: args,
        path: ctx.path,
        errorMaps: [ctx.common.contextualErrorMap, ctx.schemaErrorMap, getErrorMap(), en_default].filter((x) => !!x),
        issueData: {
          code: ZodIssueCode.invalid_arguments,
          argumentsError: error
        }
      });
    }
    function makeReturnsIssue(returns, error) {
      return makeIssue({
        data: returns,
        path: ctx.path,
        errorMaps: [ctx.common.contextualErrorMap, ctx.schemaErrorMap, getErrorMap(), en_default].filter((x) => !!x),
        issueData: {
          code: ZodIssueCode.invalid_return_type,
          returnTypeError: error
        }
      });
    }
    const params = { errorMap: ctx.common.contextualErrorMap };
    const fn = ctx.data;
    if (this._def.returns instanceof ZodPromise) {
      const me = this;
      return OK(async function(...args) {
        const error = new ZodError([]);
        const parsedArgs = await me._def.args.parseAsync(args, params).catch((e) => {
          error.addIssue(makeArgsIssue(args, e));
          throw error;
        });
        const result = await Reflect.apply(fn, this, parsedArgs);
        const parsedReturns = await me._def.returns._def.type.parseAsync(result, params).catch((e) => {
          error.addIssue(makeReturnsIssue(result, e));
          throw error;
        });
        return parsedReturns;
      });
    } else {
      const me = this;
      return OK(function(...args) {
        const parsedArgs = me._def.args.safeParse(args, params);
        if (!parsedArgs.success) {
          throw new ZodError([makeArgsIssue(args, parsedArgs.error)]);
        }
        const result = Reflect.apply(fn, this, parsedArgs.data);
        const parsedReturns = me._def.returns.safeParse(result, params);
        if (!parsedReturns.success) {
          throw new ZodError([makeReturnsIssue(result, parsedReturns.error)]);
        }
        return parsedReturns.data;
      });
    }
  }
  parameters() {
    return this._def.args;
  }
  returnType() {
    return this._def.returns;
  }
  args(...items) {
    return new _ZodFunction({
      ...this._def,
      args: ZodTuple.create(items).rest(ZodUnknown.create())
    });
  }
  returns(returnType) {
    return new _ZodFunction({
      ...this._def,
      returns: returnType
    });
  }
  implement(func) {
    const validatedFunc = this.parse(func);
    return validatedFunc;
  }
  strictImplement(func) {
    const validatedFunc = this.parse(func);
    return validatedFunc;
  }
  static create(args, returns, params) {
    return new _ZodFunction({
      args: args ? args : ZodTuple.create([]).rest(ZodUnknown.create()),
      returns: returns || ZodUnknown.create(),
      typeName: ZodFirstPartyTypeKind.ZodFunction,
      ...processCreateParams(params)
    });
  }
};
var ZodLazy = class extends ZodType {
  get schema() {
    return this._def.getter();
  }
  _parse(input) {
    const { ctx } = this._processInputParams(input);
    const lazySchema = this._def.getter();
    return lazySchema._parse({ data: ctx.data, path: ctx.path, parent: ctx });
  }
};
ZodLazy.create = (getter, params) => {
  return new ZodLazy({
    getter,
    typeName: ZodFirstPartyTypeKind.ZodLazy,
    ...processCreateParams(params)
  });
};
var ZodLiteral = class extends ZodType {
  _parse(input) {
    if (input.data !== this._def.value) {
      const ctx = this._getOrReturnCtx(input);
      addIssueToContext(ctx, {
        received: ctx.data,
        code: ZodIssueCode.invalid_literal,
        expected: this._def.value
      });
      return INVALID;
    }
    return { status: "valid", value: input.data };
  }
  get value() {
    return this._def.value;
  }
};
ZodLiteral.create = (value, params) => {
  return new ZodLiteral({
    value,
    typeName: ZodFirstPartyTypeKind.ZodLiteral,
    ...processCreateParams(params)
  });
};
function createZodEnum(values, params) {
  return new ZodEnum({
    values,
    typeName: ZodFirstPartyTypeKind.ZodEnum,
    ...processCreateParams(params)
  });
}
var ZodEnum = class _ZodEnum extends ZodType {
  _parse(input) {
    if (typeof input.data !== "string") {
      const ctx = this._getOrReturnCtx(input);
      const expectedValues = this._def.values;
      addIssueToContext(ctx, {
        expected: util.joinValues(expectedValues),
        received: ctx.parsedType,
        code: ZodIssueCode.invalid_type
      });
      return INVALID;
    }
    if (!this._cache) {
      this._cache = new Set(this._def.values);
    }
    if (!this._cache.has(input.data)) {
      const ctx = this._getOrReturnCtx(input);
      const expectedValues = this._def.values;
      addIssueToContext(ctx, {
        received: ctx.data,
        code: ZodIssueCode.invalid_enum_value,
        options: expectedValues
      });
      return INVALID;
    }
    return OK(input.data);
  }
  get options() {
    return this._def.values;
  }
  get enum() {
    const enumValues = {};
    for (const val of this._def.values) {
      enumValues[val] = val;
    }
    return enumValues;
  }
  get Values() {
    const enumValues = {};
    for (const val of this._def.values) {
      enumValues[val] = val;
    }
    return enumValues;
  }
  get Enum() {
    const enumValues = {};
    for (const val of this._def.values) {
      enumValues[val] = val;
    }
    return enumValues;
  }
  extract(values, newDef = this._def) {
    return _ZodEnum.create(values, {
      ...this._def,
      ...newDef
    });
  }
  exclude(values, newDef = this._def) {
    return _ZodEnum.create(this.options.filter((opt) => !values.includes(opt)), {
      ...this._def,
      ...newDef
    });
  }
};
ZodEnum.create = createZodEnum;
var ZodNativeEnum = class extends ZodType {
  _parse(input) {
    const nativeEnumValues = util.getValidEnumValues(this._def.values);
    const ctx = this._getOrReturnCtx(input);
    if (ctx.parsedType !== ZodParsedType.string && ctx.parsedType !== ZodParsedType.number) {
      const expectedValues = util.objectValues(nativeEnumValues);
      addIssueToContext(ctx, {
        expected: util.joinValues(expectedValues),
        received: ctx.parsedType,
        code: ZodIssueCode.invalid_type
      });
      return INVALID;
    }
    if (!this._cache) {
      this._cache = new Set(util.getValidEnumValues(this._def.values));
    }
    if (!this._cache.has(input.data)) {
      const expectedValues = util.objectValues(nativeEnumValues);
      addIssueToContext(ctx, {
        received: ctx.data,
        code: ZodIssueCode.invalid_enum_value,
        options: expectedValues
      });
      return INVALID;
    }
    return OK(input.data);
  }
  get enum() {
    return this._def.values;
  }
};
ZodNativeEnum.create = (values, params) => {
  return new ZodNativeEnum({
    values,
    typeName: ZodFirstPartyTypeKind.ZodNativeEnum,
    ...processCreateParams(params)
  });
};
var ZodPromise = class extends ZodType {
  unwrap() {
    return this._def.type;
  }
  _parse(input) {
    const { ctx } = this._processInputParams(input);
    if (ctx.parsedType !== ZodParsedType.promise && ctx.common.async === false) {
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.promise,
        received: ctx.parsedType
      });
      return INVALID;
    }
    const promisified = ctx.parsedType === ZodParsedType.promise ? ctx.data : Promise.resolve(ctx.data);
    return OK(promisified.then((data) => {
      return this._def.type.parseAsync(data, {
        path: ctx.path,
        errorMap: ctx.common.contextualErrorMap
      });
    }));
  }
};
ZodPromise.create = (schema3, params) => {
  return new ZodPromise({
    type: schema3,
    typeName: ZodFirstPartyTypeKind.ZodPromise,
    ...processCreateParams(params)
  });
};
var ZodEffects = class extends ZodType {
  innerType() {
    return this._def.schema;
  }
  sourceType() {
    return this._def.schema._def.typeName === ZodFirstPartyTypeKind.ZodEffects ? this._def.schema.sourceType() : this._def.schema;
  }
  _parse(input) {
    const { status, ctx } = this._processInputParams(input);
    const effect = this._def.effect || null;
    const checkCtx = {
      addIssue: (arg) => {
        addIssueToContext(ctx, arg);
        if (arg.fatal) {
          status.abort();
        } else {
          status.dirty();
        }
      },
      get path() {
        return ctx.path;
      }
    };
    checkCtx.addIssue = checkCtx.addIssue.bind(checkCtx);
    if (effect.type === "preprocess") {
      const processed = effect.transform(ctx.data, checkCtx);
      if (ctx.common.async) {
        return Promise.resolve(processed).then(async (processed2) => {
          if (status.value === "aborted")
            return INVALID;
          const result = await this._def.schema._parseAsync({
            data: processed2,
            path: ctx.path,
            parent: ctx
          });
          if (result.status === "aborted")
            return INVALID;
          if (result.status === "dirty")
            return DIRTY(result.value);
          if (status.value === "dirty")
            return DIRTY(result.value);
          return result;
        });
      } else {
        if (status.value === "aborted")
          return INVALID;
        const result = this._def.schema._parseSync({
          data: processed,
          path: ctx.path,
          parent: ctx
        });
        if (result.status === "aborted")
          return INVALID;
        if (result.status === "dirty")
          return DIRTY(result.value);
        if (status.value === "dirty")
          return DIRTY(result.value);
        return result;
      }
    }
    if (effect.type === "refinement") {
      const executeRefinement = (acc) => {
        const result = effect.refinement(acc, checkCtx);
        if (ctx.common.async) {
          return Promise.resolve(result);
        }
        if (result instanceof Promise) {
          throw new Error("Async refinement encountered during synchronous parse operation. Use .parseAsync instead.");
        }
        return acc;
      };
      if (ctx.common.async === false) {
        const inner = this._def.schema._parseSync({
          data: ctx.data,
          path: ctx.path,
          parent: ctx
        });
        if (inner.status === "aborted")
          return INVALID;
        if (inner.status === "dirty")
          status.dirty();
        executeRefinement(inner.value);
        return { status: status.value, value: inner.value };
      } else {
        return this._def.schema._parseAsync({ data: ctx.data, path: ctx.path, parent: ctx }).then((inner) => {
          if (inner.status === "aborted")
            return INVALID;
          if (inner.status === "dirty")
            status.dirty();
          return executeRefinement(inner.value).then(() => {
            return { status: status.value, value: inner.value };
          });
        });
      }
    }
    if (effect.type === "transform") {
      if (ctx.common.async === false) {
        const base3 = this._def.schema._parseSync({
          data: ctx.data,
          path: ctx.path,
          parent: ctx
        });
        if (!isValid(base3))
          return INVALID;
        const result = effect.transform(base3.value, checkCtx);
        if (result instanceof Promise) {
          throw new Error(`Asynchronous transform encountered during synchronous parse operation. Use .parseAsync instead.`);
        }
        return { status: status.value, value: result };
      } else {
        return this._def.schema._parseAsync({ data: ctx.data, path: ctx.path, parent: ctx }).then((base3) => {
          if (!isValid(base3))
            return INVALID;
          return Promise.resolve(effect.transform(base3.value, checkCtx)).then((result) => ({
            status: status.value,
            value: result
          }));
        });
      }
    }
    util.assertNever(effect);
  }
};
ZodEffects.create = (schema3, effect, params) => {
  return new ZodEffects({
    schema: schema3,
    typeName: ZodFirstPartyTypeKind.ZodEffects,
    effect,
    ...processCreateParams(params)
  });
};
ZodEffects.createWithPreprocess = (preprocess, schema3, params) => {
  return new ZodEffects({
    schema: schema3,
    effect: { type: "preprocess", transform: preprocess },
    typeName: ZodFirstPartyTypeKind.ZodEffects,
    ...processCreateParams(params)
  });
};
var ZodOptional = class extends ZodType {
  _parse(input) {
    const parsedType = this._getType(input);
    if (parsedType === ZodParsedType.undefined) {
      return OK(void 0);
    }
    return this._def.innerType._parse(input);
  }
  unwrap() {
    return this._def.innerType;
  }
};
ZodOptional.create = (type, params) => {
  return new ZodOptional({
    innerType: type,
    typeName: ZodFirstPartyTypeKind.ZodOptional,
    ...processCreateParams(params)
  });
};
var ZodNullable = class extends ZodType {
  _parse(input) {
    const parsedType = this._getType(input);
    if (parsedType === ZodParsedType.null) {
      return OK(null);
    }
    return this._def.innerType._parse(input);
  }
  unwrap() {
    return this._def.innerType;
  }
};
ZodNullable.create = (type, params) => {
  return new ZodNullable({
    innerType: type,
    typeName: ZodFirstPartyTypeKind.ZodNullable,
    ...processCreateParams(params)
  });
};
var ZodDefault = class extends ZodType {
  _parse(input) {
    const { ctx } = this._processInputParams(input);
    let data = ctx.data;
    if (ctx.parsedType === ZodParsedType.undefined) {
      data = this._def.defaultValue();
    }
    return this._def.innerType._parse({
      data,
      path: ctx.path,
      parent: ctx
    });
  }
  removeDefault() {
    return this._def.innerType;
  }
};
ZodDefault.create = (type, params) => {
  return new ZodDefault({
    innerType: type,
    typeName: ZodFirstPartyTypeKind.ZodDefault,
    defaultValue: typeof params.default === "function" ? params.default : () => params.default,
    ...processCreateParams(params)
  });
};
var ZodCatch = class extends ZodType {
  _parse(input) {
    const { ctx } = this._processInputParams(input);
    const newCtx = {
      ...ctx,
      common: {
        ...ctx.common,
        issues: []
      }
    };
    const result = this._def.innerType._parse({
      data: newCtx.data,
      path: newCtx.path,
      parent: {
        ...newCtx
      }
    });
    if (isAsync(result)) {
      return result.then((result2) => {
        return {
          status: "valid",
          value: result2.status === "valid" ? result2.value : this._def.catchValue({
            get error() {
              return new ZodError(newCtx.common.issues);
            },
            input: newCtx.data
          })
        };
      });
    } else {
      return {
        status: "valid",
        value: result.status === "valid" ? result.value : this._def.catchValue({
          get error() {
            return new ZodError(newCtx.common.issues);
          },
          input: newCtx.data
        })
      };
    }
  }
  removeCatch() {
    return this._def.innerType;
  }
};
ZodCatch.create = (type, params) => {
  return new ZodCatch({
    innerType: type,
    typeName: ZodFirstPartyTypeKind.ZodCatch,
    catchValue: typeof params.catch === "function" ? params.catch : () => params.catch,
    ...processCreateParams(params)
  });
};
var ZodNaN = class extends ZodType {
  _parse(input) {
    const parsedType = this._getType(input);
    if (parsedType !== ZodParsedType.nan) {
      const ctx = this._getOrReturnCtx(input);
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.nan,
        received: ctx.parsedType
      });
      return INVALID;
    }
    return { status: "valid", value: input.data };
  }
};
ZodNaN.create = (params) => {
  return new ZodNaN({
    typeName: ZodFirstPartyTypeKind.ZodNaN,
    ...processCreateParams(params)
  });
};
var BRAND = /* @__PURE__ */ Symbol("zod_brand");
var ZodBranded = class extends ZodType {
  _parse(input) {
    const { ctx } = this._processInputParams(input);
    const data = ctx.data;
    return this._def.type._parse({
      data,
      path: ctx.path,
      parent: ctx
    });
  }
  unwrap() {
    return this._def.type;
  }
};
var ZodPipeline = class _ZodPipeline extends ZodType {
  _parse(input) {
    const { status, ctx } = this._processInputParams(input);
    if (ctx.common.async) {
      const handleAsync = async () => {
        const inResult = await this._def.in._parseAsync({
          data: ctx.data,
          path: ctx.path,
          parent: ctx
        });
        if (inResult.status === "aborted")
          return INVALID;
        if (inResult.status === "dirty") {
          status.dirty();
          return DIRTY(inResult.value);
        } else {
          return this._def.out._parseAsync({
            data: inResult.value,
            path: ctx.path,
            parent: ctx
          });
        }
      };
      return handleAsync();
    } else {
      const inResult = this._def.in._parseSync({
        data: ctx.data,
        path: ctx.path,
        parent: ctx
      });
      if (inResult.status === "aborted")
        return INVALID;
      if (inResult.status === "dirty") {
        status.dirty();
        return {
          status: "dirty",
          value: inResult.value
        };
      } else {
        return this._def.out._parseSync({
          data: inResult.value,
          path: ctx.path,
          parent: ctx
        });
      }
    }
  }
  static create(a, b) {
    return new _ZodPipeline({
      in: a,
      out: b,
      typeName: ZodFirstPartyTypeKind.ZodPipeline
    });
  }
};
var ZodReadonly = class extends ZodType {
  _parse(input) {
    const result = this._def.innerType._parse(input);
    const freeze = (data) => {
      if (isValid(data)) {
        data.value = Object.freeze(data.value);
      }
      return data;
    };
    return isAsync(result) ? result.then((data) => freeze(data)) : freeze(result);
  }
  unwrap() {
    return this._def.innerType;
  }
};
ZodReadonly.create = (type, params) => {
  return new ZodReadonly({
    innerType: type,
    typeName: ZodFirstPartyTypeKind.ZodReadonly,
    ...processCreateParams(params)
  });
};
function cleanParams(params, data) {
  const p = typeof params === "function" ? params(data) : typeof params === "string" ? { message: params } : params;
  const p2 = typeof p === "string" ? { message: p } : p;
  return p2;
}
function custom(check, _params = {}, fatal) {
  if (check)
    return ZodAny.create().superRefine((data, ctx) => {
      const r = check(data);
      if (r instanceof Promise) {
        return r.then((r2) => {
          if (!r2) {
            const params = cleanParams(_params, data);
            const _fatal = params.fatal ?? fatal ?? true;
            ctx.addIssue({ code: "custom", ...params, fatal: _fatal });
          }
        });
      }
      if (!r) {
        const params = cleanParams(_params, data);
        const _fatal = params.fatal ?? fatal ?? true;
        ctx.addIssue({ code: "custom", ...params, fatal: _fatal });
      }
      return;
    });
  return ZodAny.create();
}
var late = {
  object: ZodObject.lazycreate
};
var ZodFirstPartyTypeKind;
(function(ZodFirstPartyTypeKind2) {
  ZodFirstPartyTypeKind2["ZodString"] = "ZodString";
  ZodFirstPartyTypeKind2["ZodNumber"] = "ZodNumber";
  ZodFirstPartyTypeKind2["ZodNaN"] = "ZodNaN";
  ZodFirstPartyTypeKind2["ZodBigInt"] = "ZodBigInt";
  ZodFirstPartyTypeKind2["ZodBoolean"] = "ZodBoolean";
  ZodFirstPartyTypeKind2["ZodDate"] = "ZodDate";
  ZodFirstPartyTypeKind2["ZodSymbol"] = "ZodSymbol";
  ZodFirstPartyTypeKind2["ZodUndefined"] = "ZodUndefined";
  ZodFirstPartyTypeKind2["ZodNull"] = "ZodNull";
  ZodFirstPartyTypeKind2["ZodAny"] = "ZodAny";
  ZodFirstPartyTypeKind2["ZodUnknown"] = "ZodUnknown";
  ZodFirstPartyTypeKind2["ZodNever"] = "ZodNever";
  ZodFirstPartyTypeKind2["ZodVoid"] = "ZodVoid";
  ZodFirstPartyTypeKind2["ZodArray"] = "ZodArray";
  ZodFirstPartyTypeKind2["ZodObject"] = "ZodObject";
  ZodFirstPartyTypeKind2["ZodUnion"] = "ZodUnion";
  ZodFirstPartyTypeKind2["ZodDiscriminatedUnion"] = "ZodDiscriminatedUnion";
  ZodFirstPartyTypeKind2["ZodIntersection"] = "ZodIntersection";
  ZodFirstPartyTypeKind2["ZodTuple"] = "ZodTuple";
  ZodFirstPartyTypeKind2["ZodRecord"] = "ZodRecord";
  ZodFirstPartyTypeKind2["ZodMap"] = "ZodMap";
  ZodFirstPartyTypeKind2["ZodSet"] = "ZodSet";
  ZodFirstPartyTypeKind2["ZodFunction"] = "ZodFunction";
  ZodFirstPartyTypeKind2["ZodLazy"] = "ZodLazy";
  ZodFirstPartyTypeKind2["ZodLiteral"] = "ZodLiteral";
  ZodFirstPartyTypeKind2["ZodEnum"] = "ZodEnum";
  ZodFirstPartyTypeKind2["ZodEffects"] = "ZodEffects";
  ZodFirstPartyTypeKind2["ZodNativeEnum"] = "ZodNativeEnum";
  ZodFirstPartyTypeKind2["ZodOptional"] = "ZodOptional";
  ZodFirstPartyTypeKind2["ZodNullable"] = "ZodNullable";
  ZodFirstPartyTypeKind2["ZodDefault"] = "ZodDefault";
  ZodFirstPartyTypeKind2["ZodCatch"] = "ZodCatch";
  ZodFirstPartyTypeKind2["ZodPromise"] = "ZodPromise";
  ZodFirstPartyTypeKind2["ZodBranded"] = "ZodBranded";
  ZodFirstPartyTypeKind2["ZodPipeline"] = "ZodPipeline";
  ZodFirstPartyTypeKind2["ZodReadonly"] = "ZodReadonly";
})(ZodFirstPartyTypeKind || (ZodFirstPartyTypeKind = {}));
var instanceOfType = (cls, params = {
  message: `Input not instance of ${cls.name}`
}) => custom((data) => data instanceof cls, params);
var stringType = ZodString.create;
var numberType = ZodNumber.create;
var nanType = ZodNaN.create;
var bigIntType = ZodBigInt.create;
var booleanType = ZodBoolean.create;
var dateType = ZodDate.create;
var symbolType = ZodSymbol.create;
var undefinedType = ZodUndefined.create;
var nullType = ZodNull.create;
var anyType = ZodAny.create;
var unknownType = ZodUnknown.create;
var neverType = ZodNever.create;
var voidType = ZodVoid.create;
var arrayType = ZodArray.create;
var objectType = ZodObject.create;
var strictObjectType = ZodObject.strictCreate;
var unionType = ZodUnion.create;
var discriminatedUnionType = ZodDiscriminatedUnion.create;
var intersectionType = ZodIntersection.create;
var tupleType = ZodTuple.create;
var recordType = ZodRecord.create;
var mapType = ZodMap.create;
var setType = ZodSet.create;
var functionType = ZodFunction.create;
var lazyType = ZodLazy.create;
var literalType = ZodLiteral.create;
var enumType = ZodEnum.create;
var nativeEnumType = ZodNativeEnum.create;
var promiseType = ZodPromise.create;
var effectsType = ZodEffects.create;
var optionalType = ZodOptional.create;
var nullableType = ZodNullable.create;
var preprocessType = ZodEffects.createWithPreprocess;
var pipelineType = ZodPipeline.create;
var ostring = () => stringType().optional();
var onumber = () => numberType().optional();
var oboolean = () => booleanType().optional();
var coerce = {
  string: ((arg) => ZodString.create({ ...arg, coerce: true })),
  number: ((arg) => ZodNumber.create({ ...arg, coerce: true })),
  boolean: ((arg) => ZodBoolean.create({
    ...arg,
    coerce: true
  })),
  bigint: ((arg) => ZodBigInt.create({ ...arg, coerce: true })),
  date: ((arg) => ZodDate.create({ ...arg, coerce: true }))
};
var NEVER = INVALID;

// lib/model.ts
var skillSchema = external_exports.enum(["reading", "listening", "spelling"]);
var normalize = (s) => s.normalize("NFKC").trim().toLowerCase().replace(/[‘’]/g, "'").replace(/[‐‑–—]/g, "-").replace(/\s+/g, " ");
var audioSchema = external_exports.object({ src: external_exports.string().regex(/^\/(?:api\/audio\/[a-f0-9-]+|demo-audio\/[a-z-]+)\.(?:mp3|ogg|wav|m4a)$/), source: external_exports.string().max(300), sourceUrl: external_exports.string().url().refine((s) => s.startsWith("https://"), "\u5F55\u97F3\u6765\u6E90\u9700\u4E3A HTTPS \u9875\u9762").optional(), license: external_exports.string().max(300).optional() });
var contentSchema = external_exports.object({ term: external_exports.string().trim().min(1).max(120).refine((s) => /[a-zA-Z]/.test(s) && !/[\u3400-\u9fff<>]/.test(s), "\u82F1\u6587\u5217\u9700\u8981\u5305\u542B\u82F1\u6587"), meaning: external_exports.string().trim().max(1e3), pos: external_exports.string().max(50).default(""), example: external_exports.string().max(1200).default(""), hint: external_exports.string().max(500).default(""), variants: external_exports.array(external_exports.string().trim().min(1).max(120)).max(12).default([]), note: external_exports.string().max(2e3).default("") });
var wordSchema = contentSchema.extend({ id: external_exports.string().uuid(), version: external_exports.number().int().positive(), audio: audioSchema.optional() });
var iso = external_exports.string().datetime();
var savedCard = external_exports.object({ due: iso, stability: external_exports.number().finite().nonnegative(), difficulty: external_exports.number().finite().nonnegative(), elapsed_days: external_exports.number().finite().nonnegative(), scheduled_days: external_exports.number().finite().nonnegative(), reps: external_exports.number().int().nonnegative(), lapses: external_exports.number().int().nonnegative(), learning_steps: external_exports.number().int().nonnegative(), state: external_exports.number().int().min(0).max(3), last_review: iso.optional() });
var progressSchema = external_exports.object({ version: external_exports.number().int().positive(), card: savedCard });
var eventSchema = external_exports.object({ id: external_exports.string().uuid(), wordId: external_exports.string().uuid(), skill: skillSchema, passId: external_exports.string().uuid(), at: iso, grade: external_exports.number().int().min(1).max(3), hintLevel: external_exports.number().int().min(0).max(200), answer: external_exports.string().max(500), independent: external_exports.boolean(), delayed: external_exports.boolean() });
var passSchema = external_exports.object({ id: external_exports.string().uuid(), deckId: external_exports.string().uuid(), skill: skillSchema, strategy: external_exports.enum(["focus", "shuffle"]), ids: external_exports.array(external_exports.string().uuid()).max(5e3), startedAt: iso });
var stateSchema = external_exports.object({ schema: external_exports.literal(1), epoch: external_exports.string().uuid(), words: external_exports.array(wordSchema).max(5e3), decks: external_exports.array(external_exports.object({ id: external_exports.string().uuid(), name: external_exports.string().trim().min(1).max(80), wordIds: external_exports.array(external_exports.string().uuid()).max(5e3) })).max(100), progress: external_exports.record(progressSchema), events: external_exports.array(eventSchema).max(1e5), passes: external_exports.record(passSchema), operations: external_exports.array(external_exports.string().uuid()).max(5e3) }).superRefine((s, ctx) => {
  const words = new Set(s.words.map((w) => w.id)), decks = new Set(s.decks.map((d) => d.id));
  const bad = (message) => ctx.addIssue({ code: "custom", message });
  if (words.size !== s.words.length || decks.size !== s.decks.length) bad("\u8BCD\u6761\u6216\u8BCD\u5E93 ID \u91CD\u590D");
  for (const d of s.decks) if (d.wordIds.some((id) => !words.has(id)) || new Set(d.wordIds).size !== d.wordIds.length) bad("\u8BCD\u5E93\u5F15\u7528\u65E0\u6548");
  for (const key of Object.keys(s.progress)) {
    const [id, skill, ...extra] = key.split("::");
    if (!words.has(id) || !skillSchema.safeParse(skill).success || extra.length) bad("\u80FD\u529B\u8BB0\u5F55\u5F15\u7528\u65E0\u6548");
  }
  if (new Set(s.events.map((e) => e.id)).size !== s.events.length) bad("\u7B54\u9898\u8BB0\u5F55\u91CD\u590D");
  for (const e of s.events) if (!words.has(e.wordId) || e.independent !== (e.grade === 3 && e.hintLevel === 0) || e.hintLevel > 0 && e.grade !== 1) bad("\u7B54\u9898\u8BB0\u5F55\u65E0\u6548");
  for (const [key, p] of Object.entries(s.passes)) if (key !== passKey(p.deckId, p.skill, p.strategy) || !decks.has(p.deckId) || p.ids.some((id) => !words.has(id)) || new Set(p.ids).size !== p.ids.length) bad("\u7EC3\u4E60\u904D\u6B21\u65E0\u6548");
});
var keyFor = (id, skill) => id + "::" + skill;
var passKey = (deckId, skill, strategy) => `${deckId}::${skill}::${strategy}`;
var base = { id: external_exports.string().uuid(), revision: external_exports.number().int().nonnegative(), epoch: external_exports.string().uuid() };
var actionSchema = external_exports.discriminatedUnion("type", [
  external_exports.object({ ...base, type: external_exports.literal("import"), deckId: external_exports.string().uuid().optional(), name: external_exports.string().trim().min(1).max(80), rows: external_exports.array(contentSchema).min(1).max(1e3) }),
  external_exports.object({ ...base, type: external_exports.literal("edit"), wordId: external_exports.string().uuid(), version: external_exports.number().int().positive(), content: contentSchema }),
  external_exports.object({ ...base, type: external_exports.literal("start"), deckId: external_exports.string().uuid(), skill: skillSchema, strategy: external_exports.enum(["focus", "shuffle"]) }),
  external_exports.object({ ...base, type: external_exports.literal("review"), wordId: external_exports.string().uuid(), skill: skillSchema, passId: external_exports.string().uuid(), passKey: external_exports.string().max(200), grade: external_exports.number().int().min(1).max(3), hintLevel: external_exports.number().int().min(0).max(200), answer: external_exports.string().max(500), heard: external_exports.boolean() }),
  external_exports.object({ ...base, type: external_exports.literal("restore"), state: stateSchema })
]);
var LearningError = class extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
  status;
};

// server/store.ts
var import_node_sqlite = require("node:sqlite");
var import_node_fs = require("node:fs");
var import_node_os = require("node:os");
var import_node_path = require("node:path");
var import_node_crypto = require("node:crypto");

// lib/demo-audio.json
var demo_audio_default = {
  library: {
    src: "/demo-audio/library.ogg",
    source: "Wikimedia Commons \xB7 Dvortygirl",
    sourceUrl: "https://commons.wikimedia.org/w/index.php?curid=876699",
    license: "CC BY-SA 3.0"
  }
};

// lib/demo.ts
var entries = [
  ["deadline", "\u622A\u6B62\u65E5\u671F", "n.", "The deadline is Friday. I thought it was next week."],
  ["assignment", "\u4F5C\u4E1A\uFF1B\u4EFB\u52A1", "n.", "Have you started the assignment yet?"],
  ["lecture", "\u8BB2\u5EA7\uFF1B\u8BFE", "n.", "I missed the first ten minutes of the lecture."],
  ["seminar", "\u7814\u8BA8\u8BFE", "n.", "There are only twelve of us in this seminar."],
  ["library", "\u56FE\u4E66\u9986", "n.", "I left my charger at the library again."],
  ["schedule", "\u65E5\u7A0B\uFF1B\u65F6\u95F4\u8868", "n.", "My schedule is pretty full on Thursdays."],
  ["research", "\u7814\u7A76", "n.", "She is doing research on student housing."],
  ["evidence", "\u8BC1\u636E", "n.", "That sounds right, but where is the evidence?"],
  ["feedback", "\u53CD\u9988", "n.", "The feedback helped me see what was missing."],
  ["volunteer", "\u5FD7\u613F\u8005", "n.", "Ask a volunteer at the door where to sign in."],
  ["accommodation", "\u4F4F\u5BBF", "n.", "Finding affordable accommodation took longer than I expected."],
  ["organize", "\u7EC4\u7EC7\uFF1B\u5B89\u6392", "v.", "Let\u2019s organize a study group before the exam."]
];
function initialState() {
  const words = entries.map(([term, meaning, pos, example], i) => ({ id: `00000000-0000-4000-8000-${String(i + 1).padStart(12, "0")}`, version: 1, term, meaning, pos, example, hint: "", variants: term === "organize" ? ["organise"] : [], note: "\u6F14\u793A\u8BCD\u5E93\uFF0C\u975E\u8BFE\u7A0B\u539F\u6587\u3002", ...demo_audio_default[term] ? { audio: demo_audio_default[term] } : {} }));
  return { schema: 1, epoch: crypto.randomUUID(), words, decks: [{ id: "00000000-0000-4000-8000-000000000100", name: "\u6821\u56ED\u65E5\u5E38 \xB7 \u5148\u8BD5 12 \u8BCD", wordIds: words.map((w) => w.id) }], progress: {}, events: [], passes: {}, operations: [] };
}

// ../../../../Desktop/大三上/刷词/node_modules/ts-fsrs/dist/index.mjs
var FSRSError = class _FSRSError extends Error {
  constructor(message = "FSRS Error") {
    super(message);
    this.name = "FSRSError";
    Error.captureStackTrace?.(this, _FSRSError);
  }
};
var FSRSValidationError = class _FSRSValidationError extends FSRSError {
  constructor(message) {
    super(message);
    this.name = "FSRSValidationError";
    Error.captureStackTrace?.(this, _FSRSValidationError);
  }
};
var State = /* @__PURE__ */ ((State2) => {
  State2[State2["New"] = 0] = "New";
  State2[State2["Learning"] = 1] = "Learning";
  State2[State2["Review"] = 2] = "Review";
  State2[State2["Relearning"] = 3] = "Relearning";
  return State2;
})(State || {});
var Rating = /* @__PURE__ */ ((Rating2) => {
  Rating2[Rating2["Manual"] = 0] = "Manual";
  Rating2[Rating2["Again"] = 1] = "Again";
  Rating2[Rating2["Hard"] = 2] = "Hard";
  Rating2[Rating2["Good"] = 3] = "Good";
  Rating2[Rating2["Easy"] = 4] = "Easy";
  return Rating2;
})(Rating || {});
var TypeConvert = class _TypeConvert {
  static card(card) {
    return {
      ...card,
      state: _TypeConvert.state(card.state),
      due: _TypeConvert.time(card.due),
      last_review: card.last_review ? _TypeConvert.time(card.last_review) : void 0
    };
  }
  static rating(value) {
    if (typeof value === "string") {
      const firstLetter = value.charAt(0).toUpperCase();
      const restOfString = value.slice(1).toLowerCase();
      const ret = Rating[`${firstLetter}${restOfString}`];
      if (ret === void 0) {
        throw new FSRSValidationError(`Invalid rating:[${value}]`);
      }
      return ret;
    } else if (typeof value === "number") {
      return value;
    }
    throw new FSRSValidationError(`Invalid rating:[${value}]`);
  }
  static state(value) {
    if (typeof value === "string") {
      const firstLetter = value.charAt(0).toUpperCase();
      const restOfString = value.slice(1).toLowerCase();
      const ret = State[`${firstLetter}${restOfString}`];
      if (ret === void 0) {
        throw new FSRSValidationError(`Invalid state:[${value}]`);
      }
      return ret;
    } else if (typeof value === "number") {
      return value;
    }
    throw new FSRSValidationError(`Invalid state:[${value}]`);
  }
  static time(value) {
    if (value instanceof Date) {
      return value;
    }
    const date = new Date(value);
    if (typeof value === "object" && value !== null && !Number.isNaN(Date.parse(value) || +date)) {
      return date;
    } else if (typeof value === "string") {
      const timestamp = Date.parse(value);
      if (!Number.isNaN(timestamp)) {
        return new Date(timestamp);
      } else {
        throw new FSRSValidationError(`Invalid date:[${value}]`);
      }
    } else if (typeof value === "number") {
      return new Date(value);
    }
    throw new FSRSValidationError(`Invalid date:[${value}]`);
  }
  static review_log(log) {
    return {
      ...log,
      due: _TypeConvert.time(log.due),
      rating: _TypeConvert.rating(log.rating),
      state: _TypeConvert.state(log.state),
      review: _TypeConvert.time(log.review)
    };
  }
};
Date.prototype.scheduler = function(t, isDay) {
  return date_scheduler(this, t, isDay);
};
Date.prototype.diff = function(pre, unit) {
  return date_diff(this, pre, unit);
};
Date.prototype.format = function() {
  return formatDate(this);
};
Date.prototype.dueFormat = function(last_review, unit, timeUnit) {
  return show_diff_message(this, last_review, unit, timeUnit);
};
function date_scheduler(now, t, isDay) {
  return new Date(
    isDay ? TypeConvert.time(now).getTime() + t * 24 * 60 * 60 * 1e3 : TypeConvert.time(now).getTime() + t * 60 * 1e3
  );
}
function date_diff(now, pre, unit) {
  if (!now || !pre) {
    throw new FSRSValidationError("Invalid date");
  }
  const diff = TypeConvert.time(now).getTime() - TypeConvert.time(pre).getTime();
  let r = 0;
  switch (unit) {
    case "days":
      r = Math.floor(diff / (24 * 60 * 60 * 1e3));
      break;
    case "minutes":
      r = Math.floor(diff / (60 * 1e3));
      break;
  }
  return r;
}
function formatDate(dateInput) {
  const date = TypeConvert.time(dateInput);
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const hours = date.getHours();
  const minutes = date.getMinutes();
  const seconds = date.getSeconds();
  return `${year}-${padZero(month)}-${padZero(day)} ${padZero(hours)}:${padZero(
    minutes
  )}:${padZero(seconds)}`;
}
function padZero(num) {
  return num < 10 ? `0${num}` : `${num}`;
}
var TIMEUNIT = [60, 60, 24, 31, 12];
var TIMEUNITFORMAT = ["second", "min", "hour", "day", "month", "year"];
function show_diff_message(due, last_review, unit, timeUnit = TIMEUNITFORMAT) {
  due = TypeConvert.time(due);
  last_review = TypeConvert.time(last_review);
  if (timeUnit.length !== TIMEUNITFORMAT.length) {
    timeUnit = TIMEUNITFORMAT;
  }
  let diff = due.getTime() - last_review.getTime();
  let i = 0;
  diff /= 1e3;
  for (i = 0; i < TIMEUNIT.length; i++) {
    if (diff < TIMEUNIT[i]) {
      break;
    } else {
      diff /= TIMEUNIT[i];
    }
  }
  return `${Math.floor(diff)}${unit ? timeUnit[i] : ""}`;
}
var Grades = Object.freeze([
  Rating.Again,
  Rating.Hard,
  Rating.Good,
  Rating.Easy
]);
var FUZZ_RANGES = [
  {
    start: 2.5,
    end: 7,
    factor: 0.15
  },
  {
    start: 7,
    end: 20,
    factor: 0.1
  },
  {
    start: 20,
    end: Infinity,
    factor: 0.05
  }
];
function get_fuzz_range(interval, elapsed_days, maximum_interval) {
  let delta = 1;
  for (const range of FUZZ_RANGES) {
    delta += range.factor * Math.max(Math.min(interval, range.end) - range.start, 0);
  }
  interval = Math.min(interval, maximum_interval);
  let min_ivl = Math.max(2, Math.round(interval - delta));
  const max_ivl = Math.min(Math.round(interval + delta), maximum_interval);
  if (interval > elapsed_days) {
    min_ivl = Math.max(min_ivl, elapsed_days + 1);
  }
  min_ivl = Math.min(min_ivl, max_ivl);
  return { min_ivl, max_ivl };
}
function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}
function roundTo(num, decimals) {
  const factor = 10 ** decimals;
  return Math.round(num * factor) / factor;
}
function dateDiffInDays(last, cur) {
  const utc1 = Date.UTC(
    last.getUTCFullYear(),
    last.getUTCMonth(),
    last.getUTCDate()
  );
  const utc2 = Date.UTC(
    cur.getUTCFullYear(),
    cur.getUTCMonth(),
    cur.getUTCDate()
  );
  return Math.floor(
    (utc2 - utc1) / 864e5
    /** 1000 * 60 * 60 * 24*/
  );
}
var ConvertStepUnitToMinutes = (step) => {
  const unit = step.slice(-1);
  const value = parseInt(step.slice(0, -1), 10);
  if (Number.isNaN(value) || !Number.isFinite(value) || value < 0) {
    throw new FSRSValidationError(`Invalid step value: ${step}`);
  }
  switch (unit) {
    case "m":
      return value;
    case "h":
      return value * 60;
    case "d":
      return value * 1440;
    default:
      throw new FSRSValidationError(
        `Invalid step unit: ${step}, expected m/h/d`
      );
  }
};
var BasicLearningStepsStrategy = (params, state, cur_step) => {
  const learning_steps = state === State.Relearning || state === State.Review ? params.relearning_steps : params.learning_steps;
  const steps_length = learning_steps.length;
  if (steps_length === 0 || cur_step >= steps_length) return {};
  const firstStep = learning_steps[0];
  const toMinutes = ConvertStepUnitToMinutes;
  const getAgainInterval = () => {
    return toMinutes(firstStep);
  };
  const getHardInterval = () => {
    if (steps_length === 1) return Math.round(toMinutes(firstStep) * 1.5);
    const nextStep = learning_steps[1];
    return Math.round((toMinutes(firstStep) + toMinutes(nextStep)) / 2);
  };
  const getStepInfo = (index) => {
    if (index < 0 || index >= steps_length) {
      return null;
    } else {
      return learning_steps[index];
    }
  };
  const getGoodMinutes = (step) => {
    return toMinutes(step);
  };
  const result = {};
  const step_info = getStepInfo(Math.max(0, cur_step));
  if (state === State.Review) {
    result[Rating.Again] = {
      scheduled_minutes: toMinutes(step_info),
      next_step: 0
    };
    return result;
  } else {
    result[Rating.Again] = {
      scheduled_minutes: getAgainInterval(),
      next_step: 0
    };
    result[Rating.Hard] = {
      scheduled_minutes: getHardInterval(),
      next_step: cur_step
    };
    const next_info = getStepInfo(cur_step + 1);
    if (next_info) {
      const nextMin = getGoodMinutes(next_info);
      if (nextMin) {
        result[Rating.Good] = {
          scheduled_minutes: Math.round(nextMin),
          next_step: cur_step + 1
        };
      }
    }
  }
  return result;
};
function DefaultInitSeedStrategy() {
  const time = this.review_time.getTime();
  const reps = this.current.reps;
  const mul = this.current.difficulty * this.current.stability;
  return `${time}_${reps}_${mul}`;
}
var StrategyMode = /* @__PURE__ */ ((StrategyMode2) => {
  StrategyMode2["SCHEDULER"] = "Scheduler";
  StrategyMode2["LEARNING_STEPS"] = "LearningSteps";
  StrategyMode2["SEED"] = "Seed";
  return StrategyMode2;
})(StrategyMode || {});
var AbstractScheduler = class {
  last;
  current;
  review_time;
  next = /* @__PURE__ */ new Map();
  algorithm;
  strategies;
  elapsed_days = 0;
  // init
  constructor(card, now, algorithm, strategies) {
    this.algorithm = algorithm;
    this.last = TypeConvert.card(card);
    this.current = TypeConvert.card(card);
    this.review_time = TypeConvert.time(now);
    this.strategies = strategies;
    this.init();
  }
  checkGrade(grade) {
    if (!Number.isFinite(grade) || grade < 1 || grade > 4) {
      throw new FSRSValidationError(`Invalid grade "${grade}",expected 1-4`);
    }
  }
  init() {
    const { state, last_review } = this.current;
    let interval = 0;
    if (state !== State.New && last_review) {
      interval = dateDiffInDays(last_review, this.review_time);
    }
    this.current.last_review = this.review_time;
    this.elapsed_days = interval;
    this.current.elapsed_days = interval;
    this.current.reps += 1;
    let seed_strategy = DefaultInitSeedStrategy;
    if (this.strategies) {
      const custom_strategy = this.strategies.get(StrategyMode.SEED);
      if (custom_strategy) {
        seed_strategy = custom_strategy;
      }
    }
    this.algorithm.seed = seed_strategy.call(this);
  }
  preview() {
    return {
      [Rating.Again]: this.review(Rating.Again),
      [Rating.Hard]: this.review(Rating.Hard),
      [Rating.Good]: this.review(Rating.Good),
      [Rating.Easy]: this.review(Rating.Easy),
      [Symbol.iterator]: this.previewIterator.bind(this)
    };
  }
  *previewIterator() {
    for (const grade of Grades) {
      yield this.review(grade);
    }
  }
  review(grade) {
    const { state } = this.last;
    let item;
    this.checkGrade(grade);
    switch (state) {
      case State.New:
        item = this.newState(grade);
        break;
      case State.Learning:
      case State.Relearning:
        item = this.learningState(grade);
        break;
      case State.Review:
        item = this.reviewState(grade);
        break;
    }
    return item;
  }
  buildLog(rating) {
    const { last_review, due, elapsed_days } = this.last;
    return {
      rating,
      state: this.current.state,
      due: last_review || due,
      stability: this.current.stability,
      difficulty: this.current.difficulty,
      elapsed_days: this.elapsed_days,
      last_elapsed_days: elapsed_days,
      scheduled_days: this.current.scheduled_days,
      learning_steps: this.current.learning_steps,
      review: this.review_time
    };
  }
};
var Alea = class {
  c;
  s0;
  s1;
  s2;
  constructor(seed) {
    const mash = Mash();
    this.c = 1;
    this.s0 = mash(" ");
    this.s1 = mash(" ");
    this.s2 = mash(" ");
    if (seed == null) seed = Date.now();
    this.s0 -= mash(seed);
    if (this.s0 < 0) this.s0 += 1;
    this.s1 -= mash(seed);
    if (this.s1 < 0) this.s1 += 1;
    this.s2 -= mash(seed);
    if (this.s2 < 0) this.s2 += 1;
  }
  next() {
    const t = 2091639 * this.s0 + this.c * 23283064365386963e-26;
    this.s0 = this.s1;
    this.s1 = this.s2;
    this.c = t | 0;
    this.s2 = t - this.c;
    return this.s2;
  }
  set state(state) {
    this.c = state.c;
    this.s0 = state.s0;
    this.s1 = state.s1;
    this.s2 = state.s2;
  }
  get state() {
    return {
      c: this.c,
      s0: this.s0,
      s1: this.s1,
      s2: this.s2
    };
  }
};
function Mash() {
  let n = 4022871197;
  return function mash(data) {
    data = String(data);
    for (let i = 0; i < data.length; i++) {
      n += data.charCodeAt(i);
      let h = 0.02519603282416938 * n;
      n = h >>> 0;
      h -= n;
      h *= n;
      n = h >>> 0;
      h -= n;
      n += h * 4294967296;
    }
    return (n >>> 0) * 23283064365386963e-26;
  };
}
function alea(seed) {
  const xg = new Alea(seed);
  const prng = () => xg.next();
  prng.int32 = () => xg.next() * 4294967296 | 0;
  prng.double = () => prng() + (prng() * 2097152 | 0) * 11102230246251565e-32;
  prng.state = () => xg.state;
  prng.importState = (state) => {
    xg.state = state;
    return prng;
  };
  return prng;
}
var version = "5.4.2";
var default_request_retention = 0.9;
var default_maximum_interval = 36500;
var default_enable_fuzz = false;
var default_enable_short_term = true;
var default_learning_steps = Object.freeze([
  "1m",
  "10m"
]);
var default_relearning_steps = Object.freeze([
  "10m"
]);
var FSRSVersion = `v${version} using FSRS-6.0`;
var S_MIN = 1e-3;
var INIT_S_MAX = 100;
var FSRS5_DEFAULT_DECAY = 0.5;
var FSRS6_DEFAULT_DECAY = 0.1542;
var default_w = Object.freeze([
  0.212,
  1.2931,
  2.3065,
  8.2956,
  6.4133,
  0.8334,
  3.0194,
  1e-3,
  1.8722,
  0.1666,
  0.796,
  1.4835,
  0.0614,
  0.2629,
  1.6483,
  0.6014,
  1.8729,
  0.5425,
  0.0912,
  0.0658,
  FSRS6_DEFAULT_DECAY
]);
var W17_W18_Ceiling = 2;
var CLAMP_PARAMETERS = (w17_w18_ceiling, enable_short_term = default_enable_short_term) => [
  [S_MIN, INIT_S_MAX],
  [S_MIN, INIT_S_MAX],
  [S_MIN, INIT_S_MAX],
  [S_MIN, INIT_S_MAX],
  [1, 10],
  [1e-3, 4],
  [1e-3, 4],
  [1e-3, 0.75],
  [0, 4.5],
  [0, 0.8],
  [1e-3, 3.5],
  [1e-3, 5],
  [1e-3, 0.25],
  [1e-3, 0.9],
  [0, 4],
  [0, 1],
  [1, 6],
  [0, w17_w18_ceiling],
  [0, w17_w18_ceiling],
  [
    enable_short_term ? 0.01 : 0,
    0.8
  ],
  [0.1, 0.8]
];
var clipParameters = (parameters, numRelearningSteps, enableShortTerm = default_enable_short_term) => {
  const clip = CLAMP_PARAMETERS(W17_W18_Ceiling, enableShortTerm).slice(
    0,
    parameters.length
  );
  if (Math.max(0, numRelearningSteps) > 1) {
    const w11 = clamp(parameters[11] || 0, clip[11][0], clip[11][1]);
    const w13 = clamp(parameters[13] || 0, clip[13][0], clip[13][1]);
    const w14 = clamp(parameters[14] || 0, clip[14][0], clip[14][1]);
    const value = -(Math.log(w11) + Math.log(Math.pow(2, w13) - 1) + w14 * 0.3) / numRelearningSteps;
    const w17_w18_ceiling = clamp(
      roundTo(Math.sqrt(Math.max(value, 0)), 8),
      0.01,
      W17_W18_Ceiling
    );
    if (clip[17]) clip[17] = [clip[17][0], w17_w18_ceiling];
    if (clip[18]) clip[18] = [clip[18][0], w17_w18_ceiling];
  }
  return clip.map(
    ([min, max], index) => clamp(parameters[index] || 0, min, max)
  );
};
var migrateParameters = (parameters, numRelearningSteps = 0, enableShortTerm = default_enable_short_term) => {
  if (parameters === void 0) {
    return [...default_w];
  }
  switch (parameters.length) {
    case 21:
      return clipParameters(
        Array.from(parameters),
        numRelearningSteps,
        enableShortTerm
      );
    case 19:
      console.debug("[FSRS-6]auto fill w from 19 to 21 length");
      return clipParameters(
        Array.from(parameters),
        numRelearningSteps,
        enableShortTerm
      ).concat([0, FSRS5_DEFAULT_DECAY]);
    case 17: {
      const w = clipParameters(
        Array.from(parameters),
        numRelearningSteps,
        enableShortTerm
      );
      w[4] = +(w[5] * 2 + w[4]).toFixed(8);
      w[5] = +(Math.log(w[5] * 3 + 1) / 3).toFixed(8);
      w[6] = +(w[6] + 0.5).toFixed(8);
      console.debug("[FSRS-6]auto fill w from 17 to 21 length");
      return w.concat([0, 0, 0, FSRS5_DEFAULT_DECAY]);
    }
    default:
      console.warn("[FSRS]Invalid parameters length, using default parameters");
      return [...default_w];
  }
};
var generatorParameters = (props) => {
  const learning_steps = Array.isArray(props?.learning_steps) ? props.learning_steps : default_learning_steps;
  const relearning_steps = Array.isArray(props?.relearning_steps) ? props.relearning_steps : default_relearning_steps;
  const enable_short_term = props?.enable_short_term ?? default_enable_short_term;
  const w = migrateParameters(
    props?.w,
    relearning_steps.length,
    enable_short_term
  );
  return {
    request_retention: props?.request_retention || default_request_retention,
    maximum_interval: props?.maximum_interval || default_maximum_interval,
    w,
    enable_fuzz: props?.enable_fuzz ?? default_enable_fuzz,
    enable_short_term,
    learning_steps,
    relearning_steps
  };
};
function createEmptyCard(now, afterHandler) {
  const emptyCard = {
    due: now ? TypeConvert.time(now) : /* @__PURE__ */ new Date(),
    stability: 0,
    difficulty: 0,
    elapsed_days: 0,
    scheduled_days: 0,
    reps: 0,
    lapses: 0,
    learning_steps: 0,
    state: State.New,
    last_review: void 0
  };
  if (afterHandler && typeof afterHandler === "function") {
    return afterHandler(emptyCard);
  } else {
    return emptyCard;
  }
}
var computeDecayFactor = (decayOrParams) => {
  const decay = typeof decayOrParams === "number" ? -decayOrParams : -decayOrParams[20];
  const factor = Math.exp(Math.pow(decay, -1) * Math.log(0.9)) - 1;
  return { decay, factor: roundTo(factor, 8) };
};
function forgetting_curve(decayOrParams, elapsed_days, stability) {
  const { decay, factor } = computeDecayFactor(decayOrParams);
  return roundTo(Math.pow(1 + factor * elapsed_days / stability, decay), 8);
}
var FSRSAlgorithm = class {
  param;
  intervalModifier;
  _seed;
  constructor(params) {
    this.param = new Proxy(
      this.prepare_parameters(params),
      this.params_handler_proxy()
    );
    this.intervalModifier = this.calculate_interval_modifier(
      this.param.request_retention
    );
    this.forgetting_curve = forgetting_curve.bind(this, this.param.w);
  }
  get interval_modifier() {
    return this.intervalModifier;
  }
  set seed(seed) {
    this._seed = seed;
  }
  /**
   * @see https://github.com/open-spaced-repetition/fsrs4anki/wiki/The-Algorithm#fsrs-5
   *
   * The formula used is: $$I(r,s) = (r^{\frac{1}{DECAY}} - 1) / FACTOR \times s$$
   * @param request_retention 0<request_retention<=1,Requested retention rate
   * @throws {Error} Requested retention rate should be in the range (0,1]
   */
  calculate_interval_modifier(request_retention) {
    if (request_retention <= 0 || request_retention > 1) {
      throw new FSRSValidationError(
        "Requested retention rate should be in the range (0,1]"
      );
    }
    const { decay, factor } = computeDecayFactor(this.param.w);
    return roundTo((Math.pow(request_retention, 1 / decay) - 1) / factor, 8);
  }
  /**
   * Get the parameters of the algorithm.
   */
  get parameters() {
    return this.param;
  }
  /**
   * Set the parameters of the algorithm.
   * @param params Partial<FSRSParameters>
   */
  set parameters(params) {
    this.update_parameters(params);
  }
  params_handler_proxy() {
    const _this = this;
    return {
      set: function(target, prop, value) {
        if (prop === "request_retention" && Number.isFinite(value)) {
          _this.intervalModifier = _this.calculate_interval_modifier(
            Number(value)
          );
        } else if (prop === "w") {
          value = migrateParameters(
            value,
            target.relearning_steps.length,
            target.enable_short_term
          );
          value = clipParameters(
            Array.from(value),
            target.relearning_steps.length,
            target.enable_short_term
          );
          _this.forgetting_curve = forgetting_curve.bind(this, value);
          _this.intervalModifier = _this.calculate_interval_modifier(
            Number(target.request_retention)
          );
        }
        Reflect.set(target, prop, value);
        return true;
      }
    };
  }
  update_parameters(params) {
    const _params = this.prepare_parameters(params);
    for (const key in _params) {
      const paramKey = key;
      this.param[paramKey] = _params[paramKey];
    }
  }
  prepare_parameters = (params) => {
    const generated = generatorParameters(params);
    generated.w = clipParameters(
      Array.from(generated.w),
      generated.relearning_steps.length,
      generated.enable_short_term
    );
    return generated;
  };
  /**
     * The formula used is :
     * $$ S_0(G) = w_{G-1}$$
     * $$S_0 = \max \lbrace S_0,0.1\rbrace $$
  
     * @param g Grade (rating at Anki) [1.again,2.hard,3.good,4.easy]
     * @return Stability (interval when R=90%)
     */
  init_stability(g) {
    return Math.max(this.param.w[g - 1], 0.1);
  }
  /**
   * The formula used is :
   * $$D_0(G) = w_4 - e^{(G-1) \cdot w_5} + 1 $$
   * $$D_0 = \min \lbrace \max \lbrace D_0(G),1 \rbrace,10 \rbrace$$
   * where the $$D_0(1)=w_4$$ when the first rating is good.
   *
   * @param {Grade} g Grade (rating at Anki) [1.again,2.hard,3.good,4.easy]
   * @return {number} Difficulty $$D \in [1,10]$$
   */
  init_difficulty(g) {
    const w = this.param.w;
    const d = w[4] - Math.exp((g - 1) * w[5]) + 1;
    return roundTo(d, 8);
  }
  /**
   * If fuzzing is disabled or ivl is less than 2.5, it returns the original interval.
   * @param {number} ivl - The interval to be fuzzed.
   * @param {number} elapsed_days t days since the last review
   * @return {number} - The fuzzed interval.
   **/
  apply_fuzz(ivl, elapsed_days) {
    if (!this.param.enable_fuzz || ivl < 2.5) return Math.round(ivl);
    const generator = alea(this._seed);
    const fuzz_factor = generator();
    const { min_ivl, max_ivl } = get_fuzz_range(
      ivl,
      elapsed_days,
      this.param.maximum_interval
    );
    return Math.floor(fuzz_factor * (max_ivl - min_ivl + 1) + min_ivl);
  }
  /**
   *   @see The formula used is : {@link FSRSAlgorithm.calculate_interval_modifier}
   *   @param {number} s - Stability (interval when R=90%)
   *   @param {number} elapsed_days t days since the last review
   */
  next_interval(s, elapsed_days) {
    const newInterval = Math.min(
      Math.max(1, Math.round(s * this.intervalModifier)),
      this.param.maximum_interval
    );
    return this.apply_fuzz(newInterval, elapsed_days);
  }
  /**
   * @see https://github.com/open-spaced-repetition/fsrs4anki/issues/697
   */
  linear_damping(delta_d, old_d) {
    return roundTo(delta_d * (10 - old_d) / 9, 8);
  }
  /**
   * The formula used is :
   * $$\text{delta}_d = -w_6 \cdot (g - 3)$$
   * $$\text{next}_d = D + \text{linear damping}(\text{delta}_d , D)$$
   * $$D^\prime(D,R) = w_7 \cdot D_0(4) +(1 - w_7) \cdot \text{next}_d$$
   * @param {number} d Difficulty $$D \in [1,10]$$
   * @param {Grade} g Grade (rating at Anki) [1.again,2.hard,3.good,4.easy]
   * @return {number} $$\text{next}_D$$
   */
  next_difficulty(d, g) {
    const delta_d = -this.param.w[6] * (g - 3);
    const next_d = d + this.linear_damping(delta_d, d);
    return clamp(
      this.mean_reversion(this.init_difficulty(Rating.Easy), next_d),
      1,
      10
    );
  }
  /**
   * The formula used is :
   * $$w_7 \cdot \text{init} +(1 - w_7) \cdot \text{current}$$
   * @param {number} init $$w_2 : D_0(3) = w_2 + (R-2) \cdot w_3= w_2$$
   * @param {number} current $$D - w_6 \cdot (R - 2)$$
   * @return {number} difficulty
   */
  mean_reversion(init, current) {
    const w = this.param.w;
    return roundTo(w[7] * init + (1 - w[7]) * current, 8);
  }
  /**
   * The formula used is :
   * $$S^\prime_r(D,S,R,G) = S\cdot(e^{w_8}\cdot (11-D)\cdot S^{-w_9}\cdot(e^{w_{10}\cdot(1-R)}-1)\cdot w_{15}(\text{if} G=2) \cdot w_{16}(\text{if} G=4)+1)$$
   * @param {number} d Difficulty D \in [1,10]
   * @param {number} s Stability (interval when R=90%)
   * @param {number} r Retrievability (probability of recall)
   * @param {Grade} g Grade (Rating[0.again,1.hard,2.good,3.easy])
   * @return {number} S^\prime_r new stability after recall
   */
  next_recall_stability(d, s, r, g) {
    const w = this.param.w;
    const hard_penalty = Rating.Hard === g ? w[15] : 1;
    const easy_bound = Rating.Easy === g ? w[16] : 1;
    return roundTo(
      clamp(
        s * (1 + Math.exp(w[8]) * (11 - d) * Math.pow(s, -w[9]) * (Math.exp((1 - r) * w[10]) - 1) * hard_penalty * easy_bound),
        S_MIN,
        36500
      ),
      8
    );
  }
  /**
   * The formula used is :
   * $$S^\prime_f(D,S,R) = w_{11}\cdot D^{-w_{12}}\cdot ((S+1)^{w_{13}}-1) \cdot e^{w_{14}\cdot(1-R)}$$
   * enable_short_term = true : $$S^\prime_f \in \min \lbrace \max \lbrace S^\prime_f,0.01\rbrace, \frac{S}{e^{w_{17} \cdot w_{18}}} \rbrace$$
   * enable_short_term = false : $$S^\prime_f \in \min \lbrace \max \lbrace S^\prime_f,0.01\rbrace, S \rbrace$$
   * @param {number} d Difficulty D \in [1,10]
   * @param {number} s Stability (interval when R=90%)
   * @param {number} r Retrievability (probability of recall)
   * @return {number} S^\prime_f new stability after forgetting
   */
  next_forget_stability(d, s, r) {
    const w = this.param.w;
    return roundTo(
      clamp(
        w[11] * Math.pow(d, -w[12]) * (Math.pow(s + 1, w[13]) - 1) * Math.exp((1 - r) * w[14]),
        S_MIN,
        36500
      ),
      8
    );
  }
  /**
   * The formula used is :
   * $$S^\prime_s(S,G) = S \cdot e^{w_{17} \cdot (G-3+w_{18})}$$
   * @param {number} s Stability (interval when R=90%)
   * @param {Grade} g Grade (Rating[0.again,1.hard,2.good,3.easy])
   */
  next_short_term_stability(s, g) {
    const w = this.param.w;
    const sinc = Math.pow(s, -w[19]) * Math.exp(w[17] * (g - 3 + w[18]));
    const maskedSinc = g >= Rating.Hard ? Math.max(sinc, 1) : sinc;
    return roundTo(clamp(s * maskedSinc, S_MIN, 36500), 8);
  }
  /**
   * The formula used is :
   * $$R(t,S) = (1 + \text{FACTOR} \times \frac{t}{9 \cdot S})^{\text{DECAY}}$$
   * @param {number} elapsed_days t days since the last review
   * @param {number} stability Stability (interval when R=90%)
   * @return {number} r Retrievability (probability of recall)
   */
  forgetting_curve;
  /**
   * Calculates the next state of memory based on the current state, time elapsed, and grade.
   *
   * @param memory_state - The current state of memory, which can be null.
   * @param t - The time elapsed since the last review.
   * @param {Rating} g Grade (Rating[0.Manual,1.Again,2.Hard,3.Good,4.Easy])
   * @param r - Optional retrievability value. If not provided, it will be calculated.
   * @returns The next state of memory with updated difficulty and stability.
   */
  next_state(memory_state, t, g, r) {
    const { difficulty: d, stability: s } = memory_state ?? {
      difficulty: 0,
      stability: 0
    };
    if (t < 0) {
      throw new FSRSValidationError(`Invalid delta_t "${t}"`);
    }
    if (g < 0 || g > 4) {
      throw new FSRSValidationError(`Invalid grade "${g}"`);
    }
    if (d === 0 && s === 0) {
      return {
        difficulty: clamp(this.init_difficulty(g), 1, 10),
        stability: this.init_stability(g)
      };
    }
    if (g === 0) {
      return {
        difficulty: d,
        stability: s
      };
    }
    if (d < 1 || s < S_MIN) {
      throw new FSRSValidationError(
        `Invalid memory state { difficulty: ${d}, stability: ${s} }`
      );
    }
    const w = this.param.w;
    r = typeof r === "number" ? r : this.forgetting_curve(t, s);
    let new_s;
    if (t === 0 && this.param.enable_short_term) {
      new_s = this.next_short_term_stability(s, g);
    } else if (g === 1) {
      const s_after_fail = this.next_forget_stability(d, s, r);
      let [w_17, w_18] = [0, 0];
      if (this.param.enable_short_term) {
        w_17 = w[17];
        w_18 = w[18];
      }
      const next_s_min = s / Math.exp(w_17 * w_18);
      new_s = clamp(roundTo(next_s_min, 8), S_MIN, s_after_fail);
    } else {
      new_s = this.next_recall_stability(d, s, r, g);
    }
    const new_d = this.next_difficulty(d, g);
    return { difficulty: new_d, stability: new_s };
  }
};
var BasicScheduler = class extends AbstractScheduler {
  learningStepsStrategy;
  constructor(card, now, algorithm, strategies) {
    super(card, now, algorithm, strategies);
    let learningStepStrategy = BasicLearningStepsStrategy;
    if (this.strategies) {
      const custom_strategy = this.strategies.get(StrategyMode.LEARNING_STEPS);
      if (custom_strategy) {
        learningStepStrategy = custom_strategy;
      }
    }
    this.learningStepsStrategy = learningStepStrategy;
  }
  getLearningInfo(card, grade) {
    const parameters = this.algorithm.parameters;
    card.learning_steps = card.learning_steps || 0;
    const steps_strategy = this.learningStepsStrategy(
      parameters,
      card.state,
      card.learning_steps
    );
    const scheduled_minutes = Math.max(
      0,
      steps_strategy[grade]?.scheduled_minutes ?? 0
    );
    const next_steps = Math.max(0, steps_strategy[grade]?.next_step ?? 0);
    return {
      scheduled_minutes,
      next_steps
    };
  }
  /**
   * @description This function applies the learning steps based on the current card's state and grade.
   */
  applyLearningSteps(nextCard, grade, to_state) {
    const { scheduled_minutes, next_steps } = this.getLearningInfo(
      this.current,
      grade
    );
    if (scheduled_minutes > 0 && scheduled_minutes < 1440) {
      nextCard.learning_steps = next_steps;
      nextCard.scheduled_days = 0;
      nextCard.state = to_state;
      nextCard.due = date_scheduler(
        this.review_time,
        Math.round(scheduled_minutes),
        false
        /** true:days false: minute */
      );
    } else {
      nextCard.state = State.Review;
      if (scheduled_minutes >= 1440) {
        nextCard.learning_steps = next_steps;
        nextCard.due = date_scheduler(
          this.review_time,
          Math.round(scheduled_minutes),
          false
          /** true:days false: minute */
        );
        nextCard.scheduled_days = Math.floor(scheduled_minutes / 1440);
      } else {
        nextCard.learning_steps = 0;
        const interval = this.algorithm.next_interval(
          nextCard.stability,
          this.elapsed_days
        );
        nextCard.scheduled_days = interval;
        nextCard.due = date_scheduler(this.review_time, interval, true);
      }
    }
  }
  newState(grade) {
    const exist = this.next.get(grade);
    if (exist) {
      return exist;
    }
    const next = this.next_ds(this.elapsed_days, grade);
    this.applyLearningSteps(next, grade, State.Learning);
    const item = {
      card: next,
      log: this.buildLog(grade)
    };
    this.next.set(grade, item);
    return item;
  }
  learningState(grade) {
    const exist = this.next.get(grade);
    if (exist) {
      return exist;
    }
    const next = this.next_ds(this.elapsed_days, grade);
    this.applyLearningSteps(
      next,
      grade,
      this.last.state
      /** Learning or Relearning */
    );
    const item = {
      card: next,
      log: this.buildLog(grade)
    };
    this.next.set(grade, item);
    return item;
  }
  reviewState(grade) {
    const exist = this.next.get(grade);
    if (exist) {
      return exist;
    }
    const interval = this.elapsed_days;
    const retrievability = this.algorithm.forgetting_curve(
      interval,
      this.current.stability
    );
    const next_again = this.next_ds(interval, Rating.Again, retrievability);
    const next_hard = this.next_ds(interval, Rating.Hard, retrievability);
    const next_good = this.next_ds(interval, Rating.Good, retrievability);
    const next_easy = this.next_ds(interval, Rating.Easy, retrievability);
    this.next_interval(next_hard, next_good, next_easy, interval);
    this.next_state(next_hard, next_good, next_easy);
    this.applyLearningSteps(next_again, Rating.Again, State.Relearning);
    next_again.lapses += 1;
    const item_again = {
      card: next_again,
      log: this.buildLog(Rating.Again)
    };
    const item_hard = {
      card: next_hard,
      log: super.buildLog(Rating.Hard)
    };
    const item_good = {
      card: next_good,
      log: super.buildLog(Rating.Good)
    };
    const item_easy = {
      card: next_easy,
      log: super.buildLog(Rating.Easy)
    };
    this.next.set(Rating.Again, item_again);
    this.next.set(Rating.Hard, item_hard);
    this.next.set(Rating.Good, item_good);
    this.next.set(Rating.Easy, item_easy);
    return this.next.get(grade);
  }
  /**
   * Review next_ds
   */
  next_ds(t, g, r) {
    const next_state = this.algorithm.next_state(
      {
        difficulty: this.current.difficulty,
        stability: this.current.stability
      },
      t,
      g,
      r
    );
    const card = TypeConvert.card(this.current);
    card.difficulty = next_state.difficulty;
    card.stability = next_state.stability;
    return card;
  }
  /**
   * Review next_interval
   */
  next_interval(next_hard, next_good, next_easy, interval) {
    let hard_interval, good_interval;
    hard_interval = this.algorithm.next_interval(next_hard.stability, interval);
    good_interval = this.algorithm.next_interval(next_good.stability, interval);
    hard_interval = Math.min(hard_interval, good_interval);
    good_interval = Math.max(good_interval, hard_interval + 1);
    const easy_interval = Math.max(
      this.algorithm.next_interval(next_easy.stability, interval),
      good_interval + 1
    );
    next_hard.scheduled_days = hard_interval;
    next_hard.due = date_scheduler(this.review_time, hard_interval, true);
    next_good.scheduled_days = good_interval;
    next_good.due = date_scheduler(this.review_time, good_interval, true);
    next_easy.scheduled_days = easy_interval;
    next_easy.due = date_scheduler(this.review_time, easy_interval, true);
  }
  /**
   * Review next_state
   */
  next_state(next_hard, next_good, next_easy) {
    next_hard.state = State.Review;
    next_hard.learning_steps = 0;
    next_good.state = State.Review;
    next_good.learning_steps = 0;
    next_easy.state = State.Review;
    next_easy.learning_steps = 0;
  }
};
var LongTermScheduler = class extends AbstractScheduler {
  newState(grade) {
    const exist = this.next.get(grade);
    if (exist) {
      return exist;
    }
    this.current.scheduled_days = 0;
    this.current.elapsed_days = 0;
    const first_interval = 0;
    const next_again = this.next_ds(first_interval, Rating.Again);
    const next_hard = this.next_ds(first_interval, Rating.Hard);
    const next_good = this.next_ds(first_interval, Rating.Good);
    const next_easy = this.next_ds(first_interval, Rating.Easy);
    this.next_interval(
      next_again,
      next_hard,
      next_good,
      next_easy,
      first_interval
    );
    this.next_state(next_again, next_hard, next_good, next_easy);
    this.update_next(next_again, next_hard, next_good, next_easy);
    return this.next.get(grade);
  }
  next_ds(t, g, r) {
    const next_state = this.algorithm.next_state(
      {
        difficulty: this.current.difficulty,
        stability: this.current.stability
      },
      t,
      g,
      r
    );
    const card = TypeConvert.card(this.current);
    card.difficulty = next_state.difficulty;
    card.stability = next_state.stability;
    return card;
  }
  /**
   * @see https://github.com/open-spaced-repetition/ts-fsrs/issues/98#issuecomment-2241923194
   */
  learningState(grade) {
    return this.reviewState(grade);
  }
  reviewState(grade) {
    const exist = this.next.get(grade);
    if (exist) {
      return exist;
    }
    const interval = this.elapsed_days;
    const retrievability = this.algorithm.forgetting_curve(
      interval,
      this.current.stability
    );
    const next_again = this.next_ds(interval, Rating.Again, retrievability);
    const next_hard = this.next_ds(interval, Rating.Hard, retrievability);
    const next_good = this.next_ds(interval, Rating.Good, retrievability);
    const next_easy = this.next_ds(interval, Rating.Easy, retrievability);
    this.next_interval(next_again, next_hard, next_good, next_easy, interval);
    this.next_state(next_again, next_hard, next_good, next_easy);
    next_again.lapses += 1;
    this.update_next(next_again, next_hard, next_good, next_easy);
    return this.next.get(grade);
  }
  /**
   * Review/New next_interval
   */
  next_interval(next_again, next_hard, next_good, next_easy, interval) {
    let again_interval, hard_interval, good_interval, easy_interval;
    again_interval = this.algorithm.next_interval(
      next_again.stability,
      interval
    );
    hard_interval = this.algorithm.next_interval(next_hard.stability, interval);
    good_interval = this.algorithm.next_interval(next_good.stability, interval);
    easy_interval = this.algorithm.next_interval(next_easy.stability, interval);
    again_interval = Math.min(again_interval, hard_interval);
    hard_interval = Math.max(hard_interval, again_interval + 1);
    good_interval = Math.max(good_interval, hard_interval + 1);
    easy_interval = Math.max(easy_interval, good_interval + 1);
    next_again.scheduled_days = again_interval;
    next_again.due = date_scheduler(this.review_time, again_interval, true);
    next_hard.scheduled_days = hard_interval;
    next_hard.due = date_scheduler(this.review_time, hard_interval, true);
    next_good.scheduled_days = good_interval;
    next_good.due = date_scheduler(this.review_time, good_interval, true);
    next_easy.scheduled_days = easy_interval;
    next_easy.due = date_scheduler(this.review_time, easy_interval, true);
  }
  /**
   * Review/New next_state
   */
  next_state(next_again, next_hard, next_good, next_easy) {
    next_again.state = State.Review;
    next_again.learning_steps = 0;
    next_hard.state = State.Review;
    next_hard.learning_steps = 0;
    next_good.state = State.Review;
    next_good.learning_steps = 0;
    next_easy.state = State.Review;
    next_easy.learning_steps = 0;
  }
  update_next(next_again, next_hard, next_good, next_easy) {
    const item_again = {
      card: next_again,
      log: this.buildLog(Rating.Again)
    };
    const item_hard = {
      card: next_hard,
      log: super.buildLog(Rating.Hard)
    };
    const item_good = {
      card: next_good,
      log: super.buildLog(Rating.Good)
    };
    const item_easy = {
      card: next_easy,
      log: super.buildLog(Rating.Easy)
    };
    this.next.set(Rating.Again, item_again);
    this.next.set(Rating.Hard, item_hard);
    this.next.set(Rating.Good, item_good);
    this.next.set(Rating.Easy, item_easy);
  }
};
var Reschedule = class {
  fsrs;
  /**
   * Creates an instance of the `Reschedule` class.
   * @param fsrs - An instance of the FSRS class used for scheduling.
   */
  constructor(fsrs2) {
    this.fsrs = fsrs2;
  }
  /**
   * Replays a review for a card and determines the next review date based on the given rating.
   * @param card - The card being reviewed.
   * @param reviewed - The date the card was reviewed.
   * @param rating - The grade given to the card during the review.
   * @returns A `RecordLogItem` containing the updated card and review log.
   */
  replay(card, reviewed, rating) {
    return this.fsrs.next(card, reviewed, rating);
  }
  /**
   * Processes a manual review for a card, allowing for custom state, stability, difficulty, and due date.
   * @param card - The card being reviewed.
   * @param state - The state of the card after the review.
   * @param reviewed - The date the card was reviewed.
   * @param elapsed_days - The number of days since the last review.
   * @param stability - (Optional) The stability of the card.
   * @param difficulty - (Optional) The difficulty of the card.
   * @param due - (Optional) The due date for the next review.
   * @returns A `RecordLogItem` containing the updated card and review log.
   * @throws Will throw an error if the state or due date is not provided when required.
   */
  handleManualRating(card, state, reviewed, elapsed_days, stability, difficulty, due) {
    if (typeof state === "undefined") {
      throw new FSRSValidationError(
        "reschedule: state is required for manual rating"
      );
    }
    let log;
    let next_card;
    if (state === State.New) {
      log = {
        rating: Rating.Manual,
        state,
        due: due ?? reviewed,
        stability: card.stability,
        difficulty: card.difficulty,
        elapsed_days,
        last_elapsed_days: card.elapsed_days,
        scheduled_days: card.scheduled_days,
        learning_steps: card.learning_steps,
        review: reviewed
      };
      next_card = createEmptyCard(reviewed);
      next_card.last_review = reviewed;
    } else {
      if (typeof due === "undefined") {
        throw new FSRSValidationError(
          "reschedule: due is required for manual rating"
        );
      }
      const scheduled_days = date_diff(due, reviewed, "days");
      log = {
        rating: Rating.Manual,
        state: card.state,
        due: card.last_review || card.due,
        stability: card.stability,
        difficulty: card.difficulty,
        elapsed_days,
        last_elapsed_days: card.elapsed_days,
        scheduled_days: card.scheduled_days,
        learning_steps: card.learning_steps,
        review: reviewed
      };
      next_card = {
        ...card,
        state,
        due,
        last_review: reviewed,
        stability: stability || card.stability,
        difficulty: difficulty || card.difficulty,
        elapsed_days,
        scheduled_days,
        reps: card.reps + 1
      };
    }
    return { card: next_card, log };
  }
  /**
   * Reschedules a card based on its review history.
   *
   * @param current_card - The card to be rescheduled.
   * @param reviews - An array of review history objects.
   * @returns An array of record log items representing the rescheduling process.
   */
  reschedule(current_card, reviews) {
    const collections = [];
    let cur_card = createEmptyCard(current_card.due);
    for (const review of reviews) {
      let item;
      review.review = TypeConvert.time(review.review);
      if (review.rating === Rating.Manual) {
        let interval = 0;
        if (cur_card.state !== State.New && cur_card.last_review) {
          interval = date_diff(review.review, cur_card.last_review, "days");
        }
        item = this.handleManualRating(
          cur_card,
          review.state,
          review.review,
          interval,
          review.stability,
          review.difficulty,
          review.due ? TypeConvert.time(review.due) : void 0
        );
      } else {
        item = this.replay(cur_card, review.review, review.rating);
      }
      collections.push(item);
      cur_card = item.card;
    }
    return collections;
  }
  calculateManualRecord(current_card, now, record_log_item, update_memory) {
    if (!record_log_item) {
      return null;
    }
    const { card: reschedule_card, log } = record_log_item;
    const cur_card = TypeConvert.card(current_card);
    if (cur_card.due.getTime() === reschedule_card.due.getTime()) {
      return null;
    }
    cur_card.scheduled_days = date_diff(
      reschedule_card.due,
      cur_card.due,
      "days"
    );
    return this.handleManualRating(
      cur_card,
      reschedule_card.state,
      TypeConvert.time(now),
      log.elapsed_days,
      update_memory ? reschedule_card.stability : void 0,
      update_memory ? reschedule_card.difficulty : void 0,
      reschedule_card.due
    );
  }
};
function applyAfterHandler(value, afterHandler) {
  return typeof afterHandler === "function" ? afterHandler(value) : value;
}
var FSRS = class extends FSRSAlgorithm {
  strategyHandler = /* @__PURE__ */ new Map();
  Scheduler;
  constructor(param) {
    super(param);
    const { enable_short_term } = this.parameters;
    this.Scheduler = enable_short_term ? BasicScheduler : LongTermScheduler;
  }
  params_handler_proxy() {
    const _this = this;
    return {
      set: function(target, prop, value) {
        if (prop === "request_retention" && Number.isFinite(value)) {
          _this.intervalModifier = _this.calculate_interval_modifier(
            Number(value)
          );
        } else if (prop === "enable_short_term") {
          _this.Scheduler = value === true ? BasicScheduler : LongTermScheduler;
        } else if (prop === "w") {
          value = migrateParameters(
            value,
            target.relearning_steps.length,
            target.enable_short_term
          );
          value = clipParameters(
            Array.from(value),
            target.relearning_steps.length,
            target.enable_short_term
          );
          _this.forgetting_curve = forgetting_curve.bind(this, value);
          _this.intervalModifier = _this.calculate_interval_modifier(
            Number(target.request_retention)
          );
        }
        Reflect.set(target, prop, value);
        return true;
      }
    };
  }
  useStrategy(mode, handler) {
    this.strategyHandler.set(mode, handler);
    return this;
  }
  clearStrategy(mode) {
    if (mode) {
      this.strategyHandler.delete(mode);
    } else {
      this.strategyHandler.clear();
    }
    return this;
  }
  getScheduler(card, now) {
    const schedulerStrategy = this.strategyHandler.get(
      StrategyMode.SCHEDULER
    );
    const Scheduler = schedulerStrategy || this.Scheduler;
    const instance = new Scheduler(card, now, this, this.strategyHandler);
    return instance;
  }
  /**
   * Display the collection of cards and logs for the four scenarios after scheduling the card at the current time.
   * @param card Card to be processed
   * @param now Current time or scheduled time
   * @param afterHandler Convert the result to another type. (Optional)
   * @example
   * ```typescript
   * const card: Card = createEmptyCard(new Date());
   * const f = fsrs();
   * const recordLog = f.repeat(card, new Date());
   * ```
   * @example
   * ```typescript
   * interface RevLogUnchecked
   *   extends Omit<ReviewLog, "due" | "review" | "state" | "rating"> {
   *   cid: string;
   *   due: Date | number;
   *   state: StateType;
   *   review: Date | number;
   *   rating: RatingType;
   * }
   *
   * interface RepeatRecordLog {
   *   card: CardUnChecked; //see method: createEmptyCard
   *   log: RevLogUnchecked;
   * }
   *
   * function repeatAfterHandler(recordLog: RecordLog) {
   *     const record: { [key in Grade]: RepeatRecordLog } = {} as {
   *       [key in Grade]: RepeatRecordLog;
   *     };
   *     for (const grade of Grades) {
   *       record[grade] = {
   *         card: {
   *           ...(recordLog[grade].card as Card & { cid: string }),
   *           due: recordLog[grade].card.due.getTime(),
   *           state: State[recordLog[grade].card.state] as StateType,
   *           last_review: recordLog[grade].card.last_review
   *             ? recordLog[grade].card.last_review!.getTime()
   *             : null,
   *         },
   *         log: {
   *           ...recordLog[grade].log,
   *           cid: (recordLog[grade].card as Card & { cid: string }).cid,
   *           due: recordLog[grade].log.due.getTime(),
   *           review: recordLog[grade].log.review.getTime(),
   *           state: State[recordLog[grade].log.state] as StateType,
   *           rating: Rating[recordLog[grade].log.rating] as RatingType,
   *         },
   *       };
   *     }
   *     return record;
   * }
   * const card: Card = createEmptyCard(new Date(), cardAfterHandler); //see method:  createEmptyCard
   * const f = fsrs();
   * const recordLog = f.repeat(card, new Date(), repeatAfterHandler);
   * ```
   */
  repeat(card, now, afterHandler) {
    const instance = this.getScheduler(card, now);
    const recordLog = instance.preview();
    return applyAfterHandler(recordLog, afterHandler);
  }
  /**
   * Display the collection of cards and logs for the card scheduled at the current time, after applying a specific grade rating.
   * @param card Card to be processed
   * @param now Current time or scheduled time
   * @param grade Rating of the review (Again, Hard, Good, Easy)
   * @param afterHandler Convert the result to another type. (Optional)
   * @example
   * ```typescript
   * const card: Card = createEmptyCard(new Date());
   * const f = fsrs();
   * const recordLogItem = f.next(card, new Date(), Rating.Again);
   * ```
   * @example
   * ```typescript
   * interface RevLogUnchecked
   *   extends Omit<ReviewLog, "due" | "review" | "state" | "rating"> {
   *   cid: string;
   *   due: Date | number;
   *   state: StateType;
   *   review: Date | number;
   *   rating: RatingType;
   * }
   *
   * interface NextRecordLog {
   *   card: CardUnChecked; //see method: createEmptyCard
   *   log: RevLogUnchecked;
   * }
   *
  function nextAfterHandler(recordLogItem: RecordLogItem) {
    const recordItem = {
      card: {
        ...(recordLogItem.card as Card & { cid: string }),
        due: recordLogItem.card.due.getTime(),
        state: State[recordLogItem.card.state] as StateType,
        last_review: recordLogItem.card.last_review
          ? recordLogItem.card.last_review!.getTime()
          : null,
      },
      log: {
        ...recordLogItem.log,
        cid: (recordLogItem.card as Card & { cid: string }).cid,
        due: recordLogItem.log.due.getTime(),
        review: recordLogItem.log.review.getTime(),
        state: State[recordLogItem.log.state] as StateType,
        rating: Rating[recordLogItem.log.rating] as RatingType,
      },
    };
    return recordItem
  }
   * const card: Card = createEmptyCard(new Date(), cardAfterHandler); //see method:  createEmptyCard
   * const f = fsrs();
   * const recordLogItem = f.repeat(card, new Date(), Rating.Again, nextAfterHandler);
   * ```
   */
  next(card, now, grade, afterHandler) {
    const instance = this.getScheduler(card, now);
    const g = TypeConvert.rating(grade);
    if (g === Rating.Manual) {
      throw new FSRSValidationError("Cannot review a manual rating");
    }
    const recordLogItem = instance.review(g);
    return applyAfterHandler(recordLogItem, afterHandler);
  }
  /**
   * Get the retrievability of the card
   * @param card  Card to be processed
   * @param now  Current time or scheduled time
   * @param format  default:true , Convert the result to another type. (Optional)
   * @returns  The retrievability of the card,if format is true, the result is a string, otherwise it is a number
   */
  get_retrievability(card, now, format = true) {
    const processedCard = TypeConvert.card(card);
    now = now ? TypeConvert.time(now) : /* @__PURE__ */ new Date();
    const t = processedCard.state !== State.New ? Math.max(date_diff(now, processedCard.last_review, "days"), 0) : 0;
    const r = processedCard.state !== State.New ? this.forgetting_curve(t, +processedCard.stability.toFixed(8)) : 0;
    return format ? `${(r * 100).toFixed(2)}%` : r;
  }
  /**
   *
   * @param card Card to be processed
   * @param log last review log
   * @param afterHandler Convert the result to another type. (Optional)
   * @example
   * ```typescript
   * const now = new Date();
   * const f = fsrs();
   * const emptyCardFormAfterHandler = createEmptyCard(now);
   * const repeatFormAfterHandler = f.repeat(emptyCardFormAfterHandler, now);
   * const { card, log } = repeatFormAfterHandler[Rating.Hard];
   * const rollbackFromAfterHandler = f.rollback(card, log);
   * ```
   *
   * @example
   * ```typescript
   * const now = new Date();
   * const f = fsrs();
   * const emptyCardFormAfterHandler = createEmptyCard(now, cardAfterHandler);  //see method: createEmptyCard
   * const repeatFormAfterHandler = f.repeat(emptyCardFormAfterHandler, now, repeatAfterHandler); //see method: fsrs.repeat()
   * const { card, log } = repeatFormAfterHandler[Rating.Hard];
   * const rollbackFromAfterHandler = f.rollback(card, log, cardAfterHandler);
   * ```
   */
  rollback(card, log, afterHandler) {
    const processedCard = TypeConvert.card(card);
    const processedLog = TypeConvert.review_log(log);
    if (processedLog.rating === Rating.Manual) {
      throw new FSRSValidationError("Cannot rollback a manual rating");
    }
    let last_due;
    let last_review;
    let last_lapses;
    switch (processedLog.state) {
      case State.New:
        last_due = processedLog.due;
        last_review = void 0;
        last_lapses = 0;
        break;
      case State.Learning:
      case State.Relearning:
      case State.Review:
        last_due = processedLog.review;
        last_review = processedLog.due;
        last_lapses = processedCard.lapses - (processedLog.rating === Rating.Again && processedLog.state === State.Review ? 1 : 0);
        break;
    }
    const prevCard = {
      ...processedCard,
      due: last_due,
      stability: processedLog.stability,
      difficulty: processedLog.difficulty,
      elapsed_days: processedLog.last_elapsed_days,
      scheduled_days: processedLog.scheduled_days,
      reps: Math.max(0, processedCard.reps - 1),
      lapses: Math.max(0, last_lapses),
      learning_steps: processedLog.learning_steps,
      state: processedLog.state,
      last_review
    };
    return applyAfterHandler(prevCard, afterHandler);
  }
  /**
   *
   * @param card Card to be processed
   * @param now Current time or scheduled time
   * @param reset_count Should the review count information(reps,lapses) be reset. (Optional)
   * @param afterHandler Convert the result to another type. (Optional)
   * @example
   * ```typescript
   * const now = new Date();
   * const f = fsrs();
   * const emptyCard = createEmptyCard(now);
   * const scheduling_cards = f.repeat(emptyCard, now);
   * const { card, log } = scheduling_cards[Rating.Hard];
   * const forgetCard = f.forget(card, new Date(), true);
   * ```
   *
   * @example
   * ```typescript
   * interface RepeatRecordLog {
   *   card: CardUnChecked; //see method: createEmptyCard
   *   log: RevLogUnchecked; //see method: fsrs.repeat()
   * }
   *
   * function forgetAfterHandler(recordLogItem: RecordLogItem): RepeatRecordLog {
   *     return {
   *       card: {
   *         ...(recordLogItem.card as Card & { cid: string }),
   *         due: recordLogItem.card.due.getTime(),
   *         state: State[recordLogItem.card.state] as StateType,
   *         last_review: recordLogItem.card.last_review
   *           ? recordLogItem.card.last_review!.getTime()
   *           : null,
   *       },
   *       log: {
   *         ...recordLogItem.log,
   *         cid: (recordLogItem.card as Card & { cid: string }).cid,
   *         due: recordLogItem.log.due.getTime(),
   *         review: recordLogItem.log.review.getTime(),
   *         state: State[recordLogItem.log.state] as StateType,
   *         rating: Rating[recordLogItem.log.rating] as RatingType,
   *       },
   *     };
   * }
   * const now = new Date();
   * const f = fsrs();
   * const emptyCardFormAfterHandler = createEmptyCard(now, cardAfterHandler); //see method:  createEmptyCard
   * const repeatFormAfterHandler = f.repeat(emptyCardFormAfterHandler, now, repeatAfterHandler); //see method: fsrs.repeat()
   * const { card } = repeatFormAfterHandler[Rating.Hard];
   * const forgetFromAfterHandler = f.forget(card, date_scheduler(now, 1, true), false, forgetAfterHandler);
   * ```
   */
  forget(card, now, reset_count = false, afterHandler) {
    const processedCard = TypeConvert.card(card);
    now = TypeConvert.time(now);
    const scheduled_days = processedCard.state === State.New ? 0 : date_diff(now, processedCard.due, "days");
    const forget_log = {
      rating: Rating.Manual,
      state: processedCard.state,
      due: processedCard.due,
      stability: processedCard.stability,
      difficulty: processedCard.difficulty,
      elapsed_days: 0,
      last_elapsed_days: processedCard.elapsed_days,
      scheduled_days,
      learning_steps: processedCard.learning_steps,
      review: now
    };
    const forget_card = {
      ...processedCard,
      due: now,
      stability: 0,
      difficulty: 0,
      elapsed_days: 0,
      scheduled_days: 0,
      reps: reset_count ? 0 : processedCard.reps,
      lapses: reset_count ? 0 : processedCard.lapses,
      learning_steps: 0,
      state: State.New,
      last_review: processedCard.last_review
    };
    const recordLogItem = { card: forget_card, log: forget_log };
    return applyAfterHandler(recordLogItem, afterHandler);
  }
  /**
   * Reschedules the current card and returns the rescheduled collections and reschedule item.
   *
   * @template T - The type of the record log item.
   * @param {CardInput | Card} current_card - The current card to be rescheduled.
   * @param {Array<FSRSHistory>} reviews - The array of FSRSHistory objects representing the reviews.
   * @param {Partial<RescheduleOptions<T>>} options - The optional reschedule options.
   * @returns {IReschedule<T>} - The rescheduled collections and reschedule item.
   *
   * @example
   * ```typescript
   * const f = fsrs()
   * const grades: Grade[] = [Rating.Good, Rating.Good, Rating.Good, Rating.Good]
   * const reviews_at = [
   *   new Date(2024, 8, 13),
   *   new Date(2024, 8, 13),
   *   new Date(2024, 8, 17),
   *   new Date(2024, 8, 28),
   * ]
   *
   * const reviews: FSRSHistory[] = []
   * for (let i = 0; i < grades.length; i++) {
   *   reviews.push({
   *     rating: grades[i],
   *     review: reviews_at[i],
   *   })
   * }
   *
   * const results_short = scheduler.reschedule(
   *   createEmptyCard(),
   *   reviews,
   *   {
   *     skipManual: false,
   *   }
   * )
   * console.log(results_short)
   * ```
   */
  reschedule(current_card, reviews = [], options = {}) {
    const {
      recordLogHandler,
      reviewsOrderBy,
      skipManual = true,
      now = /* @__PURE__ */ new Date(),
      update_memory_state: updateMemoryState = false
    } = options;
    if (reviewsOrderBy && typeof reviewsOrderBy === "function") {
      reviews.sort(reviewsOrderBy);
    }
    if (skipManual) {
      reviews = reviews.filter((review) => review.rating !== Rating.Manual);
    }
    const rescheduleSvc = new Reschedule(this);
    const collections = rescheduleSvc.reschedule(
      options.first_card || createEmptyCard(),
      reviews
    );
    const len = collections.length;
    const cur_card = TypeConvert.card(current_card);
    const manual_item = rescheduleSvc.calculateManualRecord(
      cur_card,
      now,
      len ? collections[len - 1] : void 0,
      updateMemoryState
    );
    return {
      collections: typeof recordLogHandler === "function" ? collections.map(recordLogHandler) : collections,
      reschedule_item: manual_item ? applyAfterHandler(manual_item, recordLogHandler) : null
    };
  }
};
var fsrs = (params) => {
  return new FSRS(params || {});
};

// lib/engine.ts
var scheduler = fsrs({ request_retention: 0.9 });
var spellingCorrect = (word, answer) => [word.term, ...word.variants].some((v) => normalize(v) === normalize(answer));
function eligibleWords(s, deckId, skill) {
  const ids = new Set(s.decks.find((d) => d.id === deckId)?.wordIds ?? []);
  return s.words.filter((w) => ids.has(w.id) && w.meaning.trim() && (skill !== "listening" || w.audio));
}
function latestEvents(s, skill) {
  return new Map(s.events.filter((e) => e.skill === skill).map((e) => [e.wordId, e]));
}
function passProgress(s, pass) {
  const events = s.events.filter((e) => e.passId === pass.id && e.skill === pass.skill), passed = new Set(events.filter((e) => e.independent).map((e) => e.wordId)), seen = new Set(events.map((e) => e.wordId));
  const available = new Set(eligibleWords(s, pass.deckId, pass.skill).map((w) => w.id));
  const remaining = pass.ids.filter((id) => available.has(id) && !passed.has(id));
  return { completed: pass.ids.filter((id) => passed.has(id)).length, total: pass.ids.length, remaining, fresh: remaining.filter((id) => !seen.has(id)), retry: remaining.filter((id) => seen.has(id)) };
}
function shuffled(items, random = Math.random) {
  const out = [...items];
  for (let n = out.length - 1; n > 0; n--) {
    const j = Math.floor(random() * (n + 1));
    [out[n], out[j]] = [out[j], out[n]];
  }
  return out;
}
function applyAction(old, action, now = /* @__PURE__ */ new Date(), uuid = () => crypto.randomUUID(), random = Math.random) {
  if (old.operations.includes(action.id) || old.events.some((e) => e.id === action.id)) return old;
  if (action.epoch !== old.epoch) throw new LearningError("\u8BB0\u5F55\u5DF2\u6062\u590D\u5230\u53E6\u4E00\u4EFD\u5907\u4EFD\u3002\u8BF7\u4FDD\u7559\u5F53\u524D\u8F93\u5165\uFF0C\u91CD\u65B0\u8F7D\u5165\u540E\u518D\u7EC3\u4E60\u3002", 409);
  const s = structuredClone(old);
  if (action.type === "restore") {
    return { ...structuredClone(action.state), epoch: uuid(), operations: [...action.state.operations.slice(-4999), action.id] };
  }
  if (action.type === "import") {
    let deck = action.deckId ? s.decks.find((d) => d.id === action.deckId) : void 0;
    if (action.deckId && !deck) throw new LearningError("\u8BCD\u5E93\u4E0D\u5B58\u5728");
    if (!deck) {
      deck = { id: uuid(), name: action.name, wordIds: [] };
      s.decks.push(deck);
    }
    for (const row of action.rows) {
      let word = s.words.find((w) => normalize(w.term) === normalize(row.term) && normalize(w.meaning) === normalize(row.meaning));
      if (!word && row.meaning) word = s.words.find((w) => normalize(w.term) === normalize(row.term) && !w.meaning);
      if (!word && !row.meaning) word = s.words.find((w) => normalize(w.term) === normalize(row.term));
      if (word) {
        if (!word.meaning && row.meaning) Object.assign(word, row, { version: word.version + 1 });
      } else {
        word = { ...row, id: uuid(), version: 1 };
        s.words.push(word);
      }
      if (!deck.wordIds.includes(word.id)) deck.wordIds.push(word.id);
    }
  } else if (action.type === "edit") {
    const word = s.words.find((w) => w.id === action.wordId);
    if (!word) throw new LearningError("\u8BCD\u6761\u4E0D\u5B58\u5728");
    if (word.version !== action.version) throw new LearningError("\u8BCD\u6761\u5DF2\u88AB\u66F4\u65B0\u3002\u8BF7\u91CD\u65B0\u6253\u5F00\u7F16\u8F91\uFF0C\u5DF2\u4FDD\u5B58\u7684\u5B66\u4E60\u8BB0\u5F55\u4ECD\u5728\u3002", 409);
    if (s.words.some((w) => w.id !== word.id && normalize(w.term) === normalize(action.content.term) && normalize(w.meaning) === normalize(action.content.meaning))) throw new LearningError("\u5DF2\u6709\u76F8\u540C\u8BCD\u6761\u548C\u8BCD\u4E49\uFF0C\u8BF7\u76F4\u63A5\u4F7F\u7528\u5DF2\u6709\u8BB0\u5F55\u3002");
    const changed = normalize(word.term) !== normalize(action.content.term);
    Object.assign(word, action.content, { version: word.version + 1 });
    if (changed) delete word.audio;
  } else if (action.type === "start") {
    const key = passKey(action.deckId, action.skill, action.strategy), previous = s.passes[key];
    if (previous && passProgress(s, previous).remaining.length) return old;
    const latest = latestEvents(s, action.skill);
    const ids = eligibleWords(s, action.deckId, action.skill).filter((w) => action.strategy === "shuffle" || !latest.get(w.id)?.independent).map((w) => w.id);
    if (!ids.length) throw new LearningError(action.skill === "listening" ? "\u6CA1\u6709\u53EF\u7EC3\u7684\u542C\u8FA8\u8BCD\u6761\uFF0C\u8BF7\u5148\u8865\u9F50\u4E2D\u6587\u548C\u5F55\u97F3\uFF0C\u6216\u9009\u62E9\u4E71\u5E8F\u518D\u7EC3\u3002" : "\u8FD9\u4E2A\u8303\u56F4\u5DF2\u7ECF\u5B8C\u6574\u56DE\u5FC6\u8FC7\uFF0C\u53EF\u4EE5\u9009\u62E9\u300C\u4E71\u5E8F\u5237\u4E00\u904D\u300D\u3002");
    s.passes[key] = { id: action.id, deckId: action.deckId, skill: action.skill, strategy: action.strategy, ids: shuffled(ids, random), startedAt: now.toISOString() };
  } else if (action.type === "review") {
    const word = s.words.find((w) => w.id === action.wordId), pass = s.passes[action.passKey];
    if (!word?.meaning || !pass || pass.id !== action.passId || pass.skill !== action.skill || !pass.ids.includes(action.wordId)) throw new LearningError("\u7EC3\u4E60\u8303\u56F4\u5DF2\u6539\u53D8\uFF0C\u8BF7\u91CD\u65B0\u8F7D\u5165\u5F53\u524D\u8FDB\u5EA6\u3002", 409);
    if (action.skill === "listening" && (!word.audio || !action.heard)) throw new LearningError("\u8BF7\u5148\u5B8C\u6574\u64AD\u653E\u5F55\u97F3\uFF0C\u518D\u8BB0\u5F55\u542C\u8FA8\u3002");
    const grade = action.hintLevel ? 1 : action.skill === "spelling" ? spellingCorrect(word, action.answer) ? 3 : 1 : action.grade;
    const key = keyFor(word.id, action.skill), previous = s.progress[key];
    const card = previous ? { ...previous.card, due: new Date(previous.card.due), last_review: previous.card.last_review ? new Date(previous.card.last_review) : void 0 } : createEmptyCard(now);
    const updated = scheduler.next(card, now, grade).card;
    s.progress[key] = { version: (previous?.version ?? 0) + 1, card: JSON.parse(JSON.stringify(updated)) };
    const last = s.events.findLast((e) => e.wordId === word.id && e.skill === action.skill);
    s.events.push({ id: action.id, wordId: word.id, skill: action.skill, passId: pass.id, at: now.toISOString(), grade, hintLevel: action.hintLevel, answer: action.answer, independent: grade === 3, delayed: !!last && +now - +new Date(last.at) >= 864e5 });
  }
  s.operations = [...s.operations.slice(-4999), action.id];
  return s;
}

// server/store.ts
function dataDir() {
  const dir = (0, import_node_path.resolve)(process.env.SHUACI_DATA_DIR || (0, import_node_path.join)((0, import_node_os.homedir)(), "Library/Application Support/shuaci"));
  if ((dir.startsWith("/tmp/") || dir.startsWith("/private/tmp/") || dir.startsWith("/var/folders/")) && process.env.SHUACI_TEST !== "1") throw Error("\u5B66\u4E60\u6570\u636E\u4E0D\u80FD\u5B58\u653E\u5728\u4E34\u65F6\u76EE\u5F55");
  (0, import_node_fs.mkdirSync)(dir, { recursive: true, mode: 448 });
  return dir;
}
var cache = globalThis;
function database() {
  if (cache.shuaciDB) return cache.shuaciDB;
  const file2 = (0, import_node_path.join)(dataDir(), "notebook.sqlite"), db = new import_node_sqlite.DatabaseSync(file2);
  (0, import_node_fs.chmodSync)(file2, 384);
  db.exec("PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000; CREATE TABLE IF NOT EXISTS notebook(id INTEGER PRIMARY KEY CHECK(id=1), revision INTEGER NOT NULL, payload TEXT NOT NULL);");
  if (!db.prepare("SELECT id FROM notebook WHERE id=1").get()) db.prepare("INSERT INTO notebook VALUES(1,1,?)").run(JSON.stringify(stateSchema.parse(initialState())));
  cache.shuaciDB = db;
  return db;
}
function readSnapshot() {
  const row = database().prepare("SELECT revision,payload FROM notebook WHERE id=1").get();
  return { revision: row.revision, state: stateSchema.parse(JSON.parse(row.payload)) };
}
function readRevision() {
  return database().prepare("SELECT revision FROM notebook WHERE id=1").get().revision;
}
function mutate(reduce) {
  const db = database();
  db.exec("BEGIN IMMEDIATE");
  try {
    const before = readSnapshot(), next = reduce(before);
    if (next === before.state) {
      db.exec("COMMIT");
      return { before, next: before };
    }
    const checked = stateSchema.parse(next), payload = JSON.stringify(checked);
    if (Buffer.byteLength(payload) > 2e7) throw new LearningError("\u8BB0\u5F55\u5DF2\u63A5\u8FD1\u5BB9\u91CF\u4E0A\u9650\uFF0C\u8BF7\u5148\u5BFC\u51FA\u5907\u4EFD\u3002", 413);
    const folder = (0, import_node_path.join)(dataDir(), "backups");
    (0, import_node_fs.mkdirSync)(folder, { recursive: true, mode: 448 });
    const file2 = (0, import_node_path.join)(folder, `before-${before.revision}-${(0, import_node_crypto.randomUUID)()}.json`);
    (0, import_node_fs.writeFileSync)(file2 + ".partial", JSON.stringify(before), { mode: 384 });
    (0, import_node_fs.renameSync)(file2 + ".partial", file2);
    db.prepare("UPDATE notebook SET revision=revision+1,payload=? WHERE id=1 AND revision=?").run(payload, before.revision);
    db.exec("COMMIT");
    return { before, next: { revision: before.revision + 1, state: checked } };
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
}
function saveAction(action) {
  return mutate((current) => {
    if (current.state.operations.includes(action.id) || current.state.events.some((e) => e.id === action.id)) return current.state;
    if (action.revision > current.revision || action.type !== "review" && action.type !== "start" && action.revision !== current.revision) throw new LearningError("\u8FDB\u5EA6\u5DF2\u66F4\u65B0\uFF0C\u8BF7\u91CD\u65B0\u8BFB\u53D6\u540E\u518D\u4FDD\u5B58\u3002\u5F53\u524D\u8F93\u5165\u5DF2\u4FDD\u7559\u3002", 409);
    return applyAction(current.state, action);
  });
}
function saveAudio(wordId, term, epoch, audio) {
  return mutate((current) => {
    if (current.state.epoch !== epoch) throw new LearningError("\u8BB0\u5F55\u5DF2\u6062\u590D\uFF0C\u5F55\u97F3\u672A\u8986\u76D6\u5F53\u524D\u8BCD\u6761\u3002", 409);
    const word = current.state.words.find((w) => w.id === wordId);
    if (!word || word.term !== term) throw new LearningError("\u8BCD\u6761\u5DF2\u7ECF\u4FEE\u6539\uFF0C\u8BF7\u91CD\u65B0\u67E5\u627E\u5F55\u97F3\u3002", 409);
    const state = structuredClone(current.state), target = state.words.find((w) => w.id === wordId);
    target.audio = audio;
    target.version++;
    return state;
  }).next;
}

// server/auth.ts
var import_node_crypto2 = require("node:crypto");
var import_node_fs2 = require("node:fs");
var import_node_path2 = require("node:path");
var cookieName = "shuaci_owner";
var legacySchema = external_exports.object({ salt: external_exports.string().regex(/^[a-f0-9]{32}$/), hash: external_exports.string().regex(/^[a-f0-9]{128}$/) });
var kdf = { N: 16384, r: 8, p: 5, maxmem: 32 * 1024 * 1024 };
var initialized = false;
var hashesRunning = 0;
function authDB() {
  const db = database();
  if (!initialized) {
    db.exec(`
 CREATE TABLE IF NOT EXISTS auth_sessions(token_hash TEXT PRIMARY KEY,expires INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS auth_limits(id TEXT PRIMARY KEY,attempts INTEGER NOT NULL,expires INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS auth_session_versions(token_hash TEXT PRIMARY KEY,version INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS auth_owner(id INTEGER PRIMARY KEY CHECK(id=1),username TEXT NOT NULL,username_key TEXT NOT NULL,password_salt TEXT NOT NULL,password_hash TEXT NOT NULL,question TEXT NOT NULL,answer_salt TEXT NOT NULL,answer_hash TEXT NOT NULL,version INTEGER NOT NULL);
 `);
    initialized = true;
  }
  return db;
}
function account() {
  return authDB().prepare("SELECT * FROM auth_owner WHERE id=1").get();
}
function accountConfigured() {
  return !!account();
}
function authRequired() {
  const host = new URL(process.env.SHUACI_ORIGIN || "http://127.0.0.1:3210").hostname;
  return process.env.SHUACI_AUTH_REQUIRED === "1" || !["localhost", "127.0.0.1", "[::1]"].includes(host) || accountConfigured();
}
function accessConfigured() {
  return (0, import_node_fs2.existsSync)((0, import_node_path2.join)(dataDir(), "auth-private.json"));
}
var digest = (value) => (0, import_node_crypto2.createHash)("sha256").update(value).digest("hex");
var usernameKey = (value) => value.normalize("NFKC").trim().toLowerCase();
var answerKey = (value) => value.normalize("NFKC").trim().replace(/\s+/g, " ").toLowerCase();
function token(request) {
  return request.headers.get("cookie")?.split(";").map((s) => s.trim()).find((s) => s.startsWith(cookieName + "="))?.slice(cookieName.length + 1) || "";
}
function hasSession(request) {
  if (!authRequired()) return true;
  const value = token(request);
  if (!/^[a-f0-9]{64}$/.test(value)) return false;
  const row = authDB().prepare("SELECT s.expires,COALESCE(v.version,0) AS credential_version FROM auth_sessions s LEFT JOIN auth_session_versions v ON v.token_hash=s.token_hash WHERE s.token_hash=?").get(digest(value));
  return !!row && row.expires > Date.now() && row.credential_version === (account()?.version ?? 0);
}
function requireSession(request) {
  if (!hasSession(request)) throw new LearningError("\u8BF7\u5148\u767B\u5F55\u4E2A\u4EBA\u5B66\u4E60\u8D26\u53F7\u3002", 401);
}
function sessionCookie(value, seconds) {
  const path = process.env.NEXT_PUBLIC_BASE_PATH || "/";
  const secure = new URL(process.env.SHUACI_ORIGIN || "http://127.0.0.1:3210").protocol === "https:";
  return `${cookieName}=${value}; Path=${path}; Max-Age=${seconds}; HttpOnly; SameSite=Strict${secure ? "; Secure" : ""}`;
}
function newSession(version2, replace = false) {
  const db = authDB(), now = Date.now(), value = (0, import_node_crypto2.randomBytes)(32).toString("hex"), seconds = 30 * 86400;
  if (replace) db.prepare("DELETE FROM auth_sessions").run();
  db.prepare("DELETE FROM auth_sessions WHERE expires<=?").run(now);
  db.prepare("DELETE FROM auth_session_versions WHERE token_hash NOT IN (SELECT token_hash FROM auth_sessions)").run();
  db.prepare("INSERT INTO auth_sessions(token_hash,expires) VALUES(?,?)").run(digest(value), now + seconds * 1e3);
  db.prepare("INSERT INTO auth_session_versions VALUES(?,?)").run(digest(value), version2);
  return sessionCookie(value, seconds);
}
function limit(request, scope, max, window = 9e5, globalMax = 40) {
  const db = authDB(), now = Date.now(), ip = digest(request.headers.get("x-real-ip") || "local"), ids = [`${scope}:${ip}`, `${scope}:global`];
  db.prepare("DELETE FROM auth_limits WHERE expires<=?").run(now);
  for (const [i, id] of ids.entries()) {
    const row = db.prepare("SELECT attempts FROM auth_limits WHERE id=?").get(id);
    if (row && row.attempts >= (i ? globalMax : max)) throw new LearningError("\u5C1D\u8BD5\u6B21\u6570\u8F83\u591A\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5\uFF08\u6700\u591A 15 \u5206\u949F\uFF09\u3002", 429);
  }
  for (const id of ids) db.prepare("INSERT INTO auth_limits VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET attempts=attempts+1").run(id, 1, now + window);
  return () => {
    for (const id of ids) db.prepare("DELETE FROM auth_limits WHERE id=?").run(id);
  };
}
async function derive(value, salt) {
  if (hashesRunning >= 2) throw new LearningError("\u6B63\u5728\u5904\u7406\u5176\u4ED6\u767B\u5F55\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002", 429);
  hashesRunning++;
  try {
    return await new Promise((resolve3, reject) => (0, import_node_crypto2.scrypt)(value, salt, 64, kdf, (error, key) => error ? reject(error) : resolve3(key.toString("hex"))));
  } finally {
    hashesRunning--;
  }
}
async function matches(value, salt, hash) {
  return (0, import_node_crypto2.timingSafeEqual)(Buffer.from(await derive(value, salt), "hex"), Buffer.from(hash, "hex"));
}
function currentVersion(version2) {
  if (account()?.version !== version2) throw new LearningError("\u8D26\u53F7\u5DF2\u5728\u53E6\u4E00\u53F0\u8BBE\u5907\u66F4\u65B0\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55\u3002", 409);
}
function validatePassword(value) {
  if ([...value].length < 12 || [...value].length > 128 || !value.trim()) throw new LearningError("\u5BC6\u7801\u8BF7\u4F7F\u7528 12\u2013128 \u4E2A\u5B57\u7B26\uFF0C\u53EF\u4EE5\u662F\u4E00\u53E5\u597D\u8BB0\u7684\u8BDD\u3002");
  if (/^(.)\1+$/.test(value) || ["password1234", "123456789012", "1234567890123456", "qwertyuiop123"].includes(value.toLowerCase())) throw new LearningError("\u8FD9\u4E2A\u5BC6\u7801\u592A\u5BB9\u6613\u731C\u5230\uFF0C\u8BF7\u6362\u4E00\u53E5\u53EA\u7528\u4E8E\u8FD9\u91CC\u7684\u5BC6\u7801\u3002");
}
function validateProfile(input) {
  const username = input.username.normalize("NFKC").trim(), question = input.question.trim(), answer = answerKey(input.answer);
  if ([...username].length < 2 || [...username].length > 32 || /[\p{Cc}\p{Cf}]/u.test(username)) throw new LearningError("\u7528\u6237\u540D\u8BF7\u4F7F\u7528 2\u201332 \u4E2A\u5B57\u7B26\u3002");
  validatePassword(input.password);
  if ([...question].length < 6 || [...question].length > 120) throw new LearningError("\u5BC6\u4FDD\u95EE\u9898\u8BF7\u4F7F\u7528 6\u2013120 \u4E2A\u5B57\u7B26\u3002");
  const answerMinimum = (answer.match(new RegExp("\\p{Script=Han}", "gu")) || []).length >= 2 ? 2 : 6;
  if ([...answer].length < answerMinimum || [...answer].length > 128 || answer === usernameKey(username) || answer === answerKey(input.password) || /^(.)\1+$/.test(answer) || ["123456", "12345678", "password", "\u4E0D\u77E5\u9053", "\u6211\u4E0D\u77E5\u9053"].includes(answer)) throw new LearningError("\u5BC6\u4FDD\u7B54\u6848\u652F\u6301\u4E2D\u6587\uFF1A\u81F3\u5C11 2 \u4E2A\u6C49\u5B57\uFF0C\u6216 6 \u4E2A\u5176\u4ED6\u5B57\u7B26\uFF1B\u4E0D\u8981\u4E0E\u7528\u6237\u540D\u6216\u5BC6\u7801\u76F8\u540C\u3002");
  if (answerKey(question).includes(answer) || question.includes(input.password)) throw new LearningError("\u8BF7\u4E0D\u8981\u628A\u5BC6\u7801\u6216\u5BC6\u4FDD\u7B54\u6848\u76F4\u63A5\u5199\u5728\u95EE\u9898\u91CC\u3002");
  return { username, question, answer };
}
function accountStatus(request) {
  const a = account(), authenticated = hasSession(request);
  return { authenticated, required: authRequired(), accountConfigured: !!a, setupAllowed: authenticated && !a, ...authenticated && a ? { username: a.username } : {} };
}
function accountDetails(request) {
  requireSession(request);
  const a = account();
  return { configured: !!a, ...a ? { username: a.username, question: a.question } : {} };
}
async function setupAccount(request, input) {
  requireSession(request);
  if (account()) throw new LearningError("\u8D26\u53F7\u5DF2\u7ECF\u8BBE\u7F6E\uFF0C\u8BF7\u76F4\u63A5\u767B\u5F55\u3002", 409);
  limit(request, "setup", 5);
  const profile = validateProfile(input), passwordSalt = (0, import_node_crypto2.randomBytes)(16).toString("hex"), answerSalt = (0, import_node_crypto2.randomBytes)(16).toString("hex");
  const passwordHash = await derive(input.password, passwordSalt), answerHash = await derive(profile.answer, answerSalt), db = authDB();
  db.exec("BEGIN IMMEDIATE");
  try {
    requireSession(request);
    if (account()) throw new LearningError("\u8D26\u53F7\u5DF2\u5728\u53E6\u4E00\u53F0\u8BBE\u5907\u8BBE\u7F6E\uFF0C\u8BF7\u76F4\u63A5\u767B\u5F55\u3002", 409);
    db.prepare("INSERT INTO auth_owner VALUES(1,?,?,?,?,?,?,?,1)").run(profile.username, usernameKey(profile.username), passwordSalt, passwordHash, profile.question, answerSalt, answerHash);
    const cookie = newSession(1, true);
    db.exec("COMMIT");
    return cookie;
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
}
async function passwordLogin(request, username, password) {
  const clear = limit(request, "login", 10), a = account();
  const valid = await matches(password, a?.password_salt ?? "0".repeat(32), a?.password_hash ?? "0".repeat(128));
  if (!a || !valid || usernameKey(username) !== a.username_key) throw new LearningError("\u7528\u6237\u540D\u6216\u5BC6\u7801\u4E0D\u6B63\u786E\u3002", 401);
  currentVersion(a.version);
  clear();
  return newSession(a.version);
}
function login(request, code) {
  if (account()) throw new LearningError("\u8BF7\u4F7F\u7528\u7528\u6237\u540D\u548C\u5BC6\u7801\u767B\u5F55\u3002", 401);
  if (!accessConfigured()) throw new LearningError("\u8BF7\u5148\u5728\u5DF2\u767B\u5F55\u7684\u7535\u8111\u4E0A\u8BBE\u7F6E\u8D26\u53F7\u3002", 403);
  const clear = limit(request, "legacy", 10), config = legacySchema.parse(JSON.parse((0, import_node_fs2.readFileSync)((0, import_node_path2.join)(dataDir(), "auth-private.json"), "utf8"))), normalized = code.replace(/[\s-]/g, "").toLowerCase(), actual = (0, import_node_crypto2.scryptSync)(normalized, config.salt, 64);
  if (!(0, import_node_crypto2.timingSafeEqual)(actual, Buffer.from(config.hash, "hex"))) throw new LearningError("\u9A8C\u8BC1\u672A\u901A\u8FC7\u3002", 401);
  clear();
  return newSession(0);
}
function recoveryQuestion(request, username) {
  limit(request, "question", 10, 9e5, 30);
  const a = account();
  return { question: a && usernameKey(username) === a.username_key ? a.question : "\u4F60\u4E3A\u8FD9\u4E2A\u5B66\u4E60\u8D26\u53F7\u8BBE\u7F6E\u7684\u5BC6\u4FDD\u7B54\u6848\u662F\u4EC0\u4E48\uFF1F" };
}
async function recoverAccount(request, username, answer, password) {
  validatePassword(password);
  const clear = limit(request, "recover", 5, 9e5, 15), a = account();
  const valid = await matches(answerKey(answer), a?.answer_salt ?? "0".repeat(32), a?.answer_hash ?? "0".repeat(128));
  if (!a || !valid || usernameKey(username) !== a.username_key) throw new LearningError("\u7528\u6237\u540D\u6216\u5BC6\u4FDD\u7B54\u6848\u4E0D\u6B63\u786E\u3002", 401);
  if (answerKey(password) === answerKey(answer)) throw new LearningError("\u65B0\u5BC6\u7801\u4E0D\u80FD\u4E0E\u5BC6\u4FDD\u7B54\u6848\u76F8\u540C\u3002");
  const salt = (0, import_node_crypto2.randomBytes)(16).toString("hex"), hash = await derive(password, salt), db = authDB();
  db.exec("BEGIN IMMEDIATE");
  try {
    currentVersion(a.version);
    db.prepare("UPDATE auth_owner SET password_salt=?,password_hash=?,version=version+1 WHERE id=1 AND version=?").run(salt, hash, a.version);
    db.prepare("DELETE FROM auth_sessions").run();
    db.prepare("DELETE FROM auth_session_versions").run();
    clear();
    db.exec("COMMIT");
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
  return sessionCookie("", 0);
}
async function updateAccount(request, input, currentPassword) {
  requireSession(request);
  const clear = limit(request, "change", 5), a = account();
  if (!a) throw new LearningError("\u8BF7\u5148\u8BBE\u7F6E\u8D26\u53F7\u3002");
  if (!await matches(currentPassword, a.password_salt, a.password_hash)) throw new LearningError("\u5F53\u524D\u5BC6\u7801\u4E0D\u6B63\u786E\u3002", 401);
  const profile = validateProfile(input), passwordSalt = (0, import_node_crypto2.randomBytes)(16).toString("hex"), answerSalt = (0, import_node_crypto2.randomBytes)(16).toString("hex");
  const passwordHash = await derive(input.password, passwordSalt), answerHash = await derive(profile.answer, answerSalt), db = authDB();
  db.exec("BEGIN IMMEDIATE");
  try {
    requireSession(request);
    currentVersion(a.version);
    db.prepare("UPDATE auth_owner SET username=?,username_key=?,password_salt=?,password_hash=?,question=?,answer_salt=?,answer_hash=?,version=version+1 WHERE id=1 AND version=?").run(profile.username, usernameKey(profile.username), passwordSalt, passwordHash, profile.question, answerSalt, answerHash, a.version);
    const cookie = newSession(a.version + 1, true);
    clear();
    db.exec("COMMIT");
    return cookie;
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
}
function logout(request) {
  const db = authDB(), hash = digest(token(request));
  db.prepare("DELETE FROM auth_sessions WHERE token_hash=?").run(hash);
  db.prepare("DELETE FROM auth_session_versions WHERE token_hash=?").run(hash);
  return sessionCookie("", 0);
}

// server/http.ts
function authorizeOrigin(request, write = false) {
  const expected = new URL(process.env.SHUACI_ORIGIN || "http://127.0.0.1:3210");
  if (request.headers.get("host") !== expected.host) throw new LearningError("\u8BF7\u4ECE\u6B63\u5F0F\u5237\u8BCD\u5730\u5740\u6253\u5F00\u3002", 403);
  if (write && request.headers.get("origin") !== expected.origin) throw new LearningError("\u8BF7\u6C42\u6765\u6E90\u4E0D\u5339\u914D\uFF0C\u8BF7\u4ECE\u5F53\u524D\u9875\u9762\u91CD\u8BD5\u3002", 403);
}
function authorize(request, write = false) {
  authorizeOrigin(request, write);
  requireSession(request);
}
function json(data, status = 200) {
  return Response.json(data, { status, headers: { "Cache-Control": "private, no-store", "Cross-Origin-Resource-Policy": "same-origin" } });
}
async function readBytes(request, max = 2e6) {
  if (Number(request.headers.get("content-length") || 0) > max) throw new LearningError("\u6587\u4EF6\u592A\u5927\uFF0C\u8BF7\u5206\u6279\u4E0A\u4F20\u3002", 413);
  const reader = request.body?.getReader();
  if (!reader) return new Uint8Array();
  const parts = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > max) {
      await reader.cancel();
      throw new LearningError("\u6587\u4EF6\u592A\u5927\uFF0C\u8BF7\u5206\u6279\u4E0A\u4F20\u3002", 413);
    }
    parts.push(value);
  }
  const bytes = new Uint8Array(size);
  let at = 0;
  for (const part of parts) {
    bytes.set(part, at);
    at += part.length;
  }
  return bytes;
}
async function readJSON(request, max) {
  try {
    return JSON.parse(new TextDecoder().decode(await readBytes(request, max)));
  } catch (e) {
    if (e instanceof LearningError) throw e;
    throw new LearningError("\u6587\u4EF6\u4E0D\u662F\u6709\u6548\u7684 JSON\u3002");
  }
}
function failure(error) {
  if (error instanceof LearningError) return json({ error: error.message }, error.status);
  console.error(error instanceof Error ? error.message : "Unknown error");
  return json({ error: "\u4FDD\u5B58\u6216\u8BFB\u53D6\u5931\u8D25\uFF0C\u8F93\u5165\u4ECD\u4FDD\u7559\u5728\u5F53\u524D\u9875\u9762\u3002\u8BF7\u91CD\u8BD5\u3002" }, 500);
}

// app/api/notebook/route.ts
var runtime = "nodejs";
var dynamic = "force-dynamic";
async function GET(request) {
  try {
    authorize(request);
    const revision = new URL(request.url).searchParams.get("revision");
    if (revision && /^\d+$/.test(revision) && Number(revision) === readRevision()) return json({ revision: Number(revision), unchanged: true });
    return json(readSnapshot());
  } catch (e) {
    return failure(e);
  }
}
async function POST(request) {
  try {
    authorize(request, true);
    const parsed = actionSchema.safeParse(await readJSON(request));
    if (!parsed.success) return json({ error: parsed.error.issues[0].message }, 400);
    const action = parsed.data, { before, next } = saveAction(action);
    if (action.type === "review" && next.revision === before.revision + 1 && action.revision === before.revision) {
      const key = keyFor(action.wordId, action.skill);
      return json({ revision: next.revision, baseRevision: before.revision, delta: { event: next.state.events.at(-1), key, progress: next.state.progress[key], operationId: action.id } });
    }
    return json(next);
  } catch (e) {
    return failure(e);
  }
}

// app/api/recordings/route.ts
var route_exports2 = {};
__export(route_exports2, {
  POST: () => POST2,
  dynamic: () => dynamic2,
  runtime: () => runtime2
});

// server/recordings.ts
var import_node_fs3 = require("node:fs");
var import_node_path3 = require("node:path");
var import_node_crypto3 = require("node:crypto");
var hosts = /* @__PURE__ */ new Set(["api.dictionaryapi.dev", "upload.wikimedia.org", "ssl.gstatic.com"]);
var retryAfter = /* @__PURE__ */ new Map();
async function remote(url, options = {}) {
  const target = new URL(url);
  if ((retryAfter.get(target.hostname) ?? 0) > Date.now()) throw Error("\u5F55\u97F3\u6765\u6E90\u9650\u6D41\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5");
  const response = await fetch(target, { ...options, signal: AbortSignal.timeout(7e3), redirect: "error" });
  if (response.status === 429) {
    const seconds = Number(response.headers.get("retry-after"));
    retryAfter.set(target.hostname, Date.now() + (Number.isFinite(seconds) && seconds > 0 ? seconds : 120) * 1e3);
    throw Error("\u5F55\u97F3\u6765\u6E90\u9650\u6D41\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5");
  }
  return response;
}
function audioExtension(bytes) {
  const b = Buffer.from(bytes);
  if (b.subarray(0, 4).toString() === "OggS") return "ogg";
  if (b.subarray(0, 4).toString() === "RIFF" && b.subarray(8, 12).toString() === "WAVE") return "wav";
  if (b.subarray(0, 3).toString() === "ID3" || b[0] === 255 && (b[1] & 224) === 224) return "mp3";
  if (b.subarray(4, 8).toString() === "ftyp") return "m4a";
  throw new LearningError("\u65E0\u6CD5\u8BC6\u522B\u5F55\u97F3\uFF0C\u8BF7\u4E0A\u4F20 MP3\u3001WAV\u3001OGG \u6216 M4A \u6587\u4EF6\u3002");
}
function storeRecording(bytes) {
  if (bytes.length > 8e6) throw new LearningError("\u6BCF\u4E2A\u5F55\u97F3\u6700\u591A 8 MB\u3002", 413);
  const ext = audioExtension(bytes), folder = (0, import_node_path3.join)(dataDir(), "audio");
  (0, import_node_fs3.mkdirSync)(folder, { recursive: true, mode: 448 });
  const file2 = (0, import_node_crypto3.randomUUID)() + "." + ext;
  (0, import_node_fs3.writeFileSync)((0, import_node_path3.join)(folder, file2), bytes, { mode: 384 });
  return "/api/audio/" + file2;
}
async function lookupRecording(term, store = storeRecording) {
  const response = await remote("https://api.dictionaryapi.dev/api/v2/entries/en/" + encodeURIComponent(term));
  if (response.status === 404) return null;
  if (!response.ok) throw Error("\u5F55\u97F3\u8BCD\u5178\u6682\u65F6\u4E0D\u53EF\u7528");
  const data = await response.json();
  if (!Array.isArray(data)) return null;
  for (const entry of data) {
    if (String(entry.word).toLowerCase() !== term.toLowerCase()) continue;
    for (const p of entry.phonetics ?? []) {
      const candidates = [];
      let source = null;
      try {
        source = new URL(p.sourceUrl);
      } catch {
      }
      if (source?.hostname === "commons.wikimedia.org" && source.protocol === "https:") {
        const pageId = source.searchParams.get("curid");
        if (pageId && /^\d+$/.test(pageId)) try {
          const result = await remote("https://commons.wikimedia.org/w/api.php?action=query&pageids=" + pageId + "&prop=imageinfo&iiprop=url%7Cextmetadata&format=json", { headers: { "User-Agent": "Shuaci/0.1 (local vocabulary practice)" } });
          if (result.ok) {
            const json2 = await result.json(), info = json2.query?.pages?.[pageId]?.imageinfo?.[0];
            if (info?.url) {
              const artist = String(info.extmetadata?.Artist?.value ?? "").replace(/<[^>]*>/g, "").replace(/&amp;/g, "&").slice(0, 200);
              candidates.push({ url: info.url, source: "Wikimedia Commons" + (artist ? " \xB7 " + artist : ""), sourceUrl: source.href, license: info.extmetadata?.LicenseShortName?.value || p.license?.name });
            }
          }
        } catch {
        }
      }
      if (p.audio) candidates.push({ url: p.audio.startsWith("//") ? "https:" + p.audio : p.audio, source: "Free Dictionary API / Wiktionary", sourceUrl: source?.protocol === "https:" ? source.href : "https://dictionaryapi.dev/", license: p.license?.name });
      for (const candidate of candidates) {
        let url;
        try {
          url = new URL(candidate.url);
        } catch {
          continue;
        }
        if (url.protocol !== "https:" || !hosts.has(url.hostname) || url.username || url.password || url.port) continue;
        try {
          const audio = await remote(url);
          if (!audio.ok) continue;
          if (Number(audio.headers.get("content-length")) > 2e6) continue;
          const reader = audio.body?.getReader();
          if (!reader) continue;
          const chunks = [];
          let length = 0;
          while (true) {
            const { value, done } = await reader.read();
            if (done) break;
            length += value.length;
            if (length > 2e6) {
              await reader.cancel();
              throw Error("Audio too large");
            }
            chunks.push(value);
          }
          const bytes = Buffer.concat(chunks);
          return { src: store(bytes), source: candidate.source, sourceUrl: candidate.sourceUrl, license: candidate.license };
        } catch {
          continue;
        }
      }
    }
  }
  if ([...retryAfter.values()].some((time) => time > Date.now())) throw Error("\u5F55\u97F3\u6765\u6E90\u6682\u65F6\u9650\u6D41\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u6216\u4E0A\u4F20\u5F55\u97F3");
  return null;
}

// app/api/recordings/route.ts
var runtime2 = "nodejs";
var dynamic2 = "force-dynamic";
async function POST2(request) {
  try {
    authorize(request, true);
    const current = readSnapshot();
    if (request.headers.get("content-type")?.startsWith("application/json")) {
      const input = external_exports.object({ wordIds: external_exports.array(external_exports.string().uuid()).min(1).max(4), epoch: external_exports.string().uuid() }).parse(await readJSON(request));
      if (input.epoch !== current.state.epoch) throw new LearningError("\u8BB0\u5F55\u5DF2\u66F4\u65B0\uFF0C\u8BF7\u5237\u65B0\u540E\u91CD\u8BD5\u3002", 409);
      const results = await Promise.all(input.wordIds.map(async (id2) => {
        const w = current.state.words.find((w2) => w2.id === id2);
        if (!w) return { id: id2, status: "missing" };
        if (w.audio) return { id: id2, status: "ready" };
        try {
          const audio2 = await lookupRecording(w.term);
          if (!audio2) return { id: id2, status: "missing" };
          saveAudio(w.id, w.term, input.epoch, audio2);
          return { id: id2, status: "ready" };
        } catch {
          return { id: id2, status: "unavailable" };
        }
      }));
      return json({ snapshot: readSnapshot(), results });
    }
    const id = new URL(request.url).searchParams.get("wordId"), word = current.state.words.find((w) => w.id === id);
    if (!word) throw new LearningError("\u6CA1\u6709\u627E\u5230\u8BCD\u6761\u3002");
    if (request.headers.get("x-word-version") !== String(word.version) || request.headers.get("x-epoch") !== current.state.epoch) throw new LearningError("\u8BCD\u6761\u5DF2\u66F4\u65B0\uFF0C\u8BF7\u91CD\u65B0\u6253\u5F00\u7F16\u8F91\u3002", 409);
    const bytes = await readBytes(request, 8e6), audio = { src: storeRecording(bytes), source: "\u7528\u6237\u4E0A\u4F20\u7684\u5F55\u97F3" };
    return json({ snapshot: saveAudio(word.id, word.term, current.state.epoch, audio) });
  } catch (e) {
    return failure(e);
  }
}

// app/api/audio/[file]/route.ts
var import_node_fs4 = require("node:fs");
var import_node_path4 = require("node:path");
async function GET2(request, { params }) {
  try {
    authorize(request);
    const { file: file2 } = await params;
    if (!/^[a-f0-9-]{36}\.(mp3|ogg|wav|m4a)$/.test(file2)) return new Response("", { status: 404 });
    const type = { mp3: "audio/mpeg", ogg: "audio/ogg", wav: "audio/wav", m4a: "audio/mp4" };
    try {
      const bytes = (0, import_node_fs4.readFileSync)((0, import_node_path4.join)(dataDir(), "audio", file2));
      return new Response(bytes, { headers: { "Content-Type": type[file2.split(".").at(-1)], "Content-Length": String(bytes.length), "Cache-Control": "private, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff", "Cross-Origin-Resource-Policy": "same-origin" } });
    } catch {
      return new Response("", { status: 404 });
    }
  } catch (e) {
    return failure(e);
  }
}

// app/api/backup/route.ts
var route_exports3 = {};
__export(route_exports3, {
  GET: () => GET3,
  POST: () => POST3,
  dynamic: () => dynamic3,
  runtime: () => runtime3
});
var import_node_fs5 = require("node:fs");
var import_node_path5 = require("node:path");
var runtime3 = "nodejs";
var dynamic3 = "force-dynamic";
async function GET3(request) {
  try {
    authorize(request);
    const snapshot = readSnapshot(), recordings = {};
    let size = 0;
    for (const word of snapshot.state.words) {
      if (!word.audio?.src.startsWith("/api/audio/")) continue;
      const file2 = word.audio.src.split("/").at(-1);
      if (recordings[file2]) continue;
      const path = (0, import_node_path5.join)(dataDir(), "audio", file2);
      if (!(0, import_node_fs5.existsSync)(path)) throw new LearningError(`\u300C${word.term}\u300D\u7684\u5F55\u97F3\u6587\u4EF6\u7F3A\u5931\uFF0C\u8BF7\u91CD\u65B0\u4E0A\u4F20\u540E\u518D\u5BFC\u51FA\u5B8C\u6574\u5907\u4EFD\u3002`);
      const bytes = (0, import_node_fs5.readFileSync)(path);
      size += bytes.length;
      if (size > 5e7) throw new LearningError("\u5F55\u97F3\u8D85\u8FC7 50 MB\uFF0C\u8BF7\u76F4\u63A5\u5907\u4EFD\u56FA\u5B9A\u6570\u636E\u6587\u4EF6\u5939\u3002", 413);
      recordings[file2] = bytes.toString("base64");
    }
    return json({ format: "shuaci", schema: 1, exportedAt: (/* @__PURE__ */ new Date()).toISOString(), state: snapshot.state, recordings });
  } catch (e) {
    return failure(e);
  }
}
async function POST3(request) {
  try {
    authorize(request, true);
    const input = external_exports.object({ id: external_exports.string().uuid(), revision: external_exports.number().int().nonnegative(), epoch: external_exports.string().uuid(), backup: external_exports.object({ format: external_exports.literal("shuaci"), schema: external_exports.literal(1), state: stateSchema, recordings: external_exports.record(external_exports.string()) }) }).parse(await readJSON(request, 75e6));
    const current = readSnapshot();
    if (current.state.operations.includes(input.id)) return json(current);
    if (input.revision !== current.revision || input.epoch !== current.state.epoch) throw new LearningError("\u671F\u95F4\u6709\u65B0\u7684\u8FDB\u5EA6\uFF0C\u8BF7\u91CD\u65B0\u8F7D\u5165\u540E\u518D\u786E\u8BA4\u6062\u590D\u3002", 409);
    const pending = [];
    for (const [file2, encoded] of Object.entries(input.backup.recordings)) {
      if (!/^[a-f0-9-]{36}\.(mp3|ogg|wav|m4a)$/.test(file2) || !/^[A-Za-z0-9+/]*={0,2}$/.test(encoded)) throw new LearningError("\u5907\u4EFD\u5F55\u97F3\u683C\u5F0F\u65E0\u6548\u3002");
      const bytes = Buffer.from(encoded, "base64");
      if (bytes.length > 8e6 || audioExtension(bytes) !== file2.split(".").at(-1)) throw new LearningError("\u5907\u4EFD\u5F55\u97F3\u7C7B\u578B\u6216\u5927\u5C0F\u65E0\u6548\u3002");
      const dest = (0, import_node_path5.join)(dataDir(), "audio", file2);
      if ((0, import_node_fs5.existsSync)(dest) && !(0, import_node_fs5.readFileSync)(dest).equals(bytes)) throw new LearningError("\u5F55\u97F3\u6587\u4EF6 ID \u51B2\u7A81\uFF0C\u5F53\u524D\u6587\u4EF6\u6CA1\u6709\u88AB\u8986\u76D6\u3002");
      pending.push({ file: file2, bytes });
    }
    for (const word of input.backup.state.words) if (word.audio?.src.startsWith("/api/audio/")) {
      const file2 = word.audio.src.split("/").at(-1);
      if (!pending.some((p) => p.file === file2) && !(0, import_node_fs5.existsSync)((0, import_node_path5.join)(dataDir(), "audio", file2))) throw new LearningError("\u5907\u4EFD\u7F3A\u5C11\u8BCD\u6761\u5F55\u97F3\u6587\u4EF6\u3002");
    }
    (0, import_node_fs5.mkdirSync)((0, import_node_path5.join)(dataDir(), "audio"), { recursive: true, mode: 448 });
    for (const p of pending) if (!(0, import_node_fs5.existsSync)((0, import_node_path5.join)(dataDir(), "audio", p.file))) (0, import_node_fs5.writeFileSync)((0, import_node_path5.join)(dataDir(), "audio", p.file), p.bytes, { mode: 384 });
    return json(saveAction({ type: "restore", id: input.id, revision: input.revision, epoch: input.epoch, state: input.backup.state }).next);
  } catch (e) {
    return failure(e);
  }
}

// app/api/cet/route.ts
var route_exports4 = {};
__export(route_exports4, {
  GET: () => GET4,
  POST: () => POST4,
  dynamic: () => dynamic4,
  runtime: () => runtime4
});

// server/cet-store.ts
var import_node_fs7 = require("node:fs");
var import_node_path7 = require("node:path");
var import_node_crypto4 = require("node:crypto");

// lib/cet-model.ts
var cetSkill = external_exports.enum(["reading", "production", "spelling"]);
var cetWordSchema = external_exports.object({ id: external_exports.string(), term: external_exports.string(), meaning: external_exports.string(), pos: external_exports.string().default(""), variants: external_exports.array(external_exports.string()).default([]), pages: external_exports.array(external_exports.number()).default([]), starred: external_exports.boolean().default(false), derivative: external_exports.boolean().default(false), phonetic: external_exports.string().optional(), frequency: external_exports.number().optional(), definitionSource: external_exports.string().optional(), definitionStatus: external_exports.string().optional(), definitionSourceUrl: external_exports.string().optional(), definitionTreatment: external_exports.string().optional() });
var learningNoteSchema = external_exports.object({ term: external_exports.string(), meaningFocus: external_exports.string(), contextEnglish: external_exports.string(), contextChinese: external_exports.string(), collocation: external_exports.string(), mnemonic: external_exports.string(), confusable: external_exports.array(external_exports.object({ term: external_exports.string(), distinction: external_exports.string() })), etymology: external_exports.object({ text: external_exports.string(), sourceUrl: external_exports.string().url() }).optional() });
var personalNoteSchema = external_exports.object({ text: external_exports.string().max(5e3), version: external_exports.number().int().positive(), updatedAt: external_exports.string().datetime() });
var wordFamilySchema = external_exports.object({
  id: external_exports.string().min(1),
  checkedAt: external_exports.string(),
  members: external_exports.array(external_exports.object({ term: external_exports.string().min(1), pos: external_exports.string().min(1), meaning: external_exports.string().min(1), sourceUrl: external_exports.string().url() })).min(2),
  etymology: external_exports.array(external_exports.string().min(1)).min(1),
  formNote: external_exports.string().min(1),
  mnemonic: external_exports.string().min(1),
  note: external_exports.string().optional(),
  sources: external_exports.array(external_exports.object({ label: external_exports.string().min(1), url: external_exports.string().url() })).min(1)
});
var enrichmentEntrySchema = external_exports.object({
  term: external_exports.string(),
  meaning: external_exports.string().default(""),
  ex: external_exports.array(external_exports.object({ en: external_exports.string(), zh: external_exports.string() })).default([]),
  own: external_exports.number().default(0),
  root: external_exports.string().default(""),
  his: external_exports.string().default(""),
  mne: external_exports.string().default(""),
  story: external_exports.string().default(""),
  col: external_exports.string().default(""),
  tip: external_exports.string().default(""),
  syn: external_exports.string().default(""),
  forms: external_exports.string().default(""),
  family: external_exports.string().default(""),
  src: external_exports.string().default("none"),
  url: external_exports.string().default(""),
  ai: external_exports.number().default(0),
  curated: external_exports.number().default(0),
  sentenceUsage: external_exports.string().default(""),
  wordFamily: wordFamilySchema.optional(),
  review: external_exports.object({ date: external_exports.string(), examples: external_exports.enum(["reviewed", "ai-reviewed", "withheld"]), sources: external_exports.record(external_exports.string().url()), withheldFields: external_exports.array(external_exports.string()) }).optional()
});
var settingsSchema = external_exports.object({ examDate: external_exports.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((v) => !isNaN(Date.parse(v)), "\u65E5\u671F\u65E0\u6548"), dailyMinutes: external_exports.number().int().min(10).max(240), newWordCap: external_exports.number().int().min(0).max(100), feedback: external_exports.enum(["easy", "right", "hard"]).default("right") });
var taskSchema = external_exports.object({ id: external_exports.string().uuid(), wordId: external_exports.string(), skill: cetSkill, kind: external_exports.enum(["diagnostic", "review", "new", "check"]) });
var sessionSchema = external_exports.object({ id: external_exports.string().uuid(), kind: external_exports.enum(["diagnostic", "practice"]), assessment: external_exports.literal("full").optional(), tasks: external_exports.array(taskSchema).max(60), startedAt: external_exports.string().datetime(), lessonEventId: external_exports.string().uuid().nullable().optional() });
var cetStageSchema = external_exports.object({ index: external_exports.number().int().nonnegative(), words: external_exports.array(external_exports.object({ wordId: external_exports.string(), skill: cetSkill })).max(60), passed: external_exports.array(external_exports.string()).max(60), createdAt: external_exports.string().datetime() });
var cetEventSchema = external_exports.object({ id: external_exports.string().uuid(), taskId: external_exports.string().uuid(), sessionId: external_exports.string().uuid(), wordId: external_exports.string(), skill: cetSkill, at: external_exports.string().datetime(), grade: external_exports.number().int().min(1).max(3), hintLevel: external_exports.number().int().min(0).max(120), answer: external_exports.string().max(500), independent: external_exports.boolean(), delayed: external_exports.boolean(), seconds: external_exports.number().min(1).max(300), kind: external_exports.enum(["diagnostic", "review", "new", "check"]) });
var cardSchema = external_exports.object({ due: external_exports.string().datetime(), stability: external_exports.number(), difficulty: external_exports.number(), elapsed_days: external_exports.number(), scheduled_days: external_exports.number(), reps: external_exports.number().int(), lapses: external_exports.number().int(), learning_steps: external_exports.number().int(), state: external_exports.number().int(), last_review: external_exports.string().datetime().optional() });
var aiProposalSchema = external_exports.object({ reply: external_exports.string().min(1).max(5e3), focusWordIds: external_exports.array(external_exports.string()).max(40), confusionGroups: external_exports.array(external_exports.object({ wordIds: external_exports.array(external_exports.string()).min(2).max(6), explanation: external_exports.string().max(1e3) })).max(6), suggestedNewWordCap: external_exports.number().int().min(0).max(100).nullable(), suggestedDailyMinutes: external_exports.number().int().min(10).max(240).nullable(), reason: external_exports.string().max(2e3) }).strict();
var aiResultSchema = external_exports.object({ id: external_exports.string().uuid(), proposal: aiProposalSchema, proposalIssue: external_exports.enum(["invalid-format", "unknown-words"]).optional(), planVersion: external_exports.number().int().nonnegative(), usage: external_exports.object({ prompt_tokens: external_exports.number().optional(), completion_tokens: external_exports.number().optional(), total_tokens: external_exports.number().optional() }).optional(), message: external_exports.string().max(3e3), createdAt: external_exports.string().datetime() });
var cetStateSchema = external_exports.object({ schema: external_exports.literal(1), epoch: external_exports.string().uuid(), settings: settingsSchema, events: external_exports.array(cetEventSchema).max(1e5), cards: external_exports.record(cardSchema), sessions: external_exports.array(sessionSchema).max(250), stage: cetStageSchema.nullable().default(null), personalNotes: external_exports.record(personalNoteSchema).default({}), focusWordIds: external_exports.array(external_exports.string()).max(500), confusionGroups: external_exports.array(external_exports.object({ wordIds: external_exports.array(external_exports.string()).max(6), explanation: external_exports.string().max(1e3) })).max(100), planVersion: external_exports.number().int().nonnegative(), appliedProposals: external_exports.array(external_exports.string().uuid()).max(500), operations: external_exports.array(external_exports.string().uuid()).max(5e3) }).superRefine((s, c) => {
  if (new Set(s.events.map((e) => e.id)).size !== s.events.length || new Set(s.events.map((e) => e.taskId)).size !== s.events.length) c.addIssue({ code: "custom", message: "\u91CD\u590D\u7684\u7B54\u9898\u8BB0\u5F55" });
  for (const e of s.events) if (e.independent !== (e.grade === 3 && e.hintLevel === 0) || e.hintLevel > 0 && e.grade !== 1) c.addIssue({ code: "custom", message: "\u56DE\u5FC6\u8BB0\u5F55\u4E0D\u4E00\u81F4" });
  for (const session of s.sessions) if (session.lessonEventId && (session.kind !== "practice" || !s.events.some((e) => e.id === session.lessonEventId && e.sessionId === session.id && !e.independent))) c.addIssue({ code: "custom", message: "\u8BB2\u89E3\u5BF9\u5E94\u7684\u7B54\u9898\u8BB0\u5F55\u4E0D\u5B58\u5728" });
});
var base2 = { id: external_exports.string().uuid(), revision: external_exports.number().int().nonnegative(), epoch: external_exports.string().uuid() };
var cetActionSchema = external_exports.discriminatedUnion("type", [
  external_exports.object({ ...base2, type: external_exports.literal("start"), kind: external_exports.enum(["diagnostic", "practice"]) }),
  external_exports.object({ ...base2, type: external_exports.literal("review"), sessionId: external_exports.string().uuid(), taskId: external_exports.string().uuid(), grade: external_exports.number().int().min(1).max(3), hintLevel: external_exports.number().int().min(0).max(120), answer: external_exports.string().max(500), seconds: external_exports.number().min(1).max(300) }),
  external_exports.object({ ...base2, type: external_exports.literal("lesson"), sessionId: external_exports.string().uuid(), eventId: external_exports.string().uuid() }),
  external_exports.object({ ...base2, type: external_exports.literal("personal-note"), wordId: external_exports.string(), text: external_exports.string().max(5e3), baseVersion: external_exports.number().int().nonnegative() }),
  external_exports.object({ ...base2, type: external_exports.literal("settings"), settings: settingsSchema }),
  external_exports.object({ ...base2, type: external_exports.literal("focus"), wordId: external_exports.string(), enabled: external_exports.boolean() })
]);
var cetKey = (wordId, skill) => wordId + "::" + skill;
var cetSkills = ["reading", "production", "spelling"];
function initialCetState() {
  return { schema: 1, epoch: crypto.randomUUID(), settings: { examDate: "2026-12-12", dailyMinutes: 60, newWordCap: 30, feedback: "right" }, events: [], cards: {}, sessions: [], stage: null, personalNotes: {}, focusWordIds: [], confusionGroups: [], planVersion: 0, appliedProposals: [], operations: [] };
}

// lib/cet-engine.ts
var scheduler2 = fsrs({ request_retention: 0.9 });
var shanghaiDay = (date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Shanghai", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(date));
function histories(s) {
  const map = /* @__PURE__ */ new Map();
  for (const e of s.events) {
    const key = cetKey(e.wordId, e.skill);
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(e);
  }
  return map;
}
function readingFirstQueues(s, uuid = () => crypto.randomUUID()) {
  s = reconcileStagePasses(s);
  const answered = new Set(s.events.map((e) => e.taskId)), map = histories(s);
  let changed = false;
  const sessions = s.sessions.map((session) => ({ ...session, tasks: session.tasks.map((task) => {
    if (answered.has(task.id) || task.skill === "reading" || session.assessment === "full") return task;
    const reading = map.get(cetKey(task.wordId, "reading"))?.at(-1);
    if (session.kind !== "diagnostic" && reading?.independent) return task;
    changed = true;
    return { ...task, id: uuid(), skill: "reading", kind: session.kind === "diagnostic" ? "diagnostic" : reading ? "review" : "new" };
  }).filter((task) => {
    if (session.kind === "practice" && !answered.has(task.id) && !map.has(cetKey(task.wordId, task.skill))) {
      changed = true;
      return false;
    }
    return true;
  }) }));
  return changed ? { ...s, sessions } : s;
}
function capability(events) {
  const last = events.at(-1);
  if (!last) return "unknown";
  if (!last.independent) return "weak";
  const lapse = events.findLastIndex((e) => !e.independent), success = events.slice(lapse + 1);
  return new Set(success.filter((e) => e.independent).map((e) => shanghaiDay(e.at))).size >= 2 && success.some((e) => e.delayed) ? "retained" : "confirm";
}
function diagnosticCoverage(s, words, map = histories(s)) {
  const ready = words.filter((w) => w.meaning), tested = { reading: 0, production: 0, spelling: 0 }, remaining = { reading: 0, production: 0, spelling: 0 }, deferred = { production: 0, spelling: 0 };
  for (const word of ready) {
    const reading = map.get(cetKey(word.id, "reading"))?.at(-1);
    for (const skill of cetSkills) {
      if (map.get(cetKey(word.id, skill))?.length) tested[skill]++;
      else if (skill === "reading" || reading?.independent) remaining[skill]++;
      else if (reading) deferred[skill]++;
    }
  }
  const stage = cetSkills.find((skill) => remaining[skill] > 0);
  return { total: ready.length, tested, remaining, deferred, stage, done: ready.length > 0 && !stage };
}
function reviewCandidates(s, words, now, map = histories(s), random = Math.random) {
  const isSpaced = spacingChecker(s, now);
  return shuffled(words.filter((w) => w.meaning), random).flatMap((w) => cetSkills.flatMap((skill) => {
    const key = cetKey(w.id, skill), latest = map.get(key)?.at(-1), card = s.cards[key];
    if (!latest || skill !== "reading" && !map.get(cetKey(w.id, "reading"))?.at(-1)?.independent) return [];
    const weak = !latest.independent, due = !!card && Date.parse(card.due) <= +now;
    if (!weak && !due) return [];
    return [{ wordId: w.id, skill, weak, due, available: isSpaced(w.id), priority: (weak ? 4 : 0) + (due ? 2 : 0) + (s.focusWordIds.includes(w.id) ? 1 : 0) }];
  })).sort((a, b) => b.priority - a.priority);
}
var stageSize = 30;
function stagePassedKeys(s) {
  const st = s.stage;
  if (!st) return /* @__PURE__ */ new Set();
  const goals = new Set(st.words.map((w) => cetKey(w.wordId, w.skill)));
  const evidence = new Set(s.events.filter((e) => e.kind === "review" && e.independent && e.grade === 3 && !e.hintLevel && Date.parse(e.at) >= Date.parse(st.createdAt)).map((e) => cetKey(e.wordId, e.skill)));
  return new Set(st.passed.flatMap((value) => {
    const key = goals.has(value) ? value : st.words.find((w) => w.wordId === value);
    const resolved = typeof key === "string" ? key : key ? cetKey(key.wordId, key.skill) : "";
    return resolved && evidence.has(resolved) ? [resolved] : [];
  }));
}
function reconcileStagePasses(s) {
  if (!s.stage) return s;
  const passed = [...stagePassedKeys(s)];
  return passed.length === s.stage.passed.length && passed.every((key, i) => key === s.stage.passed[i]) ? s : { ...s, stage: { ...s.stage, passed } };
}
function stageProgress(s) {
  const st = s.stage;
  if (!st) return null;
  const passed = stagePassedKeys(s);
  return { index: st.index, total: st.words.length, passed: passed.size, done: st.words.length > 0 && st.words.every((w) => passed.has(cetKey(w.wordId, w.skill))) };
}
function advanceStage(s, words, now, random = Math.random) {
  const st = s.stage;
  if (st && st.words.length > 0 && !stageProgress(s)?.done) return s;
  const ready = words.filter((w) => w.meaning), seen = /* @__PURE__ */ new Set(), picked = [];
  for (const item of reviewCandidates(s, ready, now, histories(s), random)) {
    if (seen.has(item.wordId)) continue;
    seen.add(item.wordId);
    picked.push({ wordId: item.wordId, skill: item.skill });
    if (picked.length === stageSize) break;
  }
  if (!picked.length) throw new LearningError("\u76EE\u524D\u6CA1\u6709\u5F85\u8FC7\u5173\u7684\u8BCD\u3002\u5148\u5B8C\u6210\u4E00\u90E8\u5206\u6478\u5E95\uFF0C\u627E\u51FA\u8584\u5F31\u9879\u540E\u518D\u6765\u590D\u4E60\u3002");
  return { ...s, stage: { index: (st?.index ?? 0) + 1, words: picked, passed: [], createdAt: now.toISOString() } };
}
function cetReport(s, words, now = /* @__PURE__ */ new Date()) {
  const ready = words.filter((w) => w.meaning), ids = new Set(ready.map((w) => w.id)), map = histories(s), today = shanghaiDay(now), dayEvents = s.events.filter((e) => shanghaiDay(e.at) === today);
  const skills = Object.fromEntries(cetSkills.map((skill) => {
    const counts = { unknown: 0, weak: 0, confirm: 0, retained: 0 };
    for (const w of ready) counts[capability(map.get(cetKey(w.id, skill)) ?? [])]++;
    return [skill, counts];
  }));
  const delayed = s.events.filter((e) => e.delayed), recent = s.events.slice(-60), failure2 = recent.length ? recent.filter((e) => !e.independent).length / recent.length : 0;
  const days = Math.max(0, Math.ceil((Date.parse(s.settings.examDate + "T00:00:00+08:00") - Date.parse(today + "T00:00:00+08:00")) / 864e5));
  const seconds = s.events.length >= 6 ? Math.max(8, s.events.slice(-180).reduce((a, e) => a + e.seconds, 0) / Math.min(180, s.events.length)) : 20;
  const unknown = Object.values(skills).reduce((a, b) => a + b.unknown, 0), weak = Object.values(skills).reduce((a, b) => a + b.weak, 0);
  const todayMinutes = Math.round(dayEvents.reduce((a, e) => a + e.seconds, 0) / 60), remainingMinutes = Math.max(0, days * s.settings.dailyMinutes - todayMinutes);
  const due = Object.entries(s.cards).filter(([key, c]) => {
    const [wordId, skill] = key.split("::");
    return ids.has(wordId) && Date.parse(c.due) <= +now && (skill === "reading" || map.get(cetKey(wordId, "reading"))?.at(-1)?.independent);
  }).length;
  const reviewBudgetLeft = Math.max(0, s.settings.dailyMinutes * 60 - due * seconds);
  const adjustedCap = Math.min(s.settings.newWordCap, Math.max(0, Math.floor(Math.min(s.settings.dailyMinutes * 0.3 * 60, reviewBudgetLeft) / Math.max(45, seconds * 3) * (s.settings.feedback === "hard" ? 0.55 : s.settings.feedback === "easy" ? 1.1 : 1) * (failure2 > 0.4 ? 0.6 : 1))));
  const freshToday = new Set(dayEvents.filter((e) => e.kind === "new").map((e) => e.wordId)).size;
  const diagnostic = diagnosticCoverage(s, ready, map);
  const queued = reviewCandidates(s, ready, now, map, () => 0.5), review = { total: queued.length, weak: queued.filter((x) => x.weak).length, due: queued.filter((x) => !x.weak && x.due).length, available: queued.filter((x) => x.available).length };
  return { total: words.length, ready: ready.length, pending: words.length - ready.length, skills, days, remainingMinutes, todayMinutes, due, weak, unknown, secondsPerTask: Math.round(seconds), estimatedScreenMinutes: Math.ceil(unknown * seconds / 60), newWordCap: adjustedCap, newWordsLeft: Math.max(0, adjustedCap - freshToday), diagnostic, review, diagnosticDone: diagnostic.done, diagnosticAnswered: diagnostic.tested.reading, diagnosticTotal: ready.length, delayed: { count: delayed.length, independent: delayed.filter((e) => e.independent).length }, failureRate: failure2 };
}
function taskIndex(s) {
  const answered = /* @__PURE__ */ new Set(), tested = /* @__PURE__ */ new Set(), reading = /* @__PURE__ */ new Map();
  for (const e of s.events) {
    answered.add(e.taskId);
    tested.add(cetKey(e.wordId, e.skill));
    if (e.skill === "reading") reading.set(e.wordId, e.independent);
  }
  return { answered, tested, reading };
}
function needsAnswer(task, session, index) {
  return !index.answered.has(task.id) && (session.assessment !== "full" || !index.tested.has(cetKey(task.wordId, task.skill)) && (task.skill === "reading" || index.reading.get(task.wordId)));
}
function activeSession(s, kind) {
  const index = taskIndex(s);
  return s.sessions.findLast((x) => (!kind || x.kind === kind) && (!!x.lessonEventId || x.tasks.some((t) => needsAnswer(t, x, index))));
}
function currentTask(s, session) {
  const index = taskIndex(s);
  return session.tasks.find((t) => needsAnswer(t, session, index));
}
function spacingChecker(s, now) {
  const last = /* @__PURE__ */ new Map(), recent = /* @__PURE__ */ new Set();
  for (const e of s.events) last.set(e.wordId, e.at);
  for (let i = s.events.length - 1; i >= 0 && recent.size < 5; i--) recent.add(s.events[i].wordId);
  return (wordId) => !last.has(wordId) || +now - Date.parse(last.get(wordId)) >= 12e4 || !recent.has(wordId);
}
function makeSession(s, words, kind, now = /* @__PURE__ */ new Date(), uuid = () => crypto.randomUUID(), random = Math.random) {
  const ready = words.filter((w) => w.meaning), tasks = [];
  if (kind === "diagnostic") {
    const map = histories(s), coverage = diagnosticCoverage(s, ready, map), skill = coverage.stage;
    if (!skill) throw new LearningError("\u5168\u5E93\u5DF2\u9010\u8BCD\u5B8C\u6210\u6478\u5E95\uFF1B\u8BCD\u4E49\u8584\u5F31\u7684\u8BCD\u5148\u8FDB\u5165\u5B66\u4E60\uFF0C\u518D\u8865\u6D4B\u6682\u7F13\u7684\u80FD\u529B\u3002");
    const isSpaced = spacingChecker(s, now), candidates = shuffled(ready.filter((w) => !map.has(cetKey(w.id, skill)) && (skill === "reading" || map.get(cetKey(w.id, "reading"))?.at(-1)?.independent) && isSpaced(w.id)), random);
    candidates.slice(0, 10).forEach((w) => tasks.push({ id: uuid(), wordId: w.id, skill, kind: "diagnostic" }));
    if (!tasks.length) throw new LearningError("\u5269\u4F59\u9898\u76EE\u521A\u7EC3\u8FC7\uFF0C\u5148\u4F11\u606F\u4E24\u5206\u949F\u6216\u7EC3\u5176\u4ED6\u8BCD\uFF0C\u518D\u7EE7\u7EED\u6478\u5E95\u3002");
  } else {
    const stage = s.stage, active = stage && stage.words.length > 0 && !stageProgress(s)?.done;
    const selected = /* @__PURE__ */ new Set();
    if (active) {
      const isSpaced = spacingChecker(s, now), passed = stagePassedKeys(s), map = histories(s);
      const attempts = /* @__PURE__ */ new Map();
      for (const e of s.events) if (e.kind === "review" && Date.parse(e.at) >= Date.parse(stage.createdAt)) attempts.set(e.wordId, (attempts.get(e.wordId) ?? 0) + 1);
      const pool = shuffled(stage.words.filter((w) => !passed.has(cetKey(w.wordId, w.skill)) && isSpaced(w.wordId)), random);
      const fresh = pool.filter((w) => !attempts.has(w.wordId));
      const retries = pool.filter((w) => attempts.has(w.wordId)).sort((a, b) => attempts.get(a.wordId) - attempts.get(b.wordId));
      while (tasks.length < 10 && (fresh.length || retries.length)) {
        const item = fresh.length && (tasks.length % 3 !== 1 || !retries.length) ? fresh.shift() : retries.shift() ?? fresh.shift();
        if (selected.has(item.wordId)) continue;
        const skill = item.skill === "reading" || map.get(cetKey(item.wordId, "reading"))?.at(-1)?.independent ? item.skill : "reading";
        selected.add(item.wordId);
        tasks.push({ id: uuid(), wordId: item.wordId, skill, kind: "review" });
      }
    } else {
      for (const item of reviewCandidates(s, ready, now, histories(s), random)) {
        if (!item.available || selected.has(item.wordId)) continue;
        selected.add(item.wordId);
        tasks.push({ id: uuid(), wordId: item.wordId, skill: item.skill, kind: "review" });
        if (tasks.length === 10) break;
      }
    }
  }
  return { id: uuid(), kind, ...kind === "diagnostic" ? { assessment: "full" } : {}, tasks, startedAt: now.toISOString() };
}
function applyCetAction(old, action, words, now = /* @__PURE__ */ new Date()) {
  if (old.operations.includes(action.id)) return old;
  if (action.epoch !== old.epoch) throw new LearningError("\u6570\u636E\u5DF2\u6062\u590D\uFF0C\u8BF7\u91CD\u65B0\u8BFB\u53D6\u5F53\u524D\u8FDB\u5EA6\u3002\u8F93\u5165\u5DF2\u4FDD\u7559\u3002", 409);
  if (action.type === "personal-note") {
    if (!words.some((w) => w.id === action.wordId)) throw new LearningError("\u8BCD\u6761\u4E0D\u5B58\u5728");
    const version2 = old.personalNotes[action.wordId]?.version ?? 0;
    if (version2 !== action.baseVersion) throw new LearningError("\u8FD9\u4EFD\u7B14\u8BB0\u5DF2\u5728\u53E6\u4E00\u53F0\u8BBE\u5907\u66F4\u65B0\uFF0C\u4F60\u7684\u8F93\u5165\u5DF2\u4FDD\u7559\uFF0C\u8BF7\u9009\u62E9\u8981\u4FDD\u5B58\u7684\u7248\u672C\u3002", 409);
    return { ...old, personalNotes: { ...old.personalNotes, [action.wordId]: { text: action.text, version: version2 + 1, updatedAt: now.toISOString() } }, operations: [...old.operations.slice(-4999), action.id] };
  }
  let s = { ...reconcileStagePasses(old), events: [...old.events], cards: { ...old.cards } };
  if (action.type === "start") {
    if (activeSession(s, action.kind)) return old;
    if (action.kind === "practice") s = advanceStage(s, words, now);
    const session = makeSession(s, words, action.kind, now);
    if (!session.tasks.length) throw new LearningError("\u672C\u5173\u5269\u4F59\u7684\u8BCD\u521A\u7EC3\u8FC7\uFF0C\u5148\u9694\u5F00 5 \u4E2A\u5176\u4ED6\u8BCD\u6216 2 \u5206\u949F\u518D\u6765\u3002");
    const index = taskIndex(s), unfinished = s.sessions.filter((x) => x.lessonEventId || x.tasks.some((t) => needsAnswer(t, x, index))), complete = s.sessions.filter((x) => !x.lessonEventId && !x.tasks.some((t) => needsAnswer(t, x, index)));
    if (unfinished.length >= 250) throw new LearningError("\u8BF7\u5148\u5B8C\u6210\u5DF2\u6709\u7EC3\u4E60\u3002");
    const completedLimit = 249 - unfinished.length, keep = new Set([...unfinished, ...complete.slice(Math.max(0, complete.length - completedLimit))].map((x) => x.id));
    s.sessions = [...s.sessions.filter((x) => keep.has(x.id)), session];
  } else if (action.type === "settings") {
    s.settings = action.settings;
    s.planVersion++;
  } else if (action.type === "focus") {
    if (!words.some((w) => w.id === action.wordId)) throw new LearningError("\u8BCD\u6761\u4E0D\u5B58\u5728");
    s.focusWordIds = [...s.focusWordIds.filter((id) => id !== action.wordId), ...action.enabled ? [action.wordId] : []];
    s.planVersion++;
  } else if (action.type === "lesson") {
    const session = s.sessions.find((x) => x.id === action.sessionId);
    if (!session || session.lessonEventId !== action.eventId) throw new LearningError("\u8BB2\u89E3\u5DF2\u5728\u53E6\u4E00\u9875\u9762\u5B8C\u6210\uFF0C\u8BF7\u8BFB\u53D6\u6700\u65B0\u8FDB\u5EA6\u3002", 409);
    s.sessions = s.sessions.map((x) => x.id === session.id ? { ...x, lessonEventId: null } : x);
  } else {
    const session = s.sessions.find((x) => x.id === action.sessionId), task = session?.tasks.find((t) => t.id === action.taskId);
    if (!session || !task) throw new LearningError("\u8FD9\u4E00\u8F6E\u5DF2\u6539\u53D8\uFF0C\u8BF7\u91CD\u65B0\u8BFB\u53D6\u8FDB\u5EA6\u3002", 409);
    if (s.events.some((e) => e.taskId === task.id)) throw new LearningError("\u8FD9\u9053\u9898\u5DF2\u5728\u53E6\u4E00\u4E2A\u9875\u9762\u4FDD\u5B58\u3002\u8BF7\u8BFB\u53D6\u5DF2\u4FDD\u5B58\u8BB0\u5F55\uFF0C\u5F53\u524D\u8F93\u5165\u4E0D\u4F1A\u8986\u76D6\u5B83\u3002", 409);
    if (session.lessonEventId) throw new LearningError("\u5148\u770B\u5B8C\u4E0A\u4E00\u9898\u7684\u8BB2\u89E3\uFF0C\u518D\u7EE7\u7EED\u7EC3\u4E60\u3002\u65E7\u9875\u9762\u8BF7\u5148\u5237\u65B0\uFF0C\u8F93\u5165\u4F1A\u4FDD\u7559\u3002", 409);
    if (currentTask(s, session)?.id !== task.id) throw new LearningError("\u8BF7\u6309\u5F53\u524D\u9898\u76EE\u63D0\u4EA4\uFF0C\u8FDB\u5EA6\u5DF2\u66F4\u65B0\u3002", 409);
    const word = words.find((w) => w.id === task.wordId);
    if (!word?.meaning) throw new LearningError("\u8BE5\u8BCD\u7684\u91CA\u4E49\u5C1A\u5F85\u5B8C\u5584\u3002");
    if (task.skill !== "reading" && !s.events.findLast((e) => e.wordId === word.id && e.skill === "reading")?.independent) throw new LearningError("\u5148\u5B8C\u6210\u8FD9\u4E2A\u8BCD\u7684\u82F1\u8BD1\u4E2D\uFF0C\u5B8C\u6574\u60F3\u8D77\u540E\u518D\u6D4B\u4E2D\u8BD1\u82F1\u548C\u62FC\u5199\u3002\u8BF7\u8BFB\u53D6\u6700\u65B0\u8FDB\u5EA6\u3002", 409);
    const grade = action.hintLevel ? 1 : task.skill === "spelling" ? spellingCorrect(word, action.answer) ? 3 : 1 : action.grade, key = cetKey(word.id, task.skill), previous = s.cards[key];
    const card = previous ? { ...previous, due: new Date(previous.due), last_review: previous.last_review ? new Date(previous.last_review) : void 0 } : createEmptyCard(now);
    s.cards[key] = JSON.parse(JSON.stringify(scheduler2.next(card, now, grade).card));
    const last = s.events.findLast((e) => e.wordId === word.id && e.skill === task.skill);
    s.events.push({ id: action.id, sessionId: session.id, taskId: task.id, wordId: word.id, skill: task.skill, at: now.toISOString(), grade, hintLevel: action.hintLevel, answer: action.answer, seconds: Math.max(1, Math.min(300, action.seconds)), independent: grade === 3, delayed: !!last && +now - Date.parse(last.at) >= 864e5, kind: task.kind });
    if (session.kind === "practice" && grade !== 3) s.sessions = s.sessions.map((x) => x.id === session.id ? { ...x, lessonEventId: action.id } : x);
    if (s.stage && task.kind === "review" && grade === 3 && s.stage.words.some((w) => w.wordId === word.id && w.skill === task.skill) && !s.stage.passed.includes(key)) {
      s.stage = { ...s.stage, passed: [...s.stage.passed, key] };
    }
  }
  s.operations = [...s.operations.slice(-4999), action.id];
  return s;
}

// server/cet-word-families.ts
var import_node_fs6 = require("node:fs");
var import_node_path6 = require("node:path");
var families;
function cetWordFamily(term) {
  if (!families) {
    const rows = external_exports.array(wordFamilySchema).parse(JSON.parse((0, import_node_fs6.readFileSync)((0, import_node_path6.join)(process.cwd(), "sources/cet/word-families.json"), "utf8")));
    const index = /* @__PURE__ */ new Map();
    for (const row of rows) for (const member of row.members) {
      const key = normalize(member.term);
      if (index.has(key)) throw Error("Duplicate word-family membership: " + key);
      index.set(key, row);
    }
    families = index;
  }
  return families.get(normalize(term));
}

// server/cet-store.ts
var catalogCache;
function cetCatalog() {
  if (catalogCache) return catalogCache;
  const folder = (0, import_node_path7.join)(process.cwd(), "sources/cet"), file2 = (0, import_node_path7.join)(folder, "catalog.json");
  if (!(0, import_node_fs7.existsSync)(file2)) throw new LearningError("\u516D\u7EA7\u8BCD\u5E93\u6B63\u5728\u51C6\u5907\uFF0C\u8BF7\u7A0D\u540E\u91CD\u65B0\u6253\u5F00\u3002", 503);
  const raw = JSON.parse((0, import_node_fs7.readFileSync)(file2, "utf8")), items = Array.isArray(raw) ? raw : raw.entries;
  const words = external_exports.array(cetWordSchema).max(2e4).parse(items.map((r) => ({ ...r, id: (0, import_node_crypto4.createHash)("sha256").update("cet2016:" + normalize(String(r.term))).digest("hex").slice(0, 24) })));
  if (new Set(words.map((w) => w.id)).size !== words.length) throw Error("Catalog contains duplicate forms");
  const notesFile = (0, import_node_path7.join)(folder, "learning-notes.json"), notes = {};
  if ((0, import_node_fs7.existsSync)(notesFile)) {
    const rows = JSON.parse((0, import_node_fs7.readFileSync)(notesFile, "utf8"));
    for (const note of Array.isArray(rows) ? rows : rows.entries ?? []) notes[normalize(note.term)] = learningNoteSchema.parse(note);
  }
  const metaFile = ["catalog-metadata.json", "metadata.json", "catalog-meta.json"].map((f) => (0, import_node_path7.join)(folder, f)).find(import_node_fs7.existsSync);
  const metadata = metaFile ? JSON.parse((0, import_node_fs7.readFileSync)(metaFile, "utf8")) : { officialHeadwordCount: 5418, sourceUrl: "https://cet.neea.edu.cn/res/Home/1704/55b02330ac17274664f06d9d3db8249d.pdf", note: "\u6765\u6E90\u7EDF\u8BA1\u4E0E\u63D0\u53D6\u5BA1\u8BA1\u89C1\u9879\u76EE sources/cet\u3002" };
  return catalogCache = { words, metadata, notes };
}
var enrichmentCache;
function cetNote(term) {
  if (!enrichmentCache) {
    const file2 = (0, import_node_path7.join)(process.cwd(), "sources/cet", "enrichment.json");
    enrichmentCache = (0, import_node_fs7.existsSync)(file2) ? JSON.parse((0, import_node_fs7.readFileSync)(file2, "utf8")) : {};
  }
  const cache2 = enrichmentCache;
  const entry = cache2[normalize(term)];
  return entry ? { ...enrichmentEntrySchema.parse(entry), wordFamily: cetWordFamily(term) } : null;
}
function cetDB() {
  const db = database();
  db.exec("CREATE TABLE IF NOT EXISTS cet_state(id INTEGER PRIMARY KEY CHECK(id=1),revision INTEGER NOT NULL,payload TEXT NOT NULL); CREATE TABLE IF NOT EXISTS cet_ai_requests(id TEXT PRIMARY KEY,status TEXT NOT NULL,payload TEXT NOT NULL,created_at TEXT NOT NULL);");
  if (!db.prepare("SELECT id FROM cet_state WHERE id=1").get()) db.prepare("INSERT INTO cet_state VALUES(1,1,?)").run(JSON.stringify(initialCetState()));
  return db;
}
function readCetRow() {
  const row = cetDB().prepare("SELECT revision,payload FROM cet_state WHERE id=1").get();
  return { revision: row.revision, state: cetStateSchema.parse(JSON.parse(row.payload)) };
}
function readCetRevision() {
  return cetDB().prepare("SELECT revision FROM cet_state WHERE id=1").get().revision;
}
function readCet() {
  const before = readCetRow();
  return readingFirstQueues(before.state) === before.state ? before : mutateCet((snapshot) => readingFirstQueues(snapshot.state));
}
function mutateCet(reduce) {
  const db = cetDB();
  db.exec("BEGIN IMMEDIATE");
  try {
    const before = readCetRow(), next = readingFirstQueues(reduce({ ...before, state: readingFirstQueues(before.state) }));
    if (next === before.state) {
      db.exec("COMMIT");
      return before;
    }
    const checked = cetStateSchema.parse(next), payload = JSON.stringify(checked);
    if (Buffer.byteLength(payload) > 4e7) throw new LearningError("\u516D\u7EA7\u8BB0\u5F55\u63A5\u8FD1\u5BB9\u91CF\u4E0A\u9650\uFF0C\u8BF7\u5148\u5907\u4EFD\u3002", 413);
    const folder = (0, import_node_path7.join)(dataDir(), "backups");
    (0, import_node_fs7.mkdirSync)(folder, { recursive: true, mode: 448 });
    const file2 = (0, import_node_path7.join)(folder, "cet-" + (/* @__PURE__ */ new Date()).toISOString().slice(0, 13).replace(/:/g, "-") + ".json");
    if (!(0, import_node_fs7.existsSync)(file2)) {
      (0, import_node_fs7.writeFileSync)(file2 + ".partial", JSON.stringify(before), { mode: 384 });
      (0, import_node_fs7.renameSync)(file2 + ".partial", file2);
    }
    db.prepare("UPDATE cet_state SET revision=revision+1,payload=? WHERE id=1").run(payload);
    db.exec("COMMIT");
    return { revision: before.revision + 1, state: checked };
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
}
function saveCet(action) {
  return mutateCet((before) => {
    if (before.state.operations.includes(action.id)) return before.state;
    if (action.revision > before.revision || ["settings", "focus"].includes(action.type) && action.revision !== before.revision) throw new LearningError("\u8BA1\u5212\u5DF2\u66F4\u65B0\uFF0C\u8BF7\u91CD\u65B0\u8BFB\u53D6\u540E\u518D\u4FDD\u5B58\u3002", 409);
    return applyCetAction(before.state, action, cetCatalog().words);
  });
}
function restoreCet(state, revision, epoch, id, history = []) {
  return mutateCet((before) => {
    if (before.state.operations.includes(id)) return before.state;
    if (before.revision !== revision || before.state.epoch !== epoch) throw new LearningError("\u5907\u4EFD\u786E\u8BA4\u540E\u6709\u65B0\u7684\u8FDB\u5EA6\uFF0C\u8BF7\u91CD\u65B0\u8F7D\u5165\u518D\u6062\u590D\u3002", 409);
    const ids = new Set(cetCatalog().words.map((w) => w.id));
    if (state.events.some((e) => !ids.has(e.wordId)) || state.sessions.some((s) => s.tasks.some((t) => !ids.has(t.wordId))) || Object.keys(state.personalNotes).some((id2) => !ids.has(id2))) throw new LearningError("\u5907\u4EFD\u542B\u6709\u5F53\u524D\u8BCD\u5E93\u6CA1\u6709\u7684\u8BCD\u6761\uFF0C\u8BF7\u4F7F\u7528\u4E0E\u5907\u4EFD\u5339\u914D\u7684\u8BCD\u5E93\u7248\u672C\u3002");
    const file2 = (0, import_node_path7.join)(dataDir(), "backups", "cet-before-restore-" + (0, import_node_crypto4.randomUUID)() + ".json");
    (0, import_node_fs7.mkdirSync)((0, import_node_path7.join)(dataDir(), "backups"), { recursive: true, mode: 448 });
    (0, import_node_fs7.writeFileSync)(file2, JSON.stringify(before), { mode: 384 });
    for (const item of history) {
      const checked = aiResultSchema.parse(item);
      aiDB().prepare("INSERT OR IGNORE INTO cet_ai_requests VALUES(?,?,?,?)").run(checked.id, "complete", JSON.stringify(checked), checked.createdAt);
    }
    return { ...state, epoch: (0, import_node_crypto4.randomUUID)(), operations: [...state.operations.slice(-4999), id] };
  });
}
function aiDB() {
  return cetDB();
}
function exportCoachHistory() {
  return aiDB().prepare("SELECT payload FROM cet_ai_requests WHERE status='complete' ORDER BY created_at").all().map((x) => aiResultSchema.parse(JSON.parse(x.payload)));
}

// app/api/cet/route.ts
var runtime4 = "nodejs";
var dynamic4 = "force-dynamic";
async function GET4(request) {
  try {
    authorize(request);
    const revision = readCetRevision();
    if (new URL(request.url).searchParams.get("revision") === String(revision)) return json({ revision, unchanged: true });
    return json(readCet());
  } catch (e) {
    return failure(e);
  }
}
async function POST4(request) {
  try {
    authorize(request, true);
    const input = cetActionSchema.safeParse(await readJSON(request));
    if (!input.success) return json({ error: input.error.issues[0].message }, 400);
    return json(saveCet(input.data));
  } catch (e) {
    return failure(e);
  }
}

// app/api/cet/catalog/route.ts
var route_exports5 = {};
__export(route_exports5, {
  GET: () => GET5,
  dynamic: () => dynamic5,
  runtime: () => runtime5
});
var runtime5 = "nodejs";
var dynamic5 = "force-dynamic";
async function GET5(request) {
  try {
    authorize(request);
    return json(cetCatalog());
  } catch (e) {
    return failure(e);
  }
}

// app/api/cet/note/route.ts
var route_exports6 = {};
__export(route_exports6, {
  GET: () => GET6,
  dynamic: () => dynamic6,
  runtime: () => runtime6
});
var runtime6 = "nodejs";
var dynamic6 = "force-dynamic";
async function GET6(request) {
  try {
    authorize(request);
    const term = new URL(request.url).searchParams.get("term") || "";
    return json({ enrichment: term ? cetNote(term) : null });
  } catch (e) {
    return failure(e);
  }
}

// app/api/cet/ai/route.ts
var route_exports7 = {};
__export(route_exports7, {
  GET: () => GET7,
  POST: () => POST5,
  dynamic: () => dynamic7,
  runtime: () => runtime7
});

// server/tokenhub.ts
var import_node_fs8 = require("node:fs");
var import_node_path8 = require("node:path");

// lib/cet-coach-response.ts
var coachProposalIssue = external_exports.enum(["invalid-format", "unknown-words"]);
function hasCoachAdjustments(proposal) {
  return proposal.focusWordIds.length > 0 || proposal.confusionGroups.length > 0 || proposal.suggestedNewWordCap !== null || proposal.suggestedDailyMinutes !== null;
}
function coachResponseFormat(allowedIds) {
  const wordId = { type: "string", ...allowedIds.length ? { enum: allowedIds } : {} };
  return { type: "json_schema", json_schema: { name: "cet_coach_proposal", strict: true, schema: {
    type: "object",
    additionalProperties: false,
    properties: {
      reply: { type: "string", minLength: 1, maxLength: 5e3 },
      focusWordIds: { type: "array", items: wordId, maxItems: 40 },
      confusionGroups: { type: "array", maxItems: 6, items: { type: "object", additionalProperties: false, properties: { wordIds: { type: "array", items: wordId, minItems: 2, maxItems: 6 }, explanation: { type: "string", maxLength: 1e3 } }, required: ["wordIds", "explanation"] } },
      suggestedNewWordCap: { type: ["integer", "null"], minimum: 0, maximum: 100 },
      suggestedDailyMinutes: { type: ["integer", "null"], minimum: 10, maximum: 240 },
      reason: { type: "string", maxLength: 2e3 }
    },
    required: ["reply", "focusWordIds", "confusionGroups", "suggestedNewWordCap", "suggestedDailyMinutes", "reason"]
  } } };
}
function parseCoachResponse(raw, allowed) {
  const reply = external_exports.object({ reply: external_exports.string().trim().min(1).max(5e3) }).parse(raw).reply;
  const object = raw;
  const parsed = aiProposalSchema.safeParse({ ...object, reply, focusWordIds: object.focusWordIds ?? [], confusionGroups: object.confusionGroups ?? [], suggestedNewWordCap: object.suggestedNewWordCap ?? null, suggestedDailyMinutes: object.suggestedDailyMinutes ?? null, reason: object.reason ?? "" });
  const empty = { reply, focusWordIds: [], confusionGroups: [], suggestedNewWordCap: null, suggestedDailyMinutes: null, reason: "" };
  if (!parsed.success) return { proposal: empty, proposalIssue: "invalid-format", issues: parsed.error.issues.map((issue) => ({ path: issue.path.join("."), code: issue.code })) };
  const proposal = parsed.data;
  if (proposal.focusWordIds.some((id) => !allowed.has(id)) || proposal.confusionGroups.some((group) => group.wordIds.some((id) => !allowed.has(id)))) return { proposal: empty, proposalIssue: "unknown-words" };
  if (proposal.confusionGroups.some((group) => new Set(group.wordIds).size < 2)) return { proposal: empty, proposalIssue: "invalid-format", issues: [{ path: "confusionGroups", code: "distinct_words_required" }] };
  return { proposal };
}

// server/tokenhub.ts
var endpoint = "https://tokenhub.tencentmaas.com/v1/chat/completions";
function keyPath() {
  return (0, import_node_path8.join)(dataDir(), "tokenhub-private.json");
}
function configured() {
  return (0, import_node_fs8.existsSync)(keyPath());
}
function saveTokenhubKey(key) {
  if (!/^sk-[A-Za-z0-9_-]{20,200}$/.test(key)) throw new LearningError("\u8BF7\u586B\u5199\u6709\u6548\u7684 TokenHub API Key\u3002");
  const file2 = keyPath();
  (0, import_node_fs8.writeFileSync)(file2 + ".partial", JSON.stringify({ apiKey: key }), { mode: 384 });
  (0, import_node_fs8.chmodSync)(file2 + ".partial", 384);
  (0, import_node_fs8.renameSync)(file2 + ".partial", file2);
}
function getKey() {
  if (!configured()) throw new LearningError("\u8BF7\u5148\u5728\u8BBE\u7F6E\u4E2D\u586B\u5199 TokenHub API Key\u3002");
  return external_exports.object({ apiKey: external_exports.string() }).parse(JSON.parse((0, import_node_fs8.readFileSync)(keyPath(), "utf8"))).apiKey;
}
async function callTokenhub(messages, maxTokens = 1800, responseFormat = { type: "json_object" }) {
  const key = getKey();
  let response;
  try {
    response = await fetch(endpoint, { method: "POST", redirect: "error", headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" }, body: JSON.stringify({ model: "hy4-flash", messages, stream: false, thinking: { type: "disabled" }, max_tokens: maxTokens, response_format: responseFormat }), signal: AbortSignal.timeout(45e3) });
  } catch {
    throw new LearningError("\u6A21\u578B\u8FDE\u63A5\u8D85\u65F6\u6216\u4E0D\u53EF\u8FBE\u3002\u672C\u6B21\u6CA1\u6709\u81EA\u52A8\u91CD\u8BD5\uFF1B\u53EF\u7A0D\u540E\u624B\u52A8\u518D\u8BD5\u3002", 504);
  }
  if (!response.ok) {
    const reasons = { 401: "\u5BC6\u94A5\u65E0\u6548\u6216\u6240\u5C5E\u533A\u57DF\u4E0D\u5339\u914D\uFF0C\u8BF7\u68C0\u67E5\u8BBE\u7F6E\u3002", 402: "TokenHub \u4F59\u989D\u6216\u4ED8\u8D39\u72B6\u6001\u4E0D\u53EF\u7528\uFF0C\u8BF7\u5728\u817E\u8BAF\u4E91\u63A7\u5236\u53F0\u68C0\u67E5\u3002", 403: "\u8BE5\u5BC6\u94A5\u6CA1\u6709\u6A21\u578B\u8C03\u7528\u6743\u9650\u3002", 429: "TokenHub \u8BF7\u6C42\u8FC7\u591A\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5\u3002" };
    throw new LearningError(reasons[response.status] ?? "TokenHub \u6682\u65F6\u65E0\u6CD5\u54CD\u5E94\uFF0C\u8BF7\u7A0D\u540E\u624B\u52A8\u91CD\u8BD5\u3002", 502);
  }
  let raw;
  try {
    raw = await response.json();
  } catch {
    throw new LearningError("\u6A21\u578B\u8FD4\u56DE\u683C\u5F0F\u65E0\u6548\uFF0C\u672C\u6B21\u6CA1\u6709\u8C03\u6574\u8BA1\u5212\u3002", 502);
  }
  const parsed = external_exports.object({ choices: external_exports.array(external_exports.object({ finish_reason: external_exports.string(), message: external_exports.object({ content: external_exports.string() }) })).min(1), usage: external_exports.object({ prompt_tokens: external_exports.number().optional(), completion_tokens: external_exports.number().optional(), total_tokens: external_exports.number().optional() }).optional() }).safeParse(raw);
  if (!parsed.success || parsed.data.choices[0].finish_reason !== "stop") throw new LearningError("\u6A21\u578B\u56DE\u7B54\u672A\u5B8C\u6574\u7ED3\u675F\uFF0C\u672C\u6B21\u6CA1\u6709\u8C03\u6574\u8BA1\u5212\u3002", 502);
  const content = parsed.data.choices[0].message.content.trim(), fenced = content.match(/^```(?:json)?\s*\n([\s\S]*?)\n```$/i);
  try {
    return { content: JSON.parse(fenced ? fenced[1] : content), usage: parsed.data.usage };
  } catch {
    throw new LearningError("\u6A21\u578B\u672A\u8FD4\u56DE\u6709\u6548\u7ED3\u6784\uFF0C\u672C\u6B21\u6CA1\u6709\u8C03\u6574\u8BA1\u5212\u3002", 502);
  }
}
var requestInput = external_exports.object({ id: external_exports.string().uuid(), message: external_exports.string().trim().min(1).max(3e3), wordId: external_exports.string().optional() });
async function askCoach(input) {
  const { id, message, wordId } = requestInput.parse(input), db = aiDB();
  const existing = db.prepare("SELECT status,payload FROM cet_ai_requests WHERE id=?").get(id);
  if (existing) {
    if (existing.status === "complete") return JSON.parse(existing.payload);
    throw new LearningError(existing.status === "pending" ? "\u8BE5\u8BF7\u6C42\u4ECD\u5728\u5904\u7406\uFF0C\u8BF7\u7A0D\u540E\u67E5\u770B\u7ED3\u679C\u3002" : "\u6B64\u8BF7\u6C42\u672A\u5B8C\u6210\uFF0C\u8BF7\u4FEE\u6539\u540E\u91CD\u65B0\u53D1\u9001\uFF1B\u4E0D\u4F1A\u81EA\u52A8\u91CD\u590D\u8C03\u7528\u3002", 409);
  }
  const count = db.prepare("SELECT COUNT(*) AS n FROM cet_ai_requests WHERE created_at>=?").get(new Date(Date.now() - 6e4).toISOString());
  if (count.n >= 5) throw new LearningError("\u4E00\u5206\u949F\u6700\u591A\u53D1\u9001 5 \u6B21\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5\u3002", 429);
  const createdAt = (/* @__PURE__ */ new Date()).toISOString();
  db.prepare("INSERT INTO cet_ai_requests VALUES(?,?,?,?)").run(id, "pending", "{}", createdAt);
  try {
    const snapshot = readCet(), { words, notes } = cetCatalog(), report = cetReport(snapshot.state, words), mentioned = new Set((message.match(/[a-zA-Z][a-zA-Z'-]+/g) ?? []).map(normalize));
    const relevant = words.filter((w) => w.id === wordId || mentioned.has(normalize(w.term))).slice(0, 20);
    for (const id2 of coachHistory().slice(0, 3).flatMap((x) => x.proposal.focusWordIds)) {
      const w = words.find((w2) => w2.id === id2);
      if (w && relevant.length < 25 && !relevant.some((x) => x.id === id2)) relevant.push(w);
    }
    const weakIds = [...new Set(snapshot.state.events.filter((e) => !e.independent).slice(-50).map((e) => e.wordId))];
    for (const w of words.filter((w2) => weakIds.includes(w2.id))) {
      if (relevant.length >= 25) break;
      if (!relevant.some((x) => x.id === w.id)) relevant.push(w);
    }
    const allowed = new Set(relevant.map((w) => w.id));
    const system = `\u4F60\u662F\u7528\u6237\u7684\u516D\u7EA7\u8BCD\u6C47\u5B66\u4E60\u6559\u7EC3\u3002\u7528\u81EA\u7136\u7B80\u6D01\u7684\u4E2D\u6587\u56DE\u7B54\uFF0C\u82F1\u6587\u4F8B\u53E5\u8D34\u8FD1\u5927\u5B66\u6821\u56ED\u751F\u6D3B\u3002\u7528\u6237\u95EE\u8BCD\u4E49\u6216\u8FA8\u6790\u65F6\uFF0C\u76F4\u63A5\u89E3\u91CA\u533A\u522B\u548C\u7528\u6CD5\uFF0C\u7ED9\u7B80\u77ED\u4F8B\u53E5\uFF0C\u4E0D\u9644\u5E26\u6574\u4F53\u8FDB\u5EA6\u6216\u8003\u8BD5\u627F\u8BFA\u3002\u8BCD\u6E90\u53EA\u80FD\u5F15\u7528 suppliedNote \u6216 suppliedWordFamily \u4E2D\u6709\u6765\u6E90\u7684\u5185\u5BB9\uFF1B\u6CA1\u6709\u4F9D\u636E\u5C31\u7565\u8FC7\u8BCD\u6E90\uFF0C\u4E0D\u7F16\u9020\u51FA\u5904\u3002\u9700\u8981\u52A9\u8BB0\u65F6\u660E\u786E\u6807\u4F5C\u201C\u8054\u60F3\u201D\u3002\u56DE\u7B54\u53EA\u9488\u5BF9\u7528\u6237\u7684\u95EE\u9898\uFF0C\u4E0D\u590D\u8FF0\u514D\u8D23\u58F0\u660E\u3001\u5185\u90E8\u5B57\u6BB5\u3001\u8BCD\u6761 ID\u3001\u4E0A\u4E0B\u6587\u9650\u5236\u6216\u9875\u9762\u5DF2\u6709\u64CD\u4F5C\u63D0\u793A\u3002\u9875\u9762\u5DF2\u6807\u6CE8 AI \u8F85\u52A9\u5185\u5BB9\u3002\u4E0D\u8981\u8F93\u51FA Markdown \u8868\u683C\u3002\u53EA\u80FD\u63D0\u51FA\u8BA1\u5212\u5EFA\u8BAE\uFF0C\u4E0D\u80FD\u5BA3\u79F0\u5DF2\u7ECF\u6539\u4E86\u8BB0\u5F55\u6216\u5DF2\u7ECF\u638C\u63E1\u3002\u8BA1\u5212\u5E94\u533A\u5206\u672A\u6D4B\u3001\u77ED\u65F6\u7B54\u5BF9\u4E0E\u5EF6\u8FDF\u56DE\u5FC6\uFF0C\u4E0D\u4FDD\u8BC1\u8003\u524D\u638C\u63E1\u6240\u6709\u8BCD\uFF0C\u4E0D\u81EA\u52A8\u589E\u52A0\u5B66\u4E60\u8D1F\u62C5\u3002\u7528\u6237\u4EC5\u8BA8\u8BBA\u5177\u4F53\u8BCD\u65F6\u4E0D\u6539\u65F6\u95F4\u6216\u65B0\u8BCD\u4E0A\u9650\u3002\u8C03\u6574\u5B57\u6BB5\u53EA\u80FD\u5F15\u7528 suppliedWords \u4E2D\u63D0\u4F9B\u7684 ID\uFF0C\u5176\u4ED6\u8BCD\u53EF\u5728 reply \u4E2D\u8BB2\u89E3\u3002\u8F93\u51FA JSON \u4E14\u4EC5\u4EE5\u4E0B\u952E\uFF1Areply \u5B57\u7B26\u4E32\uFF1BfocusWordIds \u6570\u7EC4\uFF1BconfusionGroups \u6570\u7EC4\uFF0C\u6BCF\u7EC4 {wordIds:[\u81F3\u5C112\u4E2A\u4E0D\u540C\u7684\u5DF2\u63D0\u4F9BID],explanation:\u5B57\u7B26\u4E32}\uFF1BsuggestedNewWordCap 0\u2013100\u6574\u6570\u6216null\uFF1BsuggestedDailyMinutes 10\u2013240\u6574\u6570\u6216null\uFF1Breason \u5B57\u7B26\u4E32\u3002\u6240\u6709\u8C03\u6574\u7531\u754C\u9762\u53E6\u884C\u4F9B\u7528\u6237\u9884\u89C8\u5E76\u9009\u62E9\u662F\u5426\u5E94\u7528\u3002`;
    const recentConversation = coachHistory().slice(0, 4).reverse().map((x) => ({ user: x.message, assistant: x.proposal.reply.slice(0, 1800) }));
    const context = { recentConversation, settings: snapshot.state.settings, report, suppliedWords: relevant.map((w) => ({ ...w, suppliedNote: notes[normalize(w.term)] ?? null, suppliedWordFamily: cetWordFamily(w.term) ?? null })), message };
    const result = await callTokenhub([{ role: "system", content: system + " \u4EC5\u8BB2\u89E3\u65F6\uFF0CfocusWordIds \u548C confusionGroups \u4F7F\u7528\u7A7A\u6570\u7EC4\uFF0C\u4E24\u9879 suggested \u4F7F\u7528 null\uFF0Creason \u4F7F\u7528\u7A7A\u5B57\u7B26\u4E32\u3002\u6613\u6DF7\u7EC4\u5FC5\u987B\u6709\u81F3\u5C11\u4E24\u4E2A\u4E0D\u540C\u7684\u5DF2\u63D0\u4F9B ID\uFF1B\u5176\u4ED6\u76F8\u5173\u8BCD\u53EF\u5728 reply \u91CC\u8BB2\u89E3\uFF0C\u4E0D\u653E\u5165\u8C03\u6574\u5B57\u6BB5\u3002" }, { role: "user", content: JSON.stringify(context) }], 2400, coachResponseFormat([...allowed]));
    const { proposal, proposalIssue, issues } = parseCoachResponse(result.content, allowed);
    if (proposalIssue) console.warn(JSON.stringify({ event: "coach_plan_rejected", requestId: id, code: proposalIssue, issues }));
    const saved = { id, proposal, ...proposalIssue ? { proposalIssue } : {}, planVersion: snapshot.state.planVersion, ...result.usage ? { usage: result.usage } : {}, message, createdAt };
    db.prepare("UPDATE cet_ai_requests SET status=?,payload=? WHERE id=?").run("complete", JSON.stringify(saved), id);
    return saved;
  } catch (error) {
    db.prepare("UPDATE cet_ai_requests SET status=? WHERE id=?").run("failed", id);
    if (error instanceof LearningError) throw error;
    if (error instanceof external_exports.ZodError) console.warn(JSON.stringify({ event: "coach_reply_rejected", requestId: id, issues: error.issues.map((issue) => ({ path: issue.path.join("."), code: issue.code })) }));
    throw new LearningError("\u6559\u7EC3\u6CA1\u6709\u8FD4\u56DE\u53EF\u8BFB\u53D6\u7684\u8BB2\u89E3\uFF0C\u672C\u6B21\u672A\u6539\u52A8\u8BA1\u5212\u3002\u8BF7\u91CD\u65B0\u53D1\u9001\u3002", 502);
  }
}
function applyProposal(id, epoch) {
  const row = aiDB().prepare("SELECT status,payload FROM cet_ai_requests WHERE id=?").get(id);
  if (!row || row.status !== "complete") throw new LearningError("\u5EFA\u8BAE\u4E0D\u5B58\u5728\u6216\u672A\u5B8C\u6210");
  const result = JSON.parse(row.payload);
  if (result.proposalIssue || !hasCoachAdjustments(result.proposal)) throw new LearningError("\u8FD9\u6761\u56DE\u590D\u53EA\u6709\u8BB2\u89E3\uFF0C\u6CA1\u6709\u53EF\u5E94\u7528\u7684\u8BA1\u5212\u8C03\u6574\u3002", 409);
  return mutateCet((before) => {
    const s = before.state;
    if (s.appliedProposals.includes(id)) return s;
    if (s.epoch !== epoch || s.planVersion !== result.planVersion) throw new LearningError("\u8BA1\u5212\u5DF2\u6539\u53D8\uFF0C\u8BF7\u8BA9\u6559\u7EC3\u6839\u636E\u5F53\u524D\u8BA1\u5212\u91CD\u65B0\u5EFA\u8BAE\u3002\u5B66\u4E60\u8BB0\u5F55\u672A\u6539\u52A8\u3002", 409);
    const next = structuredClone(s), p = result.proposal;
    next.settings = { ...s.settings, newWordCap: p.suggestedNewWordCap ?? s.settings.newWordCap, dailyMinutes: p.suggestedDailyMinutes ?? s.settings.dailyMinutes };
    next.focusWordIds = [.../* @__PURE__ */ new Set([...s.focusWordIds, ...p.focusWordIds])].slice(-500);
    next.confusionGroups = [...s.confusionGroups, ...p.confusionGroups].slice(-100);
    next.appliedProposals = [...s.appliedProposals.slice(-499), id];
    next.planVersion++;
    return next;
  });
}
function coachHistory() {
  return aiDB().prepare("SELECT payload FROM cet_ai_requests WHERE status='complete' ORDER BY created_at DESC LIMIT 20").all().map((x) => JSON.parse(x.payload));
}

// app/api/cet/ai/route.ts
var runtime7 = "nodejs";
var dynamic7 = "force-dynamic";
async function GET7(request) {
  try {
    authorize(request);
    return json({ configured: configured(), model: "hy4-flash", history: coachHistory() });
  } catch (e) {
    return failure(e);
  }
}
async function POST5(request) {
  try {
    authorize(request, true);
    const raw = await readJSON(request, 15e3), type = external_exports.object({ type: external_exports.enum(["key", "chat", "apply", "test"]) }).parse(raw).type;
    if (type === "key") {
      const input = external_exports.object({ key: external_exports.string().max(250) }).parse(raw);
      saveTokenhubKey(input.key);
      return json({ configured: true });
    }
    if (type === "chat") return json(await askCoach(raw));
    if (type === "apply") {
      const input = external_exports.object({ proposalId: external_exports.string().uuid(), epoch: external_exports.string().uuid() }).parse(raw);
      return json(applyProposal(input.proposalId, input.epoch));
    }
    const result = await callTokenhub([{ role: "system", content: "Return JSON only." }, { role: "user", content: 'Return {"ok":true}.' }], 30);
    return json({ ok: result.content?.ok === true, model: "hy4-flash", usage: result.usage });
  } catch (e) {
    return failure(e);
  }
}

// app/api/cet/backup/route.ts
var route_exports8 = {};
__export(route_exports8, {
  GET: () => GET8,
  POST: () => POST6,
  dynamic: () => dynamic8,
  runtime: () => runtime8
});
var runtime8 = "nodejs";
var dynamic8 = "force-dynamic";
async function GET8(request) {
  try {
    authorize(request);
    return json({ format: "shuaci-cet", version: 1, exportedAt: (/* @__PURE__ */ new Date()).toISOString(), ...readCet(), catalog: cetCatalog(), coachHistory: exportCoachHistory() });
  } catch (e) {
    return failure(e);
  }
}
async function POST6(request) {
  try {
    authorize(request, true);
    const input = external_exports.object({ id: external_exports.string().uuid(), revision: external_exports.number().int(), epoch: external_exports.string().uuid(), backup: external_exports.object({ format: external_exports.literal("shuaci-cet"), version: external_exports.literal(1), state: cetStateSchema, coachHistory: external_exports.array(aiResultSchema).max(1e4).default([]) }) }).safeParse(await readJSON(request, 6e7));
    if (!input.success) return json({ error: "\u516D\u7EA7\u5907\u4EFD\u683C\u5F0F\u4E0D\u6B63\u786E\u3002" }, 400);
    const { backup, revision, epoch, id } = input.data;
    return json(restoreCet(backup.state, revision, epoch, id, backup.coachHistory));
  } catch (e) {
    return failure(e);
  }
}

// app/api/auth/login/route.ts
var route_exports9 = {};
__export(route_exports9, {
  POST: () => POST7,
  dynamic: () => dynamic9,
  runtime: () => runtime9
});
var runtime9 = "nodejs";
var dynamic9 = "force-dynamic";
var credentials = external_exports.object({ username: external_exports.string().min(1).max(128), password: external_exports.string().min(1).max(512) });
async function POST7(request) {
  try {
    authorizeOrigin(request, true);
    const raw = await readJSON(request, 3e3);
    const parsed = credentials.safeParse(raw);
    let cookie;
    if (parsed.success) cookie = await passwordLogin(request, parsed.data.username, parsed.data.password);
    else {
      const legacy = external_exports.object({ code: external_exports.string().min(1).max(200) }).safeParse(raw);
      if (!legacy.success) return json({ error: "\u8BF7\u8F93\u5165\u7528\u6237\u540D\u548C\u5BC6\u7801\u3002" }, 400);
      cookie = login(request, legacy.data.code);
    }
    const res = json({ ok: true });
    res.headers.set("Set-Cookie", cookie);
    return res;
  } catch (e) {
    return failure(e);
  }
}

// app/api/auth/logout/route.ts
var route_exports10 = {};
__export(route_exports10, {
  POST: () => POST8,
  dynamic: () => dynamic10,
  runtime: () => runtime10
});
var runtime10 = "nodejs";
var dynamic10 = "force-dynamic";
async function POST8(request) {
  try {
    authorize(request, true);
    const res = json({ ok: true });
    res.headers.set("Set-Cookie", logout(request));
    return res;
  } catch (e) {
    return failure(e);
  }
}

// app/api/auth/status/route.ts
var route_exports11 = {};
__export(route_exports11, {
  GET: () => GET9,
  dynamic: () => dynamic11,
  runtime: () => runtime11
});
var runtime11 = "nodejs";
var dynamic11 = "force-dynamic";
async function GET9(request) {
  try {
    authorizeOrigin(request);
    return json(accountStatus(request));
  } catch (e) {
    return failure(e);
  }
}

// app/api/auth/account/route.ts
var route_exports12 = {};
__export(route_exports12, {
  GET: () => GET10,
  POST: () => POST9,
  dynamic: () => dynamic12,
  runtime: () => runtime12
});
var runtime12 = "nodejs";
var dynamic12 = "force-dynamic";
var schema = external_exports.object({ type: external_exports.enum(["setup", "update"]), username: external_exports.string().max(128), password: external_exports.string().max(512), confirmPassword: external_exports.string().max(512), question: external_exports.string().max(240), answer: external_exports.string().max(512), currentPassword: external_exports.string().max(512).optional() });
async function GET10(request) {
  try {
    authorize(request);
    return json(accountDetails(request));
  } catch (e) {
    return failure(e);
  }
}
async function POST9(request) {
  try {
    authorize(request, true);
    const parsed = schema.safeParse(await readJSON(request, 8e3));
    if (!parsed.success) return json({ error: "\u8BF7\u5B8C\u6574\u586B\u5199\u8D26\u53F7\u4FE1\u606F\u3002" }, 400);
    const input = parsed.data;
    if (input.password !== input.confirmPassword) return json({ error: "\u4E24\u6B21\u8F93\u5165\u7684\u5BC6\u7801\u4E0D\u4E00\u81F4\u3002" }, 400);
    const cookie = input.type === "setup" ? await setupAccount(request, input) : await updateAccount(request, input, input.currentPassword ?? "");
    const res = json({ ok: true });
    res.headers.set("Set-Cookie", cookie);
    return res;
  } catch (e) {
    return failure(e);
  }
}

// app/api/auth/recover/route.ts
var route_exports13 = {};
__export(route_exports13, {
  POST: () => POST10,
  dynamic: () => dynamic13,
  runtime: () => runtime13
});
var runtime13 = "nodejs";
var dynamic13 = "force-dynamic";
var schema2 = external_exports.discriminatedUnion("type", [external_exports.object({ type: external_exports.literal("question"), username: external_exports.string().min(1).max(128) }), external_exports.object({ type: external_exports.literal("reset"), username: external_exports.string().min(1).max(128), answer: external_exports.string().min(1).max(512), password: external_exports.string().max(512), confirmPassword: external_exports.string().max(512) })]);
async function POST10(request) {
  try {
    authorizeOrigin(request, true);
    const parsed = schema2.safeParse(await readJSON(request, 5e3));
    if (!parsed.success) return json({ error: "\u8BF7\u5B8C\u6574\u586B\u5199\u627E\u56DE\u4FE1\u606F\u3002" }, 400);
    const input = parsed.data;
    if (input.type === "question") return json(recoveryQuestion(request, input.username));
    if (input.password !== input.confirmPassword) return json({ error: "\u4E24\u6B21\u8F93\u5165\u7684\u5BC6\u7801\u4E0D\u4E00\u81F4\u3002" }, 400);
    const cookie = await recoverAccount(request, input.username, input.answer, input.password);
    const res = json({ ok: true });
    res.headers.set("Set-Cookie", cookie);
    return res;
  } catch (e) {
    return failure(e);
  }
}

// deploy/runtime.ts
var prefix = process.env.NEXT_PUBLIC_BASE_PATH || "";
var origin = process.env.SHUACI_ORIGIN || "http://127.0.0.1:3210";
var port = Number(process.env.PORT || 3216);
var routes = { "/api/notebook": route_exports, "/api/recordings": route_exports2, "/api/backup": route_exports3, "/api/cet": route_exports4, "/api/cet/catalog": route_exports5, "/api/cet/note": route_exports6, "/api/cet/ai": route_exports7, "/api/cet/backup": route_exports8, "/api/auth/login": route_exports9, "/api/auth/logout": route_exports10, "/api/auth/status": route_exports11, "/api/auth/account": route_exports12, "/api/auth/recover": route_exports13 };
var mime = { html: "text/html; charset=utf-8", rsc: "text/x-component", js: "text/javascript; charset=utf-8", css: "text/css; charset=utf-8", json: "application/json", svg: "image/svg+xml", png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp", ico: "image/x-icon", woff: "font/woff", woff2: "font/woff2", csv: "text/csv; charset=utf-8", ogg: "audio/ogg", mp3: "audio/mpeg", txt: "text/plain; charset=utf-8" };
function file(root, relative, immutable = false) {
  const base3 = (0, import_node_fs9.realpathSync)((0, import_node_path9.resolve)(root)), target = (0, import_node_path9.resolve)(base3, relative);
  if (!target.startsWith(base3 + import_node_path9.sep) || !(0, import_node_fs9.existsSync)(target) || !(0, import_node_fs9.statSync)(target).isFile()) return null;
  if (!(0, import_node_fs9.realpathSync)(target).startsWith(base3 + import_node_path9.sep)) return null;
  const bytes = (0, import_node_fs9.readFileSync)(target), ext = target.split(".").at(-1);
  return new Response(bytes, { headers: { "Content-Type": mime[ext] || "application/octet-stream", "Content-Length": String(bytes.length), "Cache-Control": immutable ? "public, max-age=31536000, immutable" : "private, no-store", "X-Content-Type-Options": "nosniff", "Cross-Origin-Resource-Policy": "same-origin" } });
}
async function handle(req, res) {
  try {
    if (!req.url?.startsWith("/")) throw Error("Invalid request target");
    const url = new URL(origin + req.url);
    let path = decodeURIComponent(url.pathname);
    if (prefix) {
      if (path === prefix) path = "/";
      else if (path.startsWith(prefix + "/")) path = path.slice(prefix.length);
      else {
        res.writeHead(404).end();
        return;
      }
    }
    const headers = new Headers();
    for (const [key, value] of Object.entries(req.headers)) {
      if (Array.isArray(value)) value.forEach((v) => headers.append(key, v));
      else if (value !== void 0) headers.set(key, value);
    }
    const input = { method: req.method, headers };
    if (req.method !== "GET" && req.method !== "HEAD") {
      input.body = import_node_stream.Readable.toWeb(req);
      input.duplex = "half";
    }
    const request = new Request(url, input), route = routes[path];
    let response;
    if (route) {
      const fn = route[req.method || "GET"];
      response = typeof fn === "function" ? await fn(request) : new Response("", { status: 405 });
    } else if (path.startsWith("/api/audio/")) response = req.method === "GET" ? await GET2(request, { params: Promise.resolve({ file: path.slice("/api/audio/".length) }) }) : new Response("", { status: 405 });
    else if (req.method === "GET" || req.method === "HEAD") {
      const page = { "/": "index", "/cet": "cet", "/login": "login" }[path];
      if (page) response = file(".next/server/app", page + (headers.get("rsc") === "1" ? ".rsc" : ".html")) ?? void 0;
      else if (path.startsWith("/_next/static/")) response = file(".next/static", path.slice("/_next/static/".length), true) ?? void 0;
      else response = file("public", path.slice(1)) ?? void 0;
    }
    response ??= new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
    res.writeHead(response.status, Object.fromEntries(response.headers));
    if (req.method === "HEAD" || !response.body) {
      res.end();
      return;
    }
    const stream = import_node_stream.Readable.fromWeb(response.body);
    stream.on("error", () => res.destroy());
    res.on("close", () => stream.destroy());
    stream.pipe(res);
  } catch {
    if (!res.headersSent) res.writeHead(500, { "Content-Type": "application/json", "Cache-Control": "no-store" });
    res.end(JSON.stringify({ error: "\u6682\u65F6\u65E0\u6CD5\u5904\u7406\u8BF7\u6C42\uFF0C\u8F93\u5165\u5DF2\u4FDD\u7559\u3002" }));
  }
}
var server = (0, import_node_http.createServer)((req, res) => {
  void handle(req, res);
});
server.requestTimeout = 75e3;
server.headersTimeout = 15e3;
server.keepAliveTimeout = 5e3;
server.listen(port, "127.0.0.1", () => console.log(`Shuaci runtime ready on 127.0.0.1:${port}${prefix}`));
for (const sig of ["SIGINT", "SIGTERM"]) process.on(sig, () => {
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 1e4).unref();
});
/*! Bundled license information:

ts-fsrs/dist/index.mjs:
ts-fsrs/dist/index.mjs:
ts-fsrs/dist/index.mjs:
  (* istanbul ignore next -- @preserve *)
*/
