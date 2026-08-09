"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductRepository = void 0;
var db_js_1 = require("../db.js");
var ProductRepository = /** @class */ (function () {
    function ProductRepository() {
    }
    ProductRepository.prototype.create = function (p) {
        return __awaiter(this, void 0, void 0, function () {
            var result;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, db_js_1.pool.query("INSERT INTO products (sku, name, description, price, quantity) VALUES ($1, $2, $3, $4, $5) RETURNING *", [p.sku, p.name, (_a = p.description) !== null && _a !== void 0 ? _a : null, p.price, p.quantity])];
                    case 1:
                        result = _b.sent();
                        return [2 /*return*/, result.rows[0]];
                }
            });
        });
    };
    ProductRepository.prototype.getById = function (id) {
        return __awaiter(this, void 0, void 0, function () {
            var result;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, db_js_1.pool.query("SELECT * FROM products WHERE id = $1", [
                            id,
                        ])];
                    case 1:
                        result = _b.sent();
                        return [2 /*return*/, (_a = result.rows[0]) !== null && _a !== void 0 ? _a : null];
                }
            });
        });
    };
    ProductRepository.prototype.getBySku = function (sku) {
        return __awaiter(this, void 0, void 0, function () {
            var result;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, db_js_1.pool.query("SELECT * FROM products WHERE sku = $1", [
                            sku,
                        ])];
                    case 1:
                        result = _b.sent();
                        return [2 /*return*/, (_a = result.rows[0]) !== null && _a !== void 0 ? _a : null];
                }
            });
        });
    };
    ProductRepository.prototype.updateById = function (id, patch) {
        return __awaiter(this, void 0, void 0, function () {
            var fields, values, paramIndex, _i, _a, _b, k, v, result;
            var _c;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        fields = [];
                        values = [];
                        paramIndex = 1;
                        for (_i = 0, _a = Object.entries(patch); _i < _a.length; _i++) {
                            _b = _a[_i], k = _b[0], v = _b[1];
                            if (v === undefined)
                                continue;
                            fields.push("".concat(k, " = $").concat(paramIndex));
                            values.push(v);
                            paramIndex++;
                        }
                        if (fields.length === 0)
                            return [2 /*return*/, this.getById(id)];
                        values.push(id);
                        return [4 /*yield*/, db_js_1.pool.query("UPDATE products SET ".concat(fields.join(", "), " WHERE id = $").concat(paramIndex, " RETURNING *"), values)];
                    case 1:
                        result = _d.sent();
                        return [2 /*return*/, (_c = result.rows[0]) !== null && _c !== void 0 ? _c : null];
                }
            });
        });
    };
    ProductRepository.prototype.deleteById = function (id) {
        return __awaiter(this, void 0, void 0, function () {
            var result;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, db_js_1.pool.query("DELETE FROM products WHERE id = $1", [id])];
                    case 1:
                        result = _b.sent();
                        return [2 /*return*/, ((_a = result.rowCount) !== null && _a !== void 0 ? _a : 0) > 0];
                }
            });
        });
    };
    ProductRepository.prototype.list = function () {
        return __awaiter(this, arguments, void 0, function (limit, offset) {
            var safeLimit, safeOffset, result;
            if (limit === void 0) { limit = 50; }
            if (offset === void 0) { offset = 0; }
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        safeLimit = Number.isInteger(limit) && limit > 0 ? limit : 50;
                        safeOffset = Number.isInteger(offset) && offset >= 0 ? offset : 0;
                        return [4 /*yield*/, db_js_1.pool.query("SELECT * FROM products ORDER BY id DESC LIMIT $1 OFFSET $2", [safeLimit, safeOffset])];
                    case 1:
                        result = _a.sent();
                        return [2 /*return*/, result.rows];
                }
            });
        });
    };
    ProductRepository.prototype.searchByName = function (q_1) {
        return __awaiter(this, arguments, void 0, function (q, limit, offset) {
            var like, safeLimit, safeOffset, result;
            if (limit === void 0) { limit = 50; }
            if (offset === void 0) { offset = 0; }
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        like = "%".concat(q, "%");
                        safeLimit = Number.isInteger(limit) && limit > 0 ? limit : 50;
                        safeOffset = Number.isInteger(offset) && offset >= 0 ? offset : 0;
                        return [4 /*yield*/, db_js_1.pool.query("SELECT * FROM products WHERE name ILIKE $1 ORDER BY id DESC LIMIT $2 OFFSET $3", [like, safeLimit, safeOffset])];
                    case 1:
                        result = _a.sent();
                        return [2 /*return*/, result.rows];
                }
            });
        });
    };
    return ProductRepository;
}());
exports.ProductRepository = ProductRepository;
