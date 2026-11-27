# Shivam Electronics - Complete System Schema & API Report

This document is a comprehensive, exhaustive map of the Supabase database schema, TypeScript types, and API Service implementations powering the Shivam Electronics Admin System. It ensures that every single table, column, and endpoint interacting with Supabase is documented.

## 1. Complete Database Schema (Supabase Tables)

Based on the TypeScript definitions and API queries, the system consists of **16 database tables**.

### 1.1 Product & Catalog Management

These tables form the core of the e-commerce structure.

- **`brands`**
  - `id` (UUID, Primary Key)
  - `name` (Text)
  - `slug` (Text, Unique)
  - `logo_url` (Text, Nullable)
  - `description` (Text, Nullable)
  - `website` (Text, Nullable)
  - `featured` (Boolean)
  - `status` (Enum: `ACTIVE`, `INACTIVE`)
  - `sort_order` (Integer)
  - `seo_title` (Text, Nullable)
  - `seo_description` (Text, Nullable)
  - `created_at`, `updated_at` (Timestamps)
- **`categories`**
  - `id` (UUID, Primary Key)
  - `name` (Text)
  - `slug` (Text, Unique)
  - `description` (Text, Nullable)
  - `image_url` (Text, Nullable)
  - `icon_url` (Text, Nullable)
  - `parent_id` (UUID, Foreign Key to `categories`)
  - `status` (Enum: `ACTIVE`, `INACTIVE`)
  - `featured` (Boolean)
  - `sort_order` (Integer)
  - `seo_title`, `seo_description` (Text)
  - `created_at`, `updated_at` (Timestamps)
- **`products`**
  - `id` (UUID, Primary Key)
  - `name` (Text)
  - `slug` (Text, Unique)
  - `sku` (Text, Unique, Nullable)
  - `brand_id` (UUID, Foreign Key to `brands`)
  - `category_id` (UUID, Foreign Key to `categories`)
  - `description` (Text, Nullable)
  - `short_description` (Text, Nullable)
  - `mrp`, `selling_price`, `offer_price` (Numeric)
  - `price_display_mode` (Enum: `SHOW_PRICE`, `CONTACT_FOR_PRICE`, `CALL_US`)
  - `availability` (Enum: `IN_STOCK`, `OUT_OF_STOCK`, `COMING_SOON`, `ON_REQUEST`)
  - `stock_quantity` (Integer)
  - `featured`, `new_arrival`, `popular` (Boolean)
  - `rating` (Numeric)
  - `tags` (Array of Text)
  - `warranty` (Text, Nullable)
  - `seo_title`, `seo_description` (Text)
  - `status` (Enum: `DRAFT`, `ACTIVE`, `ARCHIVED`)
  - `created_at`, `updated_at` (Timestamps)
- **`product_images`**
  - `id` (UUID, Primary Key)
  - `product_id` (UUID, Foreign Key to `products`)
  - `source_type` (Enum: `UPLOAD`, `URL`)
  - `image_url` (Text)
  - `storage_key` (Text, Nullable)
  - `alt_text` (Text)
  - `sort_order` (Integer)
  - `is_primary` (Boolean)
  - `created_at` (Timestamp)
- **`category_attributes`** (Defines schema properties for category specifications)
  - `id` (UUID, Primary Key)
  - `category_id` (UUID, Foreign Key to `categories`)
  - `name`, `slug` (Text)
  - `field_type` (Enum: `text`, `number`, `boolean`, `select`, `multiselect`)
  - `options` (Array of Text, Nullable)
  - `unit` (Text, Nullable)
  - `is_required`, `is_filterable`, `is_searchable` (Boolean)
  - `sort_order` (Integer)
  - `created_at` (Timestamp)
- **`product_specifications`** (Links products to category attributes with values)
  - `id` (UUID, Primary Key)
  - `product_id` (UUID, Foreign Key to `products`)
  - `attribute_id` (UUID, Foreign Key to `category_attributes`)
  - `value` (Text)
  - `created_at` (Timestamp)

### 1.2 Sales & Customer Interaction

- **`enquiries`** (Acts as the mini-CRM)
  - `id` (UUID, Primary Key)
  - `customer_name` (Text)
  - `customer_email` (Text, Nullable)
  - `customer_phone` (Text)
  - `product_id` (UUID, Foreign Key to `products`, Nullable)
  - `enquiry_type` (Enum: `PRODUCT`, `GENERAL`, `CALLBACK`)
  - `message` (Text)
  - `quantity` (Integer)
  - `status` (Enum: `NEW`, `CONTACTED`, `FOLLOW_UP`, `CONVERTED`, `CLOSED`)
  - `notes` (Text, Nullable)
  - `created_at`, `updated_at` (Timestamps)
- **`offers`** (Discounts and Bundles)
  - `id`, `name`, `slug`, `description`
  - `offer_type` (Enum: `PERCENTAGE`, `FIXED`, `BUNDLE`, `FREEBIE`)
  - `discount_value` (Numeric)
  - `start_date`, `end_date` (Timestamps)
  - `image_url` (Text, Nullable)
  - `status` (Enum: `DRAFT`, `ACTIVE`, `SCHEDULED`, `EXPIRED`, `PAUSED`)
  - `priority` (Integer)
  - `applicable_to` (Enum: `ALL`, `PRODUCTS`, `CATEGORIES`, `BRANDS`)

