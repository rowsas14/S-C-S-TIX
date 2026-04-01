export const MOCK_INVOICES = [
  {
    id: "#10234",
    customer: "John Doe",
    amount: "£247.00",
    total_raw: 247.00,
    subtotal: 205.83,
    tax: 41.17,
    payment_method: "Card",
    time: "10:42 AM",
    date: "Oct 12, 2026",
    status: "Eligible for return",
    items: [
      { id: "item_1", name: "Hair Serum Shine", qty: 1, price: 32.00, original_qty: 1 },
      { id: "item_2", name: "Tennis Racket Pro", qty: 1, price: 180.00, original_qty: 1 },
      { id: "item_3", name: "Yoga Mat Non-Slip", qty: 1, price: 35.00, original_qty: 1 }
    ]
  },
  {
    id: "#10210",
    customer: "Maria",
    amount: "£88.00",
    total_raw: 88.00,
    subtotal: 73.33,
    tax: 14.67,
    payment_method: "Cash",
    time: "09:55 AM",
    date: "Oct 12, 2026",
    status: "Eligible for exchange",
    items: [
      { id: "item_4", name: "Hair Brush Ceramic", qty: 2, price: 44.00, original_qty: 2 }
    ]
  }
];

export const MOCK_PRODUCTS = [
  { id: "p1", name: "Replacement Tennis Racket XT", price: 200.00 },
  { id: "p2", name: "Replacement Pro Serum", price: 40.00 },
  { id: "p3", name: "Advanced Yoga Mat", price: 45.00 }
];
