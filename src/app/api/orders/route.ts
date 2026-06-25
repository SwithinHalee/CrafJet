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

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { items, total } = body as {
      items: OrderItemInput[];
      total: number;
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
