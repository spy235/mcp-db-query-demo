# MCP E-Commerce CRUD — Revision Notes

> Focus: MCP concepts only — Tools, Sampling, Resources, Prompts.
> Source of truth: `src/mcp/server.ts`

---

## 1. What is MCP?

**Model Context Protocol (MCP)** is an open protocol that lets you expose capabilities (tools, data, prompt templates) to an AI model host (like Claude Desktop or VS Code Copilot).  
Think of it as a standardized plugin interface between your backend and any LLM client.

```
LLM Client (Claude / Copilot)
        │  MCP Protocol (JSON-RPC over stdio / HTTP)
        ▼
  McpServer  ◄─── your TypeScript code
        │
        ├── Tools     (actions the model can invoke)
        ├── Resources (read-only data the model can read)
        ├── Prompts   (reusable message templates)
        └── Sampling  (server asks the model to generate text)
```

### Server bootstrap

```ts
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

const server = new McpServer({ name: "mcp-ecommerce-crud", version: "1.0.0" });

// register tools / resources / prompts here …

const transport = new StdioServerTransport();
await server.connect(transport);   // starts listening on stdin/stdout
```

`StdioServerTransport` means the LLM host launches this process and communicates over **stdin/stdout** — no HTTP port needed.

---

## 2. Tools

### What are they?
Tools are **callable functions** the model can invoke during a conversation.  
The model sees the tool name, description, and input schema — and decides when to call it.

### Signature

```ts
server.tool(
  "tool-name",           // unique ID the model uses to call it
  "Human description",   // shown to the model so it understands when to use it
  { /* Zod input schema */ },
  async (args) => {
    // do work …
    return {
      content: [{ type: "text", text: "result string" }],
    };
  },
);
```

### Tools in this project

| Tool | What it does |
|---|---|
| `add-product` | INSERT a new product row |
| `get-product-by-id` | SELECT by primary key |
| `delete_product_by_id` | DELETE by primary key |
| `list-all-products` | paginated SELECT all (limit/offset) |
| `update-product` | partial UPDATE by id |
| `search-products` | ILIKE search on `name` column |
| `add-product-desc-ai` | INSERT + AI-generated description (uses Sampling) |

### Key patterns

**All fields validated with Zod before they reach the DB:**
```ts
{
  sku: z.string().min(1).describe("Product SKU"),
  price: z.number().nonnegative().describe("Product price"),
  quantity: z.number().int().nonnegative().describe("Stock quantity"),
}
```
`.describe()` on each field is important — it tells the model what each argument means.

**Return shape is always:**
```ts
return {
  content: [{ type: "text", text: "any string" }],
};
```
The model receives this as plain text. You can return JSON stringified objects.

**"Not found" is a soft failure — return a message, not an error throw:**
```ts
if (!product) {
  return { content: [{ type: "text", text: `Product with id ${id} not found` }] };
}
```

---

## 3. Sampling

### What is it?
Sampling is **server-initiated LLM generation** — your MCP server asks the connected model to generate text on its behalf.  
Direction: `Server → Model`, whereas Tools go `Model → Server`.

### When to use it
When your tool needs AI-generated content (e.g., auto-write a product description) but you don't want to embed an LLM API key in your server.

### How it works in this project

The `add-product-desc-ai` tool skips writing a description if the user omits it, and instead calls sampling:

```ts
server.tool(
  "add-product-desc-ai",
  "Add a product, generating description via AI sampling if missing",
  productCreateInputSchema.shape,
  async (raw) => {
    const args = productCreateInputSchema.parse(raw);
    let finalDescription = args.description ?? null;

    if (!finalDescription) {
      // 👇 THIS is Sampling
      const result = await server.server.createMessage({
        messages: [{ role: "user", content: { type: "text", text: aiPrompt } }],
        maxTokens: 200,
      });
      if (result.content.type === "text") {
        finalDescription = result.content.text;
      }
    }

    const created = await svc.addProduct({ ...args, description: finalDescription });
    return { content: [{ type: "text", text: JSON.stringify(created, null, 2) }] };
  },
);
```

### Key API

```ts
const result = await server.server.createMessage({
  messages: [
    { role: "user", content: { type: "text", text: "your prompt here" } }
  ],
  maxTokens: 200,   // limit tokens the model generates
});

// result.content.type === "text" → result.content.text has the string
```

