import { pool } from "../db.js";
import type { Product } from "../models/Product.js";

export class ProductRepository {
  async create(
    p: Omit<Product, "id" | "created_at" | "updated_at">,
  ): Promise<Product> {
    const result = await pool.query(
      `INSERT INTO products (sku, name, description, price, quantity) VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [p.sku, p.name, p.description ?? null, p.price, p.quantity],
    );
    return result.rows[0] as Product;
  }

  async getById(id: number): Promise<Product | null> {
    const result = await pool.query(`SELECT * FROM products WHERE id = $1`, [
      id,
    ]);
    return result.rows[0] ?? null;
  }

  async getBySku(sku: string): Promise<Product | null> {
    const result = await pool.query(`SELECT * FROM products WHERE sku = $1`, [
      sku,
    ]);
    return result.rows[0] ?? null;
  }

  async updateById(
    id: number,
    patch: Partial<Omit<Product, "id">>,
  ): Promise<Product | null> {
    const fields: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;
    for (const [k, v] of Object.entries(patch)) {
      if (v === undefined) continue;
      fields.push(`${k} = $${paramIndex}`);
      values.push(v);
      paramIndex++;
    }
    if (fields.length === 0) return this.getById(id);
    values.push(id);
    const result = await pool.query(
      `UPDATE products SET ${fields.join(", ")} WHERE id = $${paramIndex} RETURNING *`,
      values,
    );
    return result.rows[0] ?? null;
  }

  async deleteById(id: number): Promise<boolean> {
    const result = await pool.query(`DELETE FROM products WHERE id = $1`, [id]);
    return (result.rowCount ?? 0) > 0;
  }

  async list(limit = 50, offset = 0): Promise<Product[]> {
    const safeLimit = Number.isInteger(limit) && limit > 0 ? limit : 50;
    const safeOffset = Number.isInteger(offset) && offset >= 0 ? offset : 0;
    const result = await pool.query(
      `SELECT * FROM products ORDER BY id DESC LIMIT $1 OFFSET $2`,
      [safeLimit, safeOffset],
    );
    return result.rows as Product[];
  }

  async searchByName(q: string, limit = 50, offset = 0): Promise<Product[]> {
    const like = `%${q}%`;
    const safeLimit = Number.isInteger(limit) && limit > 0 ? limit : 50;
    const safeOffset = Number.isInteger(offset) && offset >= 0 ? offset : 0;
    const result = await pool.query(
      `SELECT * FROM products WHERE name ILIKE $1 ORDER BY id DESC LIMIT $2 OFFSET $3`,
      [like, safeLimit, safeOffset],
    );
    return result.rows as Product[];
  }
}
