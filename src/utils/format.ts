import { CartItem, Order } from '../types/store';

export function formatETB(amount: number): string {
  return `ETB ${Math.round(amount).toLocaleString('en-US')}`;
}

export function getEffectivePrice(price: number, discountPrice?: number): number {
  if (discountPrice && discountPrice > 0 && discountPrice < price) {
    return discountPrice;
  }
  return price;
}

export function getDiscountPercent(price: number, discountPrice?: number): number {
  if (!discountPrice || discountPrice >= price) return 0;
  return Math.round(((price - discountPrice) / price) * 100);
}

export function generateId(prefix: string): string {
  const randomPart = Math.random().toString(36).slice(2, 7).toUpperCase();
  const timePart = Date.now().toString(36).slice(-4).toUpperCase();
  return `${prefix}-${timePart}${randomPart}`;
}

export function buildWhatsAppOrderUrl(params: {
  phoneDigits: string;
  orderId?: string;
  customerName?: string;
  customerPhone?: string;
  deliveryAddress?: string;
  paymentMethod?: string;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
}): string {
  const cleanPhone = params.phoneDigits.replace(/\D/g, '') || '251911000000';
  const lines: string[] = [
    'Hello FAFI DESIGN,',
    '',
    params.orderId ? `I would like to confirm Order #${params.orderId}:` : 'I would like to place an order:',
    '',
  ];

  params.items.forEach((item, index) => {
    lines.push(
      `${index + 1}. ${item.name} (${item.color}) x${item.quantity} — ${formatETB(item.price * item.quantity)}`
    );
  });

  lines.push('');
  lines.push(`Subtotal: ${formatETB(params.subtotal)}`);
  lines.push(
    `Delivery: ${params.deliveryFee === 0 ? 'Complimentary' : formatETB(params.deliveryFee)}`
  );
  lines.push(`Total: ${formatETB(params.total)}`);

  if (params.paymentMethod) {
    lines.push(`Preferred Payment: ${params.paymentMethod}`);
  }
  if (params.customerName) {
    lines.push(`Name: ${params.customerName}`);
  }
  if (params.customerPhone) {
    lines.push(`Phone: ${params.customerPhone}`);
  }
  if (params.deliveryAddress) {
    lines.push(`Address: ${params.deliveryAddress}`);
  }

  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function buildTelegramUrl(phoneDigits: string, username?: string): string {
  const cleanHandle = (username || '').replace(/^@/, '').trim();
  if (cleanHandle) {
    return `https://t.me/${cleanHandle}`;
  }
  const digits = phoneDigits.replace(/\D/g, '') || '251913828275';
  const normalized = digits.startsWith('0') ? `251${digits.slice(1)}` : digits;
  return `https://t.me/+${normalized}`;
}

export function buildTikTokUrl(handle?: string): string {
  const clean = (handle || 'fafidesign').replace(/^@/, '').trim();
  return `https://www.tiktok.com/@${clean}`;
}

export function formatTelegramDisplay(phoneDigits: string): string {
  const digits = phoneDigits.replace(/\D/g, '') || '251913828275';
  if (digits.startsWith('251') && digits.length === 12) {
    return `0${digits.slice(3)}`;
  }
  return digits;
}

export function exportOrdersToCSV(orders: Order[]): void {
  const headers = ['Order ID', 'Date', 'Customer', 'Phone', 'City', 'Payment', 'Status', 'Total (ETB)', 'Items'];
  const rows = orders.map((order) => [
    order.id,
    new Date(order.createdAt).toLocaleDateString('en-US'),
    `"${order.customer.fullName.replace(/"/g, '""')}"`,
    `"${order.customer.phone}"`,
    `"${order.customer.city}"`,
    order.paymentMethod,
    order.status,
    String(Math.round(order.total)),
    `"${order.items.map((i) => `${i.name} (${i.quantity})`).join('; ').replace(/"/g, '""')}"`,
  ]);

  const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `fafi-design-sales-report-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function isValidEthiopianPhone(phone: string): boolean {
  const cleaned = phone.replace(/[\s\-()]/g, '');
  return /^(\+251|251|0)?[79]\d{8}$/.test(cleaned);
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}
