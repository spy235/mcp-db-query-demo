#!/usr/bin/env node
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
var mcp_js_1 = require("@modelcontextprotocol/sdk/server/mcp.js");
var zod_1 = require("zod");
var ProductService_js_1 = require("../services/ProductService.js");
var stdio_js_1 = require("@modelcontextprotocol/sdk/server/stdio.js");
var server = new mcp_js_1.McpServer({
    name: "mcp-ecommerce-crud",
    version: "1.0.0",
});
var ProductSchema = zod_1.z.object({
    id: zod_1.z.number().int().positive().optional(),
    sku: zod_1.z.string(),
    name: zod_1.z.string(),
    description: zod_1.z.string().nullable().optional(),
    price: zod_1.z.union([zod_1.z.string(), zod_1.z.number()]),
    quantity: zod_1.z.number().int(),
    created_at: zod_1.z.union([zod_1.z.string(), zod_1.z.date()]).optional(),
    updated_at: zod_1.z.union([zod_1.z.string(), zod_1.z.date()]).optional(),
});
var ProductsReturnSchema = zod_1.z.object({
    id: zod_1.z.number().int().nonnegative(),
    sku: zod_1.z.string(),
    name: zod_1.z.string(),
    description: zod_1.z.string().optional().nullable(),
    price: zod_1.z.number().int().nonnegative(),
    quantity: zod_1.z.number().int().nonnegative(),
    created_at: zod_1.z.string().optional(),
    updated_at: zod_1.z.string().optional(),
});
var svc = new ProductService_js_1.ProductService();
server.tool("add-product", "Add a new product to the database", {
    sku: zod_1.z.string().min(1).describe("Product SKU"),
    name: zod_1.z.string().min(1).describe("Product name"),
    description: zod_1.z
        .string()
        .optional()
        .nullable()
        .describe("Product description"),
    price: zod_1.z.number().nonnegative().describe("Product price"),
    quantity: zod_1.z.number().int().nonnegative().describe("Stock quantity"),
}, function (_a) { return __awaiter(void 0, [_a], void 0, function (_b) {
    var created;
    var sku = _b.sku, name = _b.name, description = _b.description, price = _b.price, quantity = _b.quantity;
    return __generator(this, function (_c) {
        switch (_c.label) {
            case 0: return [4 /*yield*/, svc.addProduct({
                    sku: sku,
                    name: name,
                    description: description,
                    price: price,
                    quantity: quantity,
                })];
            case 1:
                created = _c.sent();
                return [2 /*return*/, {
                        content: [{ type: "text", text: JSON.stringify(created, null, 2) }],
                    }];
        }
    });
}); });
server.tool("get-product-by-id", "Gets product by id from database", {
    id: zod_1.z.number().int().positive().describe("Product ID"),
}, function (_a) { return __awaiter(void 0, [_a], void 0, function (_b) {
    var product;
    var id = _b.id;
    return __generator(this, function (_c) {
        switch (_c.label) {
            case 0: return [4 /*yield*/, svc.getProductById(id)];
            case 1:
                product = _c.sent();
                if (!product) {
                    return [2 /*return*/, {
                            content: [{ type: "text", text: "Product with id ".concat(id, " not found") }],
                        }];
                }
                return [2 /*return*/, {
                        content: [{ type: "text", text: JSON.stringify(product, null, 2) }],
                    }];
        }
    });
}); });
server.tool("delete_product_by_id", "delete product by id from database", {
    id: zod_1.z.number().int().positive().describe("Product ID"),
}, function (_a) { return __awaiter(void 0, [_a], void 0, function (_b) {
    var product;
    var id = _b.id;
    return __generator(this, function (_c) {
        switch (_c.label) {
            case 0: return [4 /*yield*/, svc.deleteProduct(id)];
            case 1:
                product = _c.sent();
                if (!product) {
                    return [2 /*return*/, {
                            content: [{ type: "text", text: "Product with id ".concat(id, " not found") }],
                        }];
                }
                return [2 /*return*/, {
                        content: [{ type: "text", text: JSON.stringify(product, null, 2) }],
                    }];
        }
    });
}); });
server.tool("List all products", "Lists all products from db", {
    limit: zod_1.z
        .number()
        .int()
        .positive()
        .max(100)
        .default(50)
        .describe("Max number of products to return"),
    offset: zod_1.z
        .number()
        .int()
        .nonnegative()
        .default(0)
        .describe("Number of products to skip"),
}, function (_a) { return __awaiter(void 0, [_a], void 0, function (_b) {
    var products;
    var limit = _b.limit, offset = _b.offset;
    return __generator(this, function (_c) {
        switch (_c.label) {
            case 0: return [4 /*yield*/, svc.listProducts(limit, offset)];
            case 1:
                products = _c.sent();
                return [2 /*return*/, {
                        content: [{ type: "text", text: JSON.stringify(products, null, 2) }],
                    }];
        }
    });
}); });
server.tool("update-product", "Update an existing product by ID", {
    id: zod_1.z.number().int().positive().describe("Product ID"),
    sku: zod_1.z.string().min(1).optional().describe("Product SKU"),
    name: zod_1.z.string().min(1).optional().describe("Product name"),
    description: zod_1.z
        .string()
        .optional()
        .nullable()
        .describe("Product description"),
    price: zod_1.z.number().nonnegative().optional().describe("Product price"),
    quantity: zod_1.z
        .number()
        .int()
        .nonnegative()
        .optional()
        .describe("Stock quantity"),
}, function (_a) { return __awaiter(void 0, [_a], void 0, function (_b) {
    var updated;
    var id = _b.id, sku = _b.sku, name = _b.name, description = _b.description, price = _b.price, quantity = _b.quantity;
    return __generator(this, function (_c) {
        switch (_c.label) {
            case 0: return [4 /*yield*/, svc.updateProduct({
                    id: id,
                    sku: sku,
                    name: name,
                    description: description,
                    price: price,
                    quantity: quantity,
                })];
            case 1:
                updated = _c.sent();
                if (!updated) {
                    return [2 /*return*/, {
                            content: [{ type: "text", text: "Product with id ".concat(id, " not found") }],
                        }];
                }
                return [2 /*return*/, {
                        content: [{ type: "text", text: JSON.stringify(updated, null, 2) }],
                    }];
        }
    });
}); });
server.tool("search-products", "Search products by name", {
    q: zod_1.z.string().min(1).describe("Search query"),
    limit: zod_1.z
        .number()
        .int()
        .positive()
        .max(100)
        .default(50)
        .describe("Max number of results"),
    offset: zod_1.z
        .number()
        .int()
        .nonnegative()
        .default(0)
        .describe("Number of results to skip"),
}, function (_a) { return __awaiter(void 0, [_a], void 0, function (_b) {
    var products;
    var q = _b.q, limit = _b.limit, offset = _b.offset;
    return __generator(this, function (_c) {
        switch (_c.label) {
            case 0: return [4 /*yield*/, svc.searchProducts(q, limit, offset)];
            case 1:
                products = _c.sent();
                return [2 /*return*/, {
                        content: [{ type: "text", text: JSON.stringify(products, null, 2) }],
                    }];
        }
    });
}); });
server.resource("product-catalog", "products://catalog", function (uri) { return __awaiter(void 0, void 0, void 0, function () {
    var products;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, svc.listProducts(200, 0)];
            case 1:
                products = _a.sent();
                return [2 /*return*/, {
                        contents: [{ uri: uri.href, mimeType: "application/json", text: JSON.stringify(products) }],
                    }];
        }
    });
}); });
(function () { return __awaiter(void 0, void 0, void 0, function () {
    var transport;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                transport = new stdio_js_1.StdioServerTransport();
                return [4 /*yield*/, server.connect(transport)];
            case 1:
                _a.sent();
                return [2 /*return*/];
        }
    });
}); })();
