import "server-only";
import { MAX_DESIGN_FILES, PAYMENT_METHODS } from "./print";

/** Uploaded pictures (design files, payment receipts): JPEG/PNG/WebP data URLs, compressed in the browser. */
export const MAX_UPLOAD = 2_500_000;
export const cleanUpload = (v) => {
  const s = typeof v === "string" ? v : "";
  return s && s.length <= MAX_UPLOAD && /^data:image\/(png|jpe?g|webp);base64,[A-Za-z0-9+/=]+$/.test(s) ? s : "";
};

export const cleanDesignFiles = (v) => (Array.isArray(v) ? v.map(cleanUpload).filter(Boolean).slice(0, MAX_DESIGN_FILES) : []);

export const cleanLink = (v) => {
  const s = typeof v === "string" ? v.trim().slice(0, 600) : "";
  return /^https:\/\/\S+$/.test(s) ? s : "";
};

export const cleanMethod = (v) => (v in PAYMENT_METHODS ? v : "");

/** An order as the customer sees it: the receipt picture itself stays on the server. */
export const publicOrder = (o) => ({
  id: o.id,
  orderNo: o.orderNo,
  productId: o.productId,
  productName: o.productName,
  productKind: o.productKind,
  quantity: o.quantity,
  unitPrice: o.unitPrice,
  deliveryFee: o.deliveryFee,
  total: o.total,
  deliveryDays: o.deliveryDays,
  designSource: o.designSource,
  templateId: o.templateId ?? "",
  designFiles: o.designFiles,
  designLink: o.designLink,
  cardText: o.cardText,
  name: o.name,
  phone: o.phone,
  city: o.city,
  address: o.address,
  notes: o.notes,
  paymentMethod: o.paymentMethod,
  paymentRef: o.paymentRef,
  hasPaymentProof: !!o.paymentProof,
  paid: o.paid,
  status: o.status,
  adminNote: o.adminNote,
  dueDate: o.dueDate,
  tracking: o.tracking,
  createdAt: o.createdAt,
  updatedAt: o.updatedAt,
});

/** Order list row for the admin panel: pictures are left out and loaded when an order is opened. */
export const orderSummary = (o) => ({ ...o, designFiles: [], paymentProof: "", designFileCount: o.designFiles.length, hasPaymentProof: !!o.paymentProof });
