import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { OrderItem, Product } from '../types';

const STORAGE_KEY = 'mtreat_cart_v1';

interface CartContextValue {
  items: OrderItem[];
  isOpen: boolean;
  totalItems: number;
  subtotal: number;
  openCart: () => void;
  closeCart: () => void;
  addItem: (product: Product, quantity?: number, variant?: string) => void;
  updateQuantity: (productId: string, variant: string | undefined, quantity: number) => void;
  removeItem: (productId: string, variant?: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

function getEffectiveUnitPrice(product: Product): number | null {
  const candidate = product.discountPrice ?? product.offerPrice ?? product.sellingPrice ?? product.price;
  return typeof candidate === 'number' && candidate > 0 ? candidate : null;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<OrderItem[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items]);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  const addItem = useCallback((product: Product, quantity = 1, variant?: string) => {
    const unitPrice = getEffectiveUnitPrice(product);
    setItems((prev) => {
      const idx = prev.findIndex(
        (item) => item.productId === product.id && (item.variant || '') === (variant || '')
      );
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + quantity, unitPrice };
        return next;
      }
      return [
        ...prev,
        {
          productId: product.id,
          productSlug: product.slug,
          productName: product.name,
          variant,
          quantity,
          unitPrice,
          image: product.images[0] || '/images/ro-purifier.svg',
        },
      ];
    });
  }, []);

  const updateQuantity = useCallback(
    (productId: string, variant: string | undefined, quantity: number) => {
      if (quantity <= 0) {
        setItems((prev) =>
          prev.filter(
            (item) => !(item.productId === productId && (item.variant || '') === (variant || ''))
          )
        );
        return;
      }
      setItems((prev) =>
        prev.map((item) =>
          item.productId === productId && (item.variant || '') === (variant || '')
            ? { ...item, quantity }
            : item
        )
      );
    },
    []
  );

  const removeItem = useCallback((productId: string, variant?: string) => {
    setItems((prev) =>
      prev.filter(
        (item) => !(item.productId === productId && (item.variant || '') === (variant || ''))
      )
    );
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () =>
      items.reduce(
        (sum, item) => sum + (typeof item.unitPrice === 'number' ? item.unitPrice * item.quantity : 0),
        0
      ),
    [items]
  );

  return (
    <CartContext.Provider
      value={{
        items,
        isOpen,
        totalItems,
        subtotal,
        openCart,
        closeCart,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within CartProvider');
  }
  return ctx;
}
