import {
  createContext, useContext, useReducer, useMemo, useCallback, ReactNode,
} from 'react';

export interface CartItem {
  id:       number;
  name:     string;
  price:    number;
  quantity: number;
  stock:    number;
  isBulk:   boolean;
  unit:     string;
}

interface CartState {
  items: CartItem[];
}

type CartAction =
  | { type: 'ADD';    payload: Omit<CartItem, 'quantity'> }
  | { type: 'REMOVE'; payload: number }
  | { type: 'QTY';    payload: { id: number; qty: number } }
  | { type: 'CLEAR' };

interface CartContextType {
  items:      CartItem[];
  addItem:    (item: Omit<CartItem, 'quantity'>) => void;
  removeItem: (id: number) => void;
  setQty:     (id: number, qty: number) => void;
  clear:      () => void;
  subtotal:   number;
  tax:        number;
  total:      number;
  count:      number;
}

function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'ADD': {
      const exists = state.items.find(i => i.id === action.payload.id);
      if (exists) {
        // Para productos a granel, incrementar en 0.1, para unidades en 1
        const increment = action.payload.isBulk ? 0.1 : 1;
        return {
          ...state,
          items: state.items.map(i =>
            i.id === action.payload.id && i.quantity < i.stock
              ? { ...i, quantity: parseFloat((i.quantity + increment).toFixed(3)) }
              : i
          ),
        };
      }
      return { ...state, items: [...state.items, { ...action.payload, quantity: 1 }] };
    }
    case 'REMOVE':
      return { ...state, items: state.items.filter(i => i.id !== action.payload) };
    case 'QTY':
      return {
        ...state,
        items: state.items.map(i =>
          i.id === action.payload.id
            ? { ...i, quantity: Math.min(Math.max(i.isBulk ? 0.1 : 1, action.payload.qty), i.stock) }
            : i
        ),
      };
    case 'CLEAR':
      return { items: [] };
    default:
      return state;
  }
}

const CartContext = createContext<CartContextType>({} as CartContextType);

const TAX_RATE = 0.16;

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, { items: [] });

  const subtotal = state.items.reduce((acc, i) => acc + i.price * i.quantity, 0);
  const tax      = parseFloat((subtotal * TAX_RATE).toFixed(2));
  const total    = parseFloat((subtotal + tax).toFixed(2));
  const count    = state.items.reduce((acc, i) => acc + i.quantity, 0);

  const addItem = useCallback((item: Omit<CartItem, 'quantity'>) => {
    dispatch({ type: 'ADD', payload: item });
  }, []);

  const removeItem = useCallback((id: number) => {
    dispatch({ type: 'REMOVE', payload: id });
  }, []);

  const setQty = useCallback((id: number, qty: number) => {
    dispatch({ type: 'QTY', payload: { id, qty } });
  }, []);

  const clear = useCallback(() => {
    dispatch({ type: 'CLEAR' });
  }, []);

  const value = useMemo(() => ({
    items: state.items,
    addItem,
    removeItem,
    setQty,
    clear,
    subtotal, tax, total, count,
  }), [state.items, subtotal, tax, total, count, addItem, removeItem, setQty, clear]);

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
