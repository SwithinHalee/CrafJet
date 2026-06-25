import { NextRequest, NextResponse } from "next/server";

interface OrderItemInput {
  productId: string;
  productName: string;
  qualityId: string;
  qualityName: string;
  quantity: number;
  unitPrice: number;
  designData?: Record<string, unknown> | null;
}

interface ShippingInfo {
  name: string;
  email: string;
  phone?: string;
  address: string;
  city: string;
  zip: string;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { items, total, shipping } = body as {
      items: OrderItemInput[];
      total: number;
      shipping: ShippingInfo;
    };

    if (!items?.length) {
      return NextResponse.json(
        { error: "Order must contain at least one item" },
        { status: 400 }
      );
    }

    const order = {
      id: `ORD-${Date.now()}`,
      status: "CONFIRMED",
      total,
      shipping,
      items: items.map((item, index) => ({
        id: `ITEM-${Date.now()}-${index}`,
        ...item,
        subtotal: item.unitPrice * item.quantity,
      })),
      createdAt: new Date().toISOString(),
    };

    return NextResponse.json({ success: true, order }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Invalid request body" },
      { status: 400 }
    );
  }
}
