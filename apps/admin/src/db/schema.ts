import { integer, numeric, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

export const roles = pgTable("roles", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull().unique(),
});

export const authUsers = pgTable("auth_users", {
  id: uuid("id").defaultRandom().primaryKey(),
  login: text("login").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  roleId: uuid("role_id")
    .notNull()
    .references(() => roles.id),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const categories = pgTable("categories", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull().unique(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const categoryColors = pgTable("category_colors", {
  id: uuid("id").primaryKey(),
  categoryId: uuid("category_id")
    .notNull()
    .references(() => categories.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  code: text("code").notNull(),
  hex: text("hex").notNull(),
  sortOrder: integer("sort_order").notNull(),
});

export const categorySizes = pgTable("category_sizes", {
  id: uuid("id").primaryKey(),
  categoryId: uuid("category_id")
    .notNull()
    .references(() => categories.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  code: text("code").notNull(),
  sortOrder: integer("sort_order").notNull(),
});

export const categorySvgTemplates = pgTable("category_svg_templates", {
  id: uuid("id").primaryKey(),
  categoryId: uuid("category_id")
    .notNull()
    .references(() => categories.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  svg: text("svg").notNull(),
  sortOrder: integer("sort_order").notNull(),
});

export const blanks = pgTable("blanks", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  baseSku: text("base_sku").notNull().unique(),
  categoryId: uuid("category_id")
    .notNull()
    .references(() => categories.id),
  composition: text("composition").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const blankSkus = pgTable("blank_skus", {
  id: uuid("id").primaryKey(),
  blankId: uuid("blank_id")
    .notNull()
    .references(() => blanks.id, { onDelete: "cascade" }),
  colorId: uuid("color_id").notNull(),
  sizeId: uuid("size_id").notNull(),
  sku: text("sku").notNull().unique(),
  initialStock: numeric("initial_stock", { precision: 12, scale: 3 }).notNull(),
  threshold: numeric("threshold", { precision: 12, scale: 3 }).notNull(),
  weight: numeric("weight", { precision: 12, scale: 3 }).notNull(),
});

export const blankTemplateSvgs = pgTable("blank_template_svgs", {
  id: uuid("id").primaryKey(),
  blankId: uuid("blank_id")
    .notNull()
    .references(() => blanks.id, { onDelete: "cascade" }),
  templateId: uuid("template_id").notNull(),
  svg: text("svg").notNull(),
});

export const products = pgTable("products", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  sku: text("sku").notNull().unique(),
  blankId: uuid("blank_id")
    .notNull()
    .references(() => blanks.id),
  basePrice: numeric("base_price", { precision: 12, scale: 2 }).notNull(),
  status: text("status").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const productTemplateSvgs = pgTable("product_template_svgs", {
  id: uuid("id").primaryKey(),
  productId: uuid("product_id")
    .notNull()
    .references(() => products.id, { onDelete: "cascade" }),
  templateId: uuid("template_id").notNull(),
  svg: text("svg").notNull(),
});

export const orders = pgTable("orders", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => authUsers.id),
  productId: uuid("product_id")
    .notNull()
    .references(() => products.id),
  name: text("name").notNull(),
  status: text("status").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const orderTemplateSvgs = pgTable("order_template_svgs", {
  id: uuid("id").primaryKey(),
  orderId: uuid("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  templateId: uuid("template_id").notNull(),
  svg: text("svg").notNull(),
});
