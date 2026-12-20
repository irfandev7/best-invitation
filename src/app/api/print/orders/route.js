import { NextResponse } from "next/server";
import { getCustomer } from "@/lib/customerAuth";
import { createPrintOrder, getPrintCategories, getPrintProduct, getPrintSettings, getTemplate, visibleTo } from "@/lib/db";
import { MAX_QTY, orderTotals } from "@/lib/print";
import { unitPlural } from "@/lib/printCategories";
import { cleanDesignFiles, cleanLink, cleanMethod, cleanUpload } from "@/lib/printServer";
import { tooMany } from "@/lib/rateLimit";
import { str } from "@/lib/validate";

const MAX_UNPAID = 5;

/** A logged-in customer places a bulk order for printed cards / boxes. Prices are always worked out here. */
export async function POST(req) {
  const me = await getCustomer();
  if (!me) return NextResponse.json({ error: "auth" }, { status: 401 });
  if (tooMany(req, "printOrder")) return NextResponse.json({ error: "Too many orders — please try again later." }, { status: 429 });
  const b = await req.json().catch(() => ({}));

  const settings = await getPrintSettings();
  const product = await getPrintProduct(str(b.productId, 64));
  const category = product ? (await getPrintCategories()).find((c) => c.id === product.kind) : null;
  // A private design can only be ordered by the customer it was made for.
  if (!settings.enabled || !product?.active || !category || (product.customerId && product.customerId !== me.id)) return NextResponse.json({ error: "This product is not available." }, { status: 400 });

  const quantity = Math.round(Number(b.quantity));
  if (!Number.isFinite(quantity) || quantity < product.minQty || quantity > MAX_QTY)
    return NextResponse.json({ error: `Minimum order is ${product.minQty} ${unitPlural(category.unit || "piece", product.minQty)}.` }, { status: 400 });

  const designSource = ["template", "own", "product"].includes(b.designSource) ? b.designSource : "own";
  if (designSource === "template" && product.kind !== "card") return NextResponse.json({ error: "Invitation designs are for cards only." }, { status: 400 });
  if (designSource === "product" && !str(b.cardText, 2000)) return NextResponse.json({ error: "Please add the text to print." }, { status: 400 });
  let templateId;
  if (designSource === "template") {
    const tpl = await getTemplate(str(b.templateId, 64));
    if (!tpl?.active || !visibleTo(tpl, me.id)) return NextResponse.json({ error: "Please pick one of our designs." }, { status: 400 });
    templateId = tpl.id;
  }
  const designFiles = designSource === "own" ? cleanDesignFiles(b.designFiles) : [];
  const designLink = designSource === "own" ? cleanLink(b.designLink) : "";
  if (designSource === "own" && !designFiles.length && !designLink)
    return NextResponse.json({ error: "Please upload your design or add a link to it." }, { status: 400 });

  const name = str(b.name, 120);
  const phone = str(b.phone, 30);
  const city = str(b.city, 80);
  const address = str(b.address, 500);
  if (!name || phone.replace(/\D/g, "").length < 10 || !city || !address)
    return NextResponse.json({ error: "Please fill in your name, phone, city and delivery address." }, { status: 400 });

  const paymentMethod = cleanMethod(b.paymentMethod);
  const paymentRef = str(b.paymentRef, 100);
  const paymentProof = cleanUpload(b.paymentProof);
  const paidNow = !!(paymentRef || paymentProof);
  const totals = orderTotals(product, quantity, settings.deliveryFee);
  const now = new Date().toISOString();

  try {
    const order = await createPrintOrder(
      {
        customerId: me.id,
        productId: product.id,
        productName: product.name,
        productKind: product.kind,
        quantity,
        unitPrice: totals.unitPrice,
        deliveryFee: totals.deliveryFee,
        total: totals.total,
        deliveryDays: product.deliveryDays,
        designSource,
        templateId,
        designFiles,
        designLink,
        cardText: str(b.cardText, 2000),
        name,
        phone,
        city,
        address,
        notes: str(b.notes, 1000),
        paymentMethod: paidNow ? paymentMethod : "",
        paymentRef,
        paymentProof,
        paid: false,
        status: paidNow ? "payment_review" : "awaiting_payment",
        adminNote: "",
        dueDate: "",
        tracking: "",
        createdAt: now,
        updatedAt: now,
      },
      MAX_UNPAID,
    );
    return NextResponse.json({ id: order.id, orderNo: order.orderNo });
  } catch (e) {
    if (e.message === "limit")
      return NextResponse.json({ error: `You already have ${MAX_UNPAID} unpaid orders. Pay or cancel one first (My account → Print orders).` }, { status: 400 });
    throw e;
  }
}
