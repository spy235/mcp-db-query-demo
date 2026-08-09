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
var __classPrivateFieldGet = (this && this.__classPrivateFieldGet) || function (receiver, state, kind, f) {
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a getter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
    return kind === "m" ? f : kind === "a" ? f.call(receiver) : f ? f.value : state.get(receiver);
};
var __rest = (this && this.__rest) || function (s, e) {
    var t = {};
    for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
        t[p] = s[p];
    if (s != null && typeof Object.getOwnPropertySymbols === "function")
        for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
            if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
                t[p[i]] = s[p[i]];
        }
    return t;
};
var _ProductService_repo;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductService = exports.ProductUpdateSchema = exports.ProductCreateSchema = void 0;
var zod_1 = require("zod");
var ProductRepository_js_1 = require("../repo/ProductRepository.js");
exports.ProductCreateSchema = zod_1.z.object({
    sku: zod_1.z.string().min(1),
    name: zod_1.z.string().min(1),
    description: zod_1.z.string().optional().nullable(),
    price: zod_1.z.number().nonnegative(),
    quantity: zod_1.z.number().int().nonnegative(),
});
exports.ProductUpdateSchema = zod_1.z.object({
    id: zod_1.z.number().int().positive(),
    sku: zod_1.z.string().min(1).optional(),
    name: zod_1.z.string().min(1).optional(),
    description: zod_1.z.string().optional().nullable(),
    price: zod_1.z.number().nonnegative().optional(),
    quantity: zod_1.z.number().int().nonnegative().optional(),
});
var ProductService = /** @class */ (function () {
    function ProductService() {
        _ProductService_repo.set(this, new ProductRepository_js_1.ProductRepository());
    }
    ProductService.prototype.addProduct = function (input) {
        return __awaiter(this, void 0, void 0, function () {
            var data;
            return __generator(this, function (_a) {
                data = exports.ProductCreateSchema.parse(input);
                return [2 /*return*/, __classPrivateFieldGet(this, _ProductService_repo, "f").create(data)];
            });
        });
    };
    ProductService.prototype.getProductById = function (id) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                return [2 /*return*/, __classPrivateFieldGet(this, _ProductService_repo, "f").getById(id)];
            });
        });
    };
    ProductService.prototype.updateProduct = function (input) {
        return __awaiter(this, void 0, void 0, function () {
            var data, id, patch;
            return __generator(this, function (_a) {
                data = exports.ProductUpdateSchema.parse(input);
                id = data.id, patch = __rest(data, ["id"]);
                return [2 /*return*/, __classPrivateFieldGet(this, _ProductService_repo, "f").updateById(id, patch)];
            });
        });
    };
    ProductService.prototype.deleteProduct = function (id) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                return [2 /*return*/, __classPrivateFieldGet(this, _ProductService_repo, "f").deleteById(id)];
            });
        });
    };
    ProductService.prototype.listProducts = function () {
        return __awaiter(this, arguments, void 0, function (limit, offset) {
            if (limit === void 0) { limit = 50; }
            if (offset === void 0) { offset = 0; }
            return __generator(this, function (_a) {
                return [2 /*return*/, __classPrivateFieldGet(this, _ProductService_repo, "f").list(limit, offset)];
            });
        });
    };
    ProductService.prototype.searchProducts = function (q_1) {
        return __awaiter(this, arguments, void 0, function (q, limit, offset) {
            if (limit === void 0) { limit = 50; }
            if (offset === void 0) { offset = 0; }
            return __generator(this, function (_a) {
                return [2 /*return*/, __classPrivateFieldGet(this, _ProductService_repo, "f").searchByName(q, limit, offset)];
            });
        });
    };
    return ProductService;
}());
exports.ProductService = ProductService;
_ProductService_repo = new WeakMap();
