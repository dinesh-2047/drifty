import connectDB from "@/lib/db";
import { Product, Category, Collection, InventoryMovement } from "@/models";
import { productSchema } from "@/validators";
import { apiSuccess, handleApiError } from "@/lib/api-response";
import { requireStaff } from "@/lib/auth-guard";
import { PERMISSIONS } from "@/constants";
import { rupeesToPaise, calcDiscountPercent } from "@/utils/currency";
import { slugify, generateSku, escapeRegex } from "@/utils/helpers";
import { recordAuditLog } from "@/lib/audit";

export async function GET(request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const page = Math.max(1, Number(searchParams.get("page")) || 1);
    const limit = Math.min(100, Math.max(1, Number(searchParams.get("limit")) || 20));
    const includeAll = searchParams.get("includeAll") === "true";

    const filter = {};
    if (!includeAll) {
      filter.isPublished = true;
      filter.inventoryStatus = { $in: ["available", "reserved"] };
    } else {
      await requireStaff(PERMISSIONS.PRODUCTS_READ);
    }

    const q = searchParams.get("q");
    if (q) {
      const rx = new RegExp(escapeRegex(q), "i");
      filter.$or = [{ name: rx }, { originalBrand: rx }, { sku: rx }, { tags: rx }, { color: rx }];
    }
    if (searchParams.get("gender")) filter.gender = searchParams.get("gender");
    if (searchParams.get("aesthetic")) filter.aesthetics = searchParams.get("aesthetic");
    if (searchParams.get("size")) filter.labelSize = searchParams.get("size");
    if (searchParams.get("condition")) filter.condition = searchParams.get("condition");
    if (searchParams.get("status")) filter.inventoryStatus = searchParams.get("status");
    if (searchParams.get("maxPrice")) {
      filter.sellingPricePaise = {
        ...(filter.sellingPricePaise || {}),
        $lte: rupeesToPaise(searchParams.get("maxPrice")),
      };
    }

    const [products, total] = await Promise.all([
      Product.find(filter)
        .populate("category", "name slug")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Product.countDocuments(filter),
    ]);

    return apiSuccess({ products, total, page, totalPages: Math.ceil(total / limit) });
  } catch (err) {
    return handleApiError(err, "GET /api/products");
  }
}

export async function POST(request) {
  try {
    const staff = await requireStaff(PERMISSIONS.PRODUCTS_WRITE);
    const body = await request.json();
    const parsed = productSchema.parse(body);

    await connectDB();
    const cat = await Category.findById(parsed.category).lean();
    const sellingPricePaise = rupeesToPaise(parsed.sellingPriceRupees);
    const originalRetailPricePaise = rupeesToPaise(parsed.originalRetailPriceRupees || 0);
    const costPricePaise = rupeesToPaise(parsed.costPriceRupees || 0);
    const discountPercent = calcDiscountPercent(sellingPricePaise, originalRetailPricePaise);

    const baseSlug = slugify(parsed.slug || parsed.name);
    const uniqueSlug = `${baseSlug}-${Date.now().toString(36).slice(-4)}`;
    const sku = (parsed.sku || generateSku("DRF", cat?.name || "ITM")).toUpperCase();

    const product = await Product.create({
      ...parsed,
      sku,
      slug: uniqueSlug,
      sellingPricePaise,
      originalRetailPricePaise,
      costPricePaise,
      discountPercent,
      releaseAt: parsed.releaseAt ? new Date(parsed.releaseAt) : null,
      dropId: parsed.dropId || null,
      collections: (parsed.collections || []).filter(Boolean),
    });

    await InventoryMovement.create({
      productId: product._id,
      sku: product.sku,
      type: "intake",
      quantityDelta: product.quantity,
      previousQty: 0,
      newQty: product.quantity,
      reason: "Initial product creation",
      actorId: staff.id,
    });

    await recordAuditLog({
      actor: staff,
      action: "product.create",
      entityType: "Product",
      entityId: product._id,
      summary: `Created product ${product.name} (${product.sku})`,
      request,
    });

    return apiSuccess(product, 201);
  } catch (err) {
    return handleApiError(err, "POST /api/products");
  }
}

