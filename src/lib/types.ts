export const TEMPLATE_STYLES = [
  "royal",
  "floral",
  "arch",
  "minimal",
  "celestial",
  "playful",
  "modern",
  "botanical",
  "deco",
  "mandala",
  "watercolor",
  "garland",
  "jaali",
  "bunting",
  "winter",
  "fireworks",
  "hydrangea",
  "palace",
  "goldrose",
  "portrait",
  "couple",
  "pressed",
] as const;

export type TemplateStyle = (typeof TEMPLATE_STYLES)[number];

export type HeadingFont = "script" | "serif" | "classic" | "elegant" | "round" | "sans";

export interface Palette {
  bg: string;
  bg2: string;
  primary: string;
  accent: string;
  text: string;
}

export interface CategoryFields {
  name1Label: string;
  name2Label: string | null;
  defaultTitle: string;
  defaultHost: string;
  defaultQuote: string;
  defaultMessage: string;
  sampleName1: string;
  sampleName2: string;
  /** Extra functions pre-filled for this event, e.g. ["Mehndi", "Barat", "Walima"]. */
  extraFunctions?: string[];
  /** Name of the first/main function when it differs from the card title (e.g. "Mayun"). */
  mainFunctionName?: string;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  icon: string;
  color: string;
  active: boolean;
  order: number;
  fields: CategoryFields;
  /** Urdu name & tagline shown when the site is in Urdu. */
  nameUr?: string;
  taglineUr?: string;
}

export interface Template {
  id: string;
  name: string;
  categoryIds: string[];
  style: TemplateStyle;
  palette: Palette;
  headingFont: HeadingFont;
  price: number;
  featured: boolean;
  active: boolean;
  createdAt: string;
  /** Private custom design: only this customer can see and use it. */
  customerId?: string;
  /** Custom artwork (data URL or https) drawn as the card background instead of the built-in decorations. */
  bgImage?: string;
  /** The custom-design request this template was made for. */
  requestId?: string;
  /**
   * Full template: text fields placed at exact spots on the artwork.
   * When set (non-empty), the card draws these instead of the default centred layout.
   */
  layout?: TextField[];
}

/** What a placed text field shows. "text" is fixed wording typed by the admin. */
export const FIELD_KEYS = [
  "quote",
  "hostLine",
  "name1",
  "amp",
  "name2",
  "names",
  "title",
  "date",
  "weekday",
  "day",
  "month",
  "year",
  "time",
  "dateTime",
  "venue",
  "address",
  "dressCode",
  "functions",
  "message",
  "photo",
  "text",
] as const;
export type FieldKey = (typeof FIELD_KEYS)[number];

export interface TextField {
  id: string;
  key: FieldKey;
  /** Centre of the box, in % of card width / height. */
  x: number;
  y: number;
  /** Box width in % of card width (photo: diameter). */
  w: number;
  /** Font size in % of card width. */
  size: number;
  font: HeadingFont;
  color: string;
  align: "left" | "center" | "right";
  bold: boolean;
  italic: boolean;
  upper: boolean;
  /** Letter spacing in em. */
  spacing: number;
  /** Fixed wording for key "text". */
  text?: string;
}

export interface InvitationData {
  quote: string;
  hostLine: string;
  name1: string;
  name2: string;
  title: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  venue: string;
  address: string;
  mapUrl: string;
  message: string;
  contactName: string;
  contactPhone: string;
  photoUrl: string;
  rsvpEnabled: boolean;
  // ---- v2 ----
  /** Name shown for the main function in the functions list (defaults to title). */
  mainFunctionName: string;
  dressCode: string;
  /** Additional functions (Mehndi, Barat, Walima…) each with their own date & venue. */
  functions: EventFunction[];
  /** Built-in procedural track id ("musicbox" | "chimes" | "sitar" | "none") or an https audio URL. */
  music: string;
  gallery: string[];
  /** "public": anyone with the link; "personal": only personal guest links work. */
  privacy: "public" | "personal";
  /** Optional password (stored as a hash; the plain value is never returned). */
  passwordHash: string;
  wishesEnabled: boolean;
  /** Language of the guest page's buttons & labels (guests can switch). */
  uiLang: "en" | "ur";
  /** Cover guests see before the card, and how it opens (see lib/covers). "" = classic envelope. */
  cover: string;
  /** Play the cover's opening sound when guests tap to open. */
  coverSound: boolean;
  /** Heading for the photo gallery, e.g. "Pre-wedding shoot". "" = automatic. */
  galleryTitle: string;
  /** Show the venue on a live map card. */
  showMap: boolean;
}

export interface EventFunction {
  id: string;
  name: string;
  date: string;
  time: string;
  venue: string;
  address: string;
  mapUrl: string;
  dressCode: string;
}

/** The id used for the main (top-level) function. */
export const MAIN_FN = "main";

export interface Guest {
  id: string;
  /** Short code used in the personal link: /i/<slug>?g=<code> */
  code: string;
  name: string;
  phone: string;
  /** Function ids this guest is invited to ("main" + extra ids). */
  functionIds: string[];
  /** Max people allowed for this family (0 = no limit). */
  maxPeople: number;
  openedAt: string | null;
  createdAt: string;
}

export interface Rsvp {
  id: string;
  name: string;
  guests: number;
  attending: boolean;
  message: string;
  at: string;
  /** People coming per function id. */
  perFunction?: Record<string, number>;
  guestId?: string;
}

export interface Wish {
  id: string;
  name: string;
  text: string;
  approved: boolean;
  at: string;
}

export interface Invitation {
  id: string;
  slug: string;
  editToken: string;
  templateId: string;
  categoryId: string;
  data: InvitationData;
  ownerName: string;
  ownerPhone: string;
  price: number;
  paid: boolean;
  status: "active" | "disabled";
  views: number;
  rsvps: Rsvp[];
  guests: Guest[];
  wishes: Wish[];
  createdAt: string;
  updatedAt: string;
  /** Customer account that owns this invitation (if any). */
  customerId?: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  /** scrypt hash "salt:hash" — empty for Google-only accounts. */
  passwordHash: string;
  googleId: string;
  avatar: string;
  createdAt: string;
  lastLoginAt: string;
}

/** Customer asks the team to change/help with something, or to make a custom card design. */
export interface ChangeRequest {
  id: string;
  customerId: string;
  invitationSlug: string;
  message: string;
  status: "open" | "done";
  reply: string;
  /** "design" = customer wants a custom card made just for them. Missing = "change". */
  kind?: "change" | "design";
  /** Event the custom design is for. */
  categoryId?: string;
  /** Reference images the customer sent (data URLs). */
  images?: string[];
  /** Private template delivered for this request. */
  templateId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Settings {
  siteName: string;
  whatsappNumber: string;
  currency: string;
}

export interface DB {
  categories: Category[];
  templates: Template[];
  invitations: Invitation[];
  settings: Settings;
  customers: Customer[];
  requests: ChangeRequest[];
  /** Which version of the built-in template catalogue has been merged in. */
  seedVersion?: number;
}

/** Public-safe invitation (no edit token). */
export type PublicInvitation = Omit<Invitation, "editToken">;