### 1.3 CMS & Appearance (Content Management)

- **`banners`** (Homepage promotional banners)
  - `id`, `title`, `subtitle`, `description`
  - `desktop_image_url`, `mobile_image_url`
  - `cta_text`, `cta_link`, `cta_target_type`
  - `status`, `priority`, `display_order`
  - `background_type`, `overlay_opacity`
- **`media_assets`** (Shared media library)
  - `id`, `url`, `storage_key`, `created_at`
- **`homepages`** & **`homepage_sections`** (Homepage Builder Layout)
  - `homepages` tracks published/draft states (`status`, `published_at`).
  - `homepage_sections` tracks exact UI modules via `sort_order` linked to a `homepage_id`.
- **`site_settings`** (Key/Value store for global configs)
  - `key` (Text, Primary/Unique Index)
  - `value` (Text)

### 1.4 Users & Security (Auth)

- **`users`**
  - `id` (UUID, Foreign Key to `auth.users`)
  - `email`, `name` (Text)
  - `role_id` (UUID, Foreign Key to `roles`)
  - `status` (Enum: `ACTIVE`, `INVITED`, `SUSPENDED`, `DISABLED`)
  - `last_login`, `created_at` (Timestamps)
- **`roles`**
  - `id` (UUID/String)
  - `name`, `description` (Text)
  - `is_system` (Boolean)
- **`audit_logs`**
  - `id`, `user_id`, `user_email`
  - `action`, `module`, `object_type`, `object_id`
  - `details` (JSONB)
  - `created_at`

---

## 2. API Service Implementations

The React frontend talks to Supabase via three robust singleton files located in `src/services/`. Every service features a built-in "graceful degradation" fallback (`isTableMissingError`) ensuring the UI doesn't completely crash if the DB schema isn't deployed yet.

### A. `electronicsApi.ts` (Core E-commerce)

- **`productsApi`**
  - `getAll(filters)`: Uses deeply nested joins (`brand:brands(*)`, `category:categories(*)`, `images:product_images(*)`) to pull the full catalog. Supports search, limit, and specific boolean queries (`featured`, `new_arrival`).
  - `create(product)`: Inserts into `products`. _Self-Corrected Note:_ We explicitly map and insert primary image arrays into the `product_images` relational table simultaneously.
  - `update(id, product)`: Updates the `products` table. Uses a cascading drop-and-replace strategy for `product_images` to keep thumbnails in sync.
- **`brandsApi` / `categoriesApi`**
  - `getAll()`, `getBySlug()`, `create()`, `update()`, `delete()`.
  - `categoriesApi.getTree()` automatically reconstructs flat DB rows into hierarchical trees (`parentId` → `children[]`).
- **`enquiriesApi`**
  - `getAll()`: Pulls CRM tickets along with joined `product` data.
  - `updateStatus(id, status)`: Specifically updates workflow columns (`NEW` → `CONTACTED`).
- **`dashboardApi`**
  - `getStats()`: Uses Supabase `{ count: 'exact', head: true }` across 5 tables simultaneously (via `Promise.all`) to generate the main dashboard analytics without downloading heavy rows.

### B. `cmsApi.ts` (Content & Media)

- **`mediaApi`**
  - `uploadFile(file)`: Connects natively to `supabase.storage.from('media')`. Auto-generates a distinct timestamp hash prefix for collision prevention. Yields public URLs.
  - `getAll()` / `create()` / `delete()`: Manages references in `media_assets`.
- **`homepageApi`**
  - `getActive()`, `getAllSections()`, `reorderSections(sectionIds)`: Manages drag-and-drop state dynamically by looping and updating `sort_order` concurrently.
- **`siteSettingsApi`**
  - `getAll()`: Converts the flat database rows into a fast JS object (`Record<string, string>`).
  - `update(key, value)`: Uses native Supabase `upsert` mechanism so keys are correctly initialized if missing.

### C. `usersApi.ts` (RBAC & System Auditing)

- **`usersApi.getCurrentUserProfile()`**
  - Fetches from `supabase.auth.getUser()`, then joins the custom `users` public schema table. Includes auto-bootstrap fallback (if no table exists, returns a mock `SUPER_ADMIN`).
- **`usersApi.logAuditEvent()`**
  - Automatically inserts background logs into `audit_logs` (tracking Action, Module, Details) for compliance. Non-blocking (it will catch and swallow errors so it doesn't interrupt standard UX).

---

## 3. Notable Architectural Decisions

1.  **Strict Supabase Types**: Every single entity defines a `Partial<T>` interface upon creation and strict typings on fetch.
2.  **Stateless API singletons**: Handlers don't hold state, they only return a consistent `ApiResponse<T>` shape containing `{ success, data, error, note }`.
3.  **Relational Image Storage**: Rather than stuffing JSON arrays into a column, `product_images` is a separate table, allowing images to contain individual metadata (`is_primary`, `alt_text`, `sort_order`) enabling robust SEO.