**Important:** `server.server` (double `.server`) — `McpServer` wraps the lower-level `Server` instance. `createMessage` lives on the inner one.

### Sampling vs calling an LLM API directly

| | Sampling | Direct LLM API call |
|---|---|---|
| API key needed in server | No | Yes |
| Which model is used | The host's model | You choose |
| User consent / visibility | Host controls it | Hidden from user |
| Complexity | Low | Higher |

---

## 4. Resources

### What are they?
Resources expose **read-only data** that the model can fetch and include in its context — like opening a file or a URL.  
They are identified by a URI scheme.

### Signature

```ts
server.resource(
  "resource-name",     // display name
  "scheme://path",     // URI the model uses to fetch it
  async (uri) => {
    return {
      contents: [
        {
          uri: uri.href,           // echo the URI back
          mimeType: "application/json",
          text: "data as string",
        },
      ],
    };
  },
);
```

### Resource in this project

```ts
server.resource("product-catalog", "products://catalog", async (uri) => {
  const products = await svc.listProducts(200, 0);  // up to 200 products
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
```

- URI: `products://catalog` — custom scheme, the host resolves it by calling this handler.
- Returns all products as a JSON string — the model can read this entire catalog as context.
- `mimeType` helps the host understand how to display/pass the data.

### Tools vs Resources

| | Tools | Resources |
|---|---|---|
| Direction | Model calls → Server runs | Model reads ← Server provides |
| Side effects | Yes (writes, deletes) | No (read-only) |
| Has input args | Yes | URI only |
| Use case | CRUD actions | Background context / data lookup |

---

## 5. Prompts

### What are they?
Prompts are **reusable, parameterized message templates** your server publishes.  
The LLM client can list them and inject them into a conversation — like a "starter template" the user can pick.

### Signature

```ts
server.prompt(
  "prompt-name",
  "Description shown to the user",
  { /* Zod parameter schema */ },
  ({ param1, param2 }) => ({
    messages: [
      {
        role: "user",
        content: { type: "text", text: `...interpolated string...` },
      },
    ],
  }),
);
```

### Prompt in this project

```ts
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
```

The handler returns a `messages` array — this is injected into the conversation exactly as-is.

### Prompts vs Sampling

| | Prompts | Sampling |
|---|---|---|
| Who triggers it | User / LLM client picks the template | Server code calls `createMessage` |
| When model runs | After client injects the messages | During a tool's execution |
| Use case | Reusable chat starters | Inline AI generation inside a tool |

---

## 6. The Four MCP Primitives — Summary

```
┌──────────────────────────────────────────────────────────────┐
│                       McpServer                              │
│                                                              │
│  server.tool(...)      ← Model invokes; server acts          │
│                          (CRUD, search, side effects)        │
│                                                              │
│  server.resource(...)  ← Model reads; no side effects        │
│                          (catalog, config, static data)      │
│                                                              │
│  server.prompt(...)    ← Client injects a message template   │
│                          (parameterized chat starters)       │
│                                                              │
│  server.server         ← Server asks model to generate text  │
│    .createMessage()      (sampling — AI fills a gap)         │
└──────────────────────────────────────────────────────────────┘
```

---

## 7. Project Architecture (quick map)

```
src/
  mcp/server.ts        ← All MCP registrations (Tools, Resource, Prompt, Sampling)
  services/
    ProductService.ts  ← Business logic + Zod validation
  repo/
    ProductRepository.ts ← Raw SQL via pg pool
  models/
    Product.ts         ← TypeScript interface for a product row
  db.ts                ← pg Pool setup (reads DATABASE_URL from env)
sql/
  schema.sql           ← Table DDL + index + updated_at trigger
```

Data flows: `MCP Client → Tool handler → ProductService → ProductRepository → PostgreSQL`

---

## 8. Quick-start Checklist (when revisiting)

1. Start PostgreSQL and run `sql/schema.sql` if the table doesn't exist.
2. Set `DATABASE_URL` in a `.env` file (dotenv is already wired).
3. Run `npm run dev:mcp` (uses `tsx`, no build step needed).
4. Point your MCP client (Claude Desktop / Copilot) at this process via stdio.
5. Build for distribution: `npm run build` → outputs to `dist/`.
