import { dbClient } from "./index";

export interface User {
  id: string;
  email: string;
  name?: string;
  password_hash?: string;
  role: 'SUPER_ADMIN' | 'ADMIN';
  google_id?: string;
  plan_id: string; // 'GRATIS' | 'PAGO'
  created_at: string;
  subscription_started_at?: string;
  subscription_expires_at?: string;
}

export interface PlanFeatures {
  video_background: boolean;
  remove_watermark: boolean;
  unlimited_links: boolean;
  premium_themes: boolean;
  custom_fonts: boolean; // Fuentes Google Fonts y efectos de texto
  social_icons: boolean;
  max_links: number;
  all_icons: boolean; // false = 10 íconos gratis, true = todos los +60 íconos
  max_landing_pages: number; // Límite de landing pages por plan
  custom_image_upload?: boolean; // Subir imagen propia de fondo (PRO)
  image_effects?: boolean; // Filtros y efectos de imagen (PRO)
  extended_gradients?: boolean; // Colección extendida de gradientes estéticos (PRO)
  extended_buttons?: boolean; // Colección extendida de estilos de botones (PRO)
}

export interface Plan {
  id: string; // 'GRATIS', 'PAGO'
  name: string;
  price_usd: number;
  features_json: PlanFeatures;
  is_active: number;
  updated_at: string;
}

export interface SocialLinksConfig {
  tiktok?: string;
  instagram?: string;
  whatsapp?: string;
  facebook?: string;
  telegram?: string;
  github?: string;
  gitlab?: string;
  youtube?: string;
  x?: string;
  twitter?: string;
  linkedin?: string;
  threads?: string;
  discord?: string;
  twitch?: string;
  kick?: string;
  bluesky?: string;
  spotify?: string;
  pinterest?: string;
  reddit?: string;
  snapchat?: string;
  medium?: string;
  patreon?: string;
  onlyfans?: string;
  email?: string;
  website?: string;
  [key: string]: string | undefined;
}

export interface ThemeConfig {
  button_style: 'rounded' | 'square' | 'pill' | 'outline' | 'glass' | 'glow' | 'shadow' | 'gradient_border' | 'cyber_neon' | 'minimal_flat' | string;
  button_bg: string;
  button_text_color: string;
  text_color: string;
  font_family: string;
  text_style?: 'normal' | 'bold' | 'italic' | 'bold_italic' | string;
  text_effect?: 'none' | 'glow' | 'shadow_3d' | 'gradient_text' | 'neon_flicker' | string;
  gradient_color_start?: string;
  gradient_color_end?: string;
  image_filter?: 'none' | 'blur' | 'grayscale' | 'sepia' | 'brightness-dark' | 'contrast-high' | 'hue-rotate' | 'invert' | 'darken' | 'contrast' | 'hue' | 'vignette' | string;
  card_glass: boolean;
  remove_watermark: boolean;
  social_links?: SocialLinksConfig;
}

export interface LandingPage {
  id: string;
  user_id: string;
  slug: string;
  title: string;
  bio: string;
  avatar_url: string;
  background_type: 'color' | 'gradient' | 'image' | 'video';
  background_url: string;
  theme_config_json: ThemeConfig;
  is_disabled?: number;
  disabled_reason?: string;
  created_at: string;
  updated_at: string;
}

export type LinkBlockType = 'link' | 'title' | 'text';

export interface LinkItem {
  id: string;
  landing_id: string;
  title: string;
  url: string;
  icon: string;
  position: number;
  is_active: number;
  block_type?: LinkBlockType;
  content?: string;
  is_adult?: number;
  created_at: string;
}

export interface SystemSetting {
  id: string;
  key: string;
  value_json: any;
  updated_at: string;
}

export interface Bank {
  code: string;
  name: string;
  is_active: number;
}

export interface PaymentMethod {
  id: string;
  name: string;
  currency: 'VES' | 'USD';
  type: 'pago_movil' | 'bank_transfer' | 'binance' | 'zinli' | 'zelle' | 'other';
  bank_code?: string;
  bank_name?: string;
  account_number?: string;
  id_number?: string;
  phone_number?: string;
  email?: string;
  pay_id?: string;
  instructions?: string;
  is_active: number;
  created_at: string;
}

export interface PaymentRecord {
  id: string;
  user_id: string;
  plan_id: string;
  amount_usd: number;
  amount_ves: number;
  bcv_rate: number;
  months_paid?: number;
  payment_method_id?: string;
  payment_currency: 'VES' | 'USD';
  origin_bank_code?: string;
  origin_bank_name?: string;
  destination_method_name?: string;
  reference: string;
  payer_name?: string;
  payer_phone?: string;
  payer_id_number?: string;
  proof_url?: string;
  notes?: string;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
  approved_at?: string;
}

export interface Ticket {
  id: string;
  code: string;
  duration_days: number;
  is_used: number;
  used_by_user_id?: string;
  created_at: string;
  used_at?: string;
}

export type ExternalApiScope =
  | 'profiles:create'
  | 'profiles:bulk'
  | 'profiles:read'
  | 'profiles:update'
  | 'profiles:delete';

