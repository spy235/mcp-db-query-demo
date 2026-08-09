#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { ProductService } from "../services/ProductService.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
const server = new McpServer({
  name: "mcp-ecommerce-crud",
  version: "1.0.0",
});

const ProductSchema = z.object({
  id: z.number().int().positive().optional(),
  sku: z.string(),
  name: z.string(),
  description: z.string().nullable().optional(),
  price: z.union([z.string(), z.number()]),
  quantity: z.number().int(),
  created_at: z.union([z.string(), z.date()]).optional(),
  updated_at: z.union([z.string(), z.date()]).optional(),
});

const ProductsReturnSchema = z.object({
  id: z.number().int().nonnegative(),
  sku: z.string(),
  name: z.string(),
  description: z.string().optional().nullable(),
  price: z.number().int().nonnegative(),
  quantity: z.number().int().nonnegative(),
  created_at: z.string().optional(),
  updated_at: z.string().optional(),
});
const svc = new ProductService();

server.tool(
  "add-product",
  "Add a new product to the database",
  {
    sku: z.string().min(1).describe("Product SKU"),
    name: z.string().min(1).describe("Product name"),
    description: z
      .string()
      .optional()
      .nullable()
      .describe("Product description"),
    price: z.number().nonnegative().describe("Product price"),
    quantity: z.number().int().nonnegative().describe("Stock quantity"),
  },
  async ({ sku, name, description, price, quantity }) => {
    const created = await svc.addProduct({
      sku,
      name,
      description,
      price,
      quantity,
    });
    return {
      content: [{ type: "text", text: JSON.stringify(created, null, 2) }],
    };
  },
);

server.tool(
  "get-product-by-id",
  "Gets product by id from database",
  {
    id: z.number().int().positive().describe("Product ID"),
  },
  async ({ id }) => {
    const product = await svc.getProductById(id);
    if (!product) {
      return {
        content: [{ type: "text", text: `Product with id ${id} not found` }],
      };
    }
    return {
      content: [{ type: "text", text: JSON.stringify(product, null, 2) }],
    };
  },
);

server.tool(
  "delete_product_by_id",
  "delete product by id from database",
  {
    id: z.number().int().positive().describe("Product ID"),
  },
  async ({ id }) => {
    const product = await svc.deleteProduct(id);
    if (!product) {
      return {
        content: [{ type: "text", text: `Product with id ${id} not found` }],
      };
    }
    return {
      content: [{ type: "text", text: JSON.stringify(product, null, 2) }],
    };
  },
);

server.tool(
  "list-all-products",
  "Lists all products from db",
  {
    limit: z
      .number()
      .int()
      .positive()
      .max(100)
      .default(50)
      .describe("Max number of products to return"),
    offset: z
      .number()
      .int()
      .nonnegative()
      .default(0)
      .describe("Number of products to skip"),
  },
  async ({ limit, offset }) => {
    const products = await svc.listProducts(limit, offset);
    return {
      content: [{ type: "text", text: JSON.stringify(products, null, 2) }],
    };
  },
);

server.tool(
  "update-product",
  "Update an existing product by ID",
  {
    id: z.number().int().positive().describe("Product ID"),
    sku: z.string().min(1).optional().describe("Product SKU"),
    name: z.string().min(1).optional().describe("Product name"),
    description: z
      .string()
      .optional()
      .nullable()
      .describe("Product description"),
    price: z.number().nonnegative().optional().describe("Product price"),
    quantity: z
      .number()
      .int()
      .nonnegative()
      .optional()
      .describe("Stock quantity"),
  },
  async ({ id, sku, name, description, price, quantity }) => {
    const updated = await svc.updateProduct({
      id,
      sku,
      name,
      description,
      price,
      quantity,
    });
    if (!updated) {
      return {
        content: [{ type: "text", text: `Product with id ${id} not found` }],
      };
    }
    return {
      content: [{ type: "text", text: JSON.stringify(updated, null, 2) }],
    };
  },
);

server.tool(
  "search-products",
  "Search products by name",
  {
    q: z.string().min(1).describe("Search query"),
    limit: z
      .number()
      .int()
      .positive()
      .max(100)
      .default(50)
      .describe("Max number of results"),
    offset: z
      .number()
      .int()
      .nonnegative()
      .default(0)
      .describe("Number of results to skip"),
  },
  async ({ q, limit, offset }) => {
    const products = await svc.searchProducts(q, limit, offset);
    return {
      content: [{ type: "text", text: JSON.stringify(products, null, 2) }],
    };
  },
);

server.resource("product-catalog", "products://catalog", async (uri) => {
  const products = await svc.listProducts(200, 0);
  return {
    contents: [
      {
        uri: uri.href,
        mimeType: "application/json",
        text: JSON.stringify(products),
      },
    ],
  };
});

const productCreateInputSchema = z.object({
  sku: z.string().min(1).describe("Product SKU"),
  name: z.string().min(1).describe("Product name"),
  description: z.string().optional().nullable().describe("Product description"),
  price: z.number().nonnegative().describe("Product price"),
  quantity: z.number().int().nonnegative().describe("Stock quantity"),
});

server.tool(
  "add-product-desc-ai",
  "Add a product, generating description via AI sampling if missing",
  productCreateInputSchema.shape,
  async (raw) => {
    const args = productCreateInputSchema.parse(raw);
    let finalDescription = args.description ?? null;

    if (!finalDescription) {
      const aiPrompt = `Write a 2-3 sentence product description for "${args.name}" priced at $${args.price}.`;
      const result = await server.server.createMessage({
        messages: [{ role: "user", content: { type: "text", text: aiPrompt } }],
        maxTokens: 200,
      });
      if (result.content.type === "text") {
        finalDescription = result.content.text;
      }
    }

    const created = await svc.addProduct({
      ...args,
      description: finalDescription,
    });
    return {
      content: [{ type: "text", text: JSON.stringify(created, null, 2) }],
    };
  },
);

server.prompt(
  "generate-product-description-template",
  "create a compelling description for ecommerce products",
  {
    productName: z.string().describe("Name of the product"),
    features: z.string().optional().describe("key features of the product"),
    targetAudience: z.string().optional().describe("demographics"),
  },
  ({ productName, features, targetAudience }) => ({
    messages: [
      {
        role: "user",
        content: {
          type: "text",
          text: `Generate a compelling e-commerce product description for: ${productName}
${features ? `Key Features:\n${features}` : ""}
${targetAudience ? `Target Audience: ${targetAudience}` : ""}

Please create:
1. A catchy headline (5-8 words)
2. A detailed description (2-3 paragraphs)
3. 3-5 bullet points highlighting key benefits
4. A call-to-action

Make it engaging, SEO-friendly and persuasive.`,
        },
      },
    ],
  }),
);

(async () => {
  const transport = new StdioServerTransport();
  await server.connect(transport);
})();
