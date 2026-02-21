import { Injectable, signal } from '@angular/core';
import { Order, OrderStatus } from '../../shared/models/order';

const MOCK_ORDERS: Order[] = [
  {
    id: 'ORD-001', userId: 'u1', userName: 'Alice Martin', userEmail: 'alice@example.com',
    items: [
      { productId: '101', productName: 'Pro Laptop X1 Ultra', productImg: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=80&q=80', quantity: 1, price: 1299.99 },
      { productId: '102', productName: 'Wireless Headphones', productImg: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=80&q=80', quantity: 1, price: 249.99 },
    ],
    total: 1549.98, status: 'delivered', createdAt: '2024-12-01T09:00:00Z', updatedAt: '2024-12-03T14:00:00Z',
  },
  {
    id: 'ORD-002', userId: 'u2', userName: 'Bob Chen', userEmail: 'bob@example.com',
    items: [
      { productId: '103', productName: 'Slim-Fit Blazer', productImg: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=80&q=80', quantity: 2, price: 189.99 },
    ],
    total: 379.98, status: 'proceeding', createdAt: '2024-12-10T11:30:00Z', updatedAt: '2024-12-11T08:00:00Z',
  },
  {
    id: 'ORD-003', userId: 'u1', userName: 'Alice Martin', userEmail: 'alice@example.com',
    items: [
      { productId: '104', productName: '18K Gold Pendant Necklace', productImg: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=80&q=80', quantity: 1, price: 89.99 },
      { productId: '115', productName: 'Rose Gold Bangle Set', productImg: 'https://images.unsplash.com/photo-1573408301185-9519f94be0b4?w=80&q=80', quantity: 1, price: 49.99 },
    ],
    total: 139.98, status: 'pending', createdAt: '2024-12-15T16:00:00Z', updatedAt: '2024-12-15T16:00:00Z',
  },
  {
    id: 'ORD-004', userId: 'u2', userName: 'Bob Chen', userEmail: 'bob@example.com',
    items: [
      { productId: '119', productName: 'Smart LED Strip Lights 5m', productImg: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=80&q=80', quantity: 2, price: 24.99 },
      { productId: '118', productName: 'Bamboo Cutting Board Set', productImg: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=80&q=80', quantity: 1, price: 29.99 },
    ],
    total: 79.97, status: 'delivered', createdAt: '2024-11-20T10:00:00Z', updatedAt: '2024-11-23T12:00:00Z',
  },
  {
    id: 'ORD-005', userId: 'u1', userName: 'Alice Martin', userEmail: 'alice@example.com',
    items: [
      { productId: '107', productName: 'Wireless Ergonomic Mouse', productImg: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=80&q=80', quantity: 1, price: 79.99 },
      { productId: '106', productName: 'Mechanical Gaming Keyboard', productImg: 'https://images.unsplash.com/photo-1541140532154-b024d705b90a?w=80&q=80', quantity: 1, price: 129.99 },
    ],
    total: 209.98, status: 'pending', createdAt: '2024-12-18T14:00:00Z', updatedAt: '2024-12-18T14:00:00Z',
  },
  {
    id: 'ORD-006', userId: 'u2', userName: 'Bob Chen', userEmail: 'bob@example.com',
    items: [
      { productId: '109', productName: 'Portable SSD 1TB', productImg: 'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=80&q=80', quantity: 1, price: 89.99 },
    ],
    total: 89.99, status: 'proceeding', createdAt: '2024-12-17T09:00:00Z', updatedAt: '2024-12-17T15:00:00Z',
  },
  {
    id: 'ORD-007', userId: 'u1', userName: 'Alice Martin', userEmail: 'alice@example.com',
    items: [
      { productId: '111', productName: 'Essential White T-Shirt 3-Pack', productImg: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=80&q=80', quantity: 3, price: 34.99 },
    ],
    total: 104.97, status: 'delivered', createdAt: '2024-11-10T08:00:00Z', updatedAt: '2024-11-13T11:00:00Z',
  },
  {
    id: 'ORD-008', userId: 'u2', userName: 'Bob Chen', userEmail: 'bob@example.com',
    items: [
      { productId: '117', productName: 'Scented Soy Candle Set', productImg: 'https://images.unsplash.com/photo-1608181831718-9c6e3b6c85ef?w=80&q=80', quantity: 2, price: 34.99 },
      { productId: '120', productName: 'Ceramic Plant Pot Set', productImg: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=80&q=80', quantity: 1, price: 42.99 },
    ],
    total: 112.97, status: 'pending', createdAt: '2024-12-19T10:00:00Z', updatedAt: '2024-12-19T10:00:00Z',
  },
];

@Injectable({ providedIn: 'root' })
export class OrderService {
  private readonly KEY = 'shopverse_orders';
  private ordersSignal = signal<Order[]>(this.load());

  orders = this.ordersSignal.asReadonly();

  private load(): Order[] {
    const raw = localStorage.getItem(this.KEY);
    if (!raw) { localStorage.setItem(this.KEY, JSON.stringify(MOCK_ORDERS)); return MOCK_ORDERS; }
    return JSON.parse(raw);
  }

  private save(orders: Order[]): void {
    localStorage.setItem(this.KEY, JSON.stringify(orders));
    this.ordersSignal.set([...orders]);
  }

  getAll(): Order[] { return this.ordersSignal(); }

  getByStatus(status: OrderStatus): Order[] {
    return this.ordersSignal().filter(o => o.status === status);
  }

  updateStatus(id: string, status: OrderStatus): void {
    const orders = this.ordersSignal();
    const idx = orders.findIndex(o => o.id === id);
    if (idx === -1) return;
    const updated = [...orders];
    updated[idx] = { ...updated[idx], status, updatedAt: new Date().toISOString() };
    this.save(updated);
  }

  getStats() {
    const all = this.ordersSignal();
    return {
      total: all.length,
      pending: all.filter(o => o.status === 'pending').length,
      proceeding: all.filter(o => o.status === 'proceeding').length,
      delivered: all.filter(o => o.status === 'delivered').length,
      revenue: all.filter(o => o.status === 'delivered').reduce((s, o) => s + o.total, 0),
      avgOrderValue: all.length > 0 ? all.reduce((s, o) => s + o.total, 0) / all.length : 0,
    };
  }

  addOrder(order: Omit<Order, 'id' | 'createdAt' | 'updatedAt'>): void {
    const newOrder: Order = {
      ...order,
      id: 'ORD-' + Date.now(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.save([...this.ordersSignal(), newOrder]);
  }
}