export interface ApiKeyRecord {
  id: string;
  name: string;
  description?: string;
  key_prefix: string;
  key_hash?: string;
  scopes: ExternalApiScope[];
  default_plan_id: 'GRATIS' | 'PAGO';
  allow_plan_override: number;
  max_bulk_size: number;
  rate_limit_per_min: number;
  is_active: number;
  requests_count: number;
  profiles_created_count: number;
  last_used_at?: string | null;
  created_by?: string | null;
  created_at: string;
}

export interface ApiLogRecord {
  id: string;
  api_key_id?: string | null;
  api_key_name?: string | null;
  endpoint: string;
  method: string;
  status_code: number;
  items_requested: number;
  items_succeeded: number;
  items_failed: number;
  duration_ms: number;
  ip_address?: string | null;
  error_summary?: string | null;
  created_at: string;
}

export interface ExternalApiConfig {
  enabled: boolean;
  default_plan_id: 'GRATIS' | 'PAGO';
  allow_auto_user_creation: boolean;
  default_max_bulk_size: number;
  cors_allowed_origins: string;
}

// SQL Table Initialization statements
export const CREATE_TABLES_SQL = `
CREATE TABLE IF NOT EXISTS plans (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  price_usd REAL NOT NULL DEFAULT 0.0,
  features_json TEXT NOT NULL,
  is_active INTEGER NOT NULL DEFAULT 1,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  name TEXT,
  password_hash TEXT,
  role TEXT NOT NULL DEFAULT 'ADMIN',
  google_id TEXT,
  plan_id TEXT NOT NULL DEFAULT 'GRATIS',
  subscription_started_at DATETIME,
  subscription_expires_at DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (plan_id) REFERENCES plans(id)
);

CREATE TABLE IF NOT EXISTS landing_pages (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  bio TEXT,
  avatar_url TEXT,
  background_type TEXT NOT NULL DEFAULT 'color',
  background_url TEXT NOT NULL DEFAULT '#0f172a',
  theme_config_json TEXT NOT NULL,
  is_disabled INTEGER DEFAULT 0,
  disabled_reason TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS links (
  id TEXT PRIMARY KEY,
  landing_id TEXT NOT NULL,
  title TEXT NOT NULL,
  url TEXT NOT NULL,
  icon TEXT DEFAULT 'globe',
  position INTEGER NOT NULL DEFAULT 0,
  is_active INTEGER NOT NULL DEFAULT 1,
  block_type TEXT NOT NULL DEFAULT 'link',
  content TEXT,
  is_adult INTEGER NOT NULL DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (landing_id) REFERENCES landing_pages(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS system_settings (
  id TEXT PRIMARY KEY,
  key TEXT UNIQUE NOT NULL,
  value_json TEXT NOT NULL,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS banks (
  code TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  is_active INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS payment_methods (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  currency TEXT NOT NULL DEFAULT 'VES',
  type TEXT NOT NULL DEFAULT 'pago_movil',
  bank_code TEXT,
  bank_name TEXT,
  account_number TEXT,
  id_number TEXT,
  phone_number TEXT,
  email TEXT,
  pay_id TEXT,
  instructions TEXT,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS payments (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  plan_id TEXT NOT NULL DEFAULT 'PAGO',
  amount_usd REAL NOT NULL,
  amount_ves REAL NOT NULL,
  bcv_rate REAL NOT NULL,
  months_paid INTEGER NOT NULL DEFAULT 1,
  payment_method_id TEXT,
  payment_currency TEXT NOT NULL DEFAULT 'VES',
  origin_bank_code TEXT,
  origin_bank_name TEXT,
  destination_method_name TEXT,
  reference TEXT NOT NULL,
  payer_name TEXT,
  payer_phone TEXT,
  payer_id_number TEXT,
  proof_url TEXT,
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  approved_at DATETIME,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS tickets (
  id TEXT PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  duration_days INTEGER NOT NULL,
  is_used INTEGER NOT NULL DEFAULT 0,
  used_by_user_id TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  used_at DATETIME,
  FOREIGN KEY (used_by_user_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS api_keys (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  key_prefix TEXT NOT NULL,
  key_hash TEXT UNIQUE NOT NULL,
  scopes_json TEXT NOT NULL DEFAULT '["profiles:create","profiles:bulk","profiles:read","profiles:update"]',
  default_plan_id TEXT NOT NULL DEFAULT 'GRATIS',
  allow_plan_override INTEGER NOT NULL DEFAULT 0,
  max_bulk_size INTEGER NOT NULL DEFAULT 100,
  rate_limit_per_min INTEGER NOT NULL DEFAULT 60,
  is_active INTEGER NOT NULL DEFAULT 1,
  requests_count INTEGER NOT NULL DEFAULT 0,
  profiles_created_count INTEGER NOT NULL DEFAULT 0,
  last_used_at DATETIME,
  created_by TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS api_logs (
  id TEXT PRIMARY KEY,
  api_key_id TEXT,
  api_key_name TEXT,
  endpoint TEXT NOT NULL,
  method TEXT NOT NULL,
  status_code INTEGER NOT NULL,
  items_requested INTEGER NOT NULL DEFAULT 1,
  items_succeeded INTEGER NOT NULL DEFAULT 0,
  items_failed INTEGER NOT NULL DEFAULT 0,
  duration_ms INTEGER NOT NULL DEFAULT 0,
  ip_address TEXT,
  error_summary TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
`;
