import React, { useState } from 'react';

// Types
interface User {
  id: number;
  name: string;
  email: string;
  role: 'main-admin' | 'user-admin';
  avatar: string;
}

interface Product {
  id: number;
  name: string;
  price: number;
  category: string;
  stock: number;
  image: string;
}

interface Order {
  id: number;
  userId: number;
  items: Array<{productId: number; name: string; price: number; qty: number}>;
  total: number;
  status: 'Pending' | 'Shipped' | 'Delivered';
  date: string;
}

interface CartItem {
  productId: number;
  name: string;
  price: number;
  qty: number;
}

// Mock Data
const mockUsers: User[] = [
  { id: 1, name: "Alex Rivera", email: "alex@harry.store", role: "main-admin", avatar: "AR" },
  { id: 2, name: "Sam Patel", email: "sam@harry.store", role: "user-admin", avatar: "SP" }
];

const initialProducts: Product[] = [
  { id: 1, name: "Premium Leather Jacket", price: 189, category: "Apparel", stock: 42, image: "🧥" },
  { id: 2, name: "Minimalist Watch", price: 129, category: "Accessories", stock: 17, image: "⌚" },
  { id: 3, name: "Cashmere Sweater", price: 95, category: "Apparel", stock: 63, image: "🧶" },
  { id: 4, name: "Signature Sneakers", price: 145, category: "Footwear", stock: 28, image: "👟" }
];

const initialOrders: Order[] = [
  { id: 1001, userId: 2, items: [{productId:1, name:"Premium Leather Jacket", price:189, qty:1}], total:189, status:"Delivered", date:"2025-01-12" },
  { id: 1002, userId: 2, items: [{productId:2, name:"Minimalist Watch", price:129, qty:2}], total:258, status:"Shipped", date:"2025-01-15" }
];

// Main App Component
export default function HarryStoreAdmin() {
  // Auth State
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loginError, setLoginError] = useState('');

  // UI State
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [showEditProduct, setShowEditProduct] = useState<Product | null>(null);
  const [showProfileEdit, setShowProfileEdit] = useState(false);

  // Data State
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [users] = useState<User[]>(mockUsers);
  const [cart, setCart] = useState<CartItem[]>([]);

  // Login Form
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });

  // Settings
  const [settings, setSettings] = useState({
    storeName: "Harry Store",
    currency: "USD",
    taxRate: 8
  });

  // Role-based access
  const isMainAdmin = currentUser?.role === 'main-admin';

  // Login Handler (RBAC)
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');

    if (loginForm.email === 'mainadmin@harry.store' && loginForm.password === 'admin123') {
      const user = mockUsers[0];
      setCurrentUser(user);
      setIsLoggedIn(true);
      setActiveTab('dashboard');
    } else if (loginForm.email === 'useradmin@harry.store' && loginForm.password === 'user123') {
      const user = mockUsers[1];
      setCurrentUser(user);
      setIsLoggedIn(true);
      setActiveTab('dashboard');
    } else {
      setLoginError('Invalid credentials. Try mainadmin@harry.store / admin123 or useradmin@harry.store / user123');
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setCurrentUser(null);
    setActiveTab('dashboard');
    setCart([]);
    setLoginForm({ email: '', password: '' });
  };

  // Product Management (Main Admin only)
  const addProduct = (newProduct: Omit<Product, 'id'>) => {
    const product: Product = { ...newProduct, id: Date.now() };
    setProducts([...products, product]);
    setShowAddProduct(false);
  };

  const updateProduct = (updated: Product) => {
    setProducts(products.map(p => p.id === updated.id ? updated : p));
    setShowEditProduct(null);
  };

  const deleteProduct = (id: number) => {
    if (!window.confirm('Delete this product?')) return;
    setProducts(products.filter(p => p.id !== id));
  };

  // Order Management
  const updateOrderStatus = (orderId: number, status: Order['status']) => {
    setOrders(orders.map(o => o.id === orderId ? { ...o, status } : o));
  };

  // Cart Management (for User Admin)
  const addToCart = (product: Product) => {
    const existing = cart.findIndex(item => item.productId === product.id);
    if (existing !== -1) {
      const updated = [...cart];
      updated[existing].qty += 1;
      setCart(updated);
    } else {
      setCart([...cart, { productId: product.id, name: product.name, price: product.price, qty: 1 }]);
    }
  };

  const removeFromCart = (productId: number) => {
    setCart(cart.filter(item => item.productId !== productId));
  };

  const checkoutCart = () => {
    if (cart.length === 0) return;
    
    const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    const newOrder: Order = {
      id: Date.now(),
      userId: currentUser!.id,
      items: [...cart],
      total,
      status: 'Pending',
      date: new Date().toISOString().split('T')[0]
    };
    setOrders([newOrder, ...orders]);
    setCart([]);
    alert('Order placed successfully! Check My Orders.');
    setActiveTab('orders');
  };

  // Analytics
  const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
  const totalOrders = orders.length;
  const totalProducts = products.length;
  const lowStock = products.filter(p => p.stock < 30).length;

  // Navigation Items
  const mainAdminNav = [
    { id: 'dashboard', label: 'Analytics', icon: '📊' },
    { id: 'products', label: 'Products', icon: '📦' },
    { id: 'categories', label: 'Categories', icon: '🗂️' },
    { id: 'users', label: 'Users', icon: '👥' },
    { id: 'orders', label: 'Orders', icon: '📋' },
    { id: 'settings', label: 'Settings', icon: '⚙️' }
  ];

  const userAdminNav = [
    { id: 'dashboard', label: 'My Dashboard', icon: '🏠' },
    { id: 'profile', label: 'Profile', icon: '👤' },
    { id: 'orders', label: 'My Orders', icon: '📦' },
    { id: 'cart', label: 'Cart', icon: '🛒' }
  ];

  const navItems = isMainAdmin ? mainAdminNav : userAdminNav;

  // Render Login Screen
  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          <div className="text-center mb-10">
            <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-black mb-4">
              <span className="text-3xl font-bold tracking-tighter">H</span>
            </div>
            <h1 className="text-4xl font-semibold tracking-tight text-white">Harry Store</h1>
            <p className="text-zinc-400 mt-2">Admin Control Panel</p>
          </div>

          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8">
            <form onSubmit={handleLogin} className="space-y-5">
              <div>
                <label className="block text-sm text-zinc-400 mb-2">Email Address</label>
                <input
                  type="email"
                  value={loginForm.email}
                  onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl px-4 py-3 text-white placeholder:text-zinc-500 focus:outline-none focus:border-white"
                  placeholder="mainadmin@harry.store"
                  required
                />
              </div>
              <div>
                <label className="block text-sm text-zinc-400 mb-2">Password</label>
                <input
                  type="password"
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl px-4 py-3 text-white placeholder:text-zinc-500 focus:outline-none focus:border-white"
                  placeholder="••••••••"
                  required
                />
              </div>
              {loginError && <p className="text-red-400 text-sm">{loginError}</p>}
              <button
                type="submit"
                className="w-full bg-white hover:bg-zinc-100 text-black font-medium py-3.5 rounded-2xl transition-all active:scale-[0.985]"
              >
                Sign in to Admin Panel
              </button>
            </form>

            <div className="mt-8 pt-6 border-t border-zinc-800 text-xs text-zinc-500">
              <div>Demo Credentials:</div>
              <div className="mt-2 space-y-1 font-mono text-[10px]">
                <div>Main Admin: mainadmin@harry.store / admin123</div>
                <div>User Admin: useradmin@harry.store / user123</div>
              </div>
            </div>
          </div>
          <div className="text-center mt-8 text-zinc-600 text-xs">Secure • Role-Based • Enterprise Ready</div>
        </div>
      </div>
    );
  }

  // Main Admin Panel
  return (
    <div className="min-h-screen bg-zinc-950 text-white flex">
      {/* Sidebar */}
      <div className="w-72 bg-zinc-900 border-r border-zinc-800 flex flex-col">
        <div className="p-8 border-b border-zinc-800">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-2xl bg-white flex items-center justify-center text-black">
              <span className="font-bold text-xl tracking-[-1.5px]">H</span>
            </div>
            <div>
              <div className="font-semibold tracking-tight">Harry Store</div>
              <div className="text-xs text-zinc-500">Admin Console</div>
            </div>
          </div>
        </div>

        <div className="px-4 py-6 flex-1">
          <div className="px-4 text-xs tracking-widest text-zinc-500 mb-3 font-medium">NAVIGATION</div>
          {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex items-center gap-3 w-full px-4 py-[13px] text-sm rounded-2xl mb-1 transition-all ${activeTab === item.id ? 'bg-white text-black font-medium' : 'hover:bg-zinc-800 text-zinc-300'}`}
            >
              <span className="text-xl w-5">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </div>

        {/* User Info */}
        <div className="p-6 border-t border-zinc-800">
          <div className="flex items-center gap-3 px-3">
            <div className="h-9 w-9 bg-zinc-700 rounded-full flex items-center justify-center text-xs font-medium">{currentUser?.avatar}</div>
            <div className="flex-1 min-w-0">
              <div className="font-medium text-sm truncate">{currentUser?.name}</div>
              <div className="text-xs text-emerald-400">{isMainAdmin ? 'MAIN ADMIN' : 'USER ADMIN'}</div>
            </div>
            <button onClick={handleLogout} className="text-xs text-zinc-400 hover:text-white">Logout</button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col">
        {/* Top Header */}
        <div className="h-20 border-b border-zinc-800 flex items-center justify-between px-8 bg-zinc-950">
          <div>
            <div className="font-semibold text-2xl tracking-[-0.5px]">
              {navItems.find(n => n.id === activeTab)?.label}
            </div>
            <div className="text-xs text-zinc-500">Harry Store Control Panel • {new Date().getFullYear()}</div>
          </div>
          <div className="flex items-center gap-3">
            <div className="px-4 py-1.5 bg-zinc-900 rounded-full text-xs border border-zinc-800 flex items-center gap-2">
              <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse"></div>
              Live
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 p-8 overflow-auto">
          {/* DASHBOARD */}
          {activeTab === 'dashboard' && (
            <div>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-3xl">
                  <div className="text-xs text-zinc-400">TOTAL REVENUE</div>
                  <div className="text-4xl font-semibold mt-3 tracking-tight">${totalRevenue}</div>
                </div>
                <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-3xl">
                  <div className="text-xs text-zinc-400">ORDERS</div>
                  <div className="text-4xl font-semibold mt-3 tracking-tight">{totalOrders}</div>
                </div>
                <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-3xl">
                  <div className="text-xs text-zinc-400">PRODUCTS</div>
                  <div className="text-4xl font-semibold mt-3 tracking-tight">{totalProducts}</div>
                </div>
                <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-3xl">
                  <div className="text-xs text-zinc-400">LOW STOCK</div>
                  <div className="text-4xl font-semibold mt-3 tracking-tight text-amber-400">{lowStock}</div>
                </div>
              </div>

              <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8">
                <div className="font-medium mb-4">Recent Activity</div>
                <div className="text-sm text-zinc-400">Welcome to the Harry Store Admin. All systems operational.</div>
              </div>
            </div>
          )}

          {/* PRODUCTS - Main Admin */}
          {activeTab === 'products' && isMainAdmin && (
            <div>
              <div className="flex justify-between mb-6 items-center">
                <div></div>
                <button onClick={() => setShowAddProduct(true)} className="bg-white hover:bg-zinc-200 transition px-6 py-2.5 text-sm font-medium rounded-2xl text-black">+ Add Product</button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {products.map(product => (
                  <div key={product.id} className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6">
                    <div className="text-6xl mb-6">{product.image}</div>
                    <div className="font-semibold text-xl">{product.name}</div>
                    <div className="text-emerald-400 text-2xl mt-1">${product.price}</div>
                    <div className="flex justify-between text-sm mt-4 text-zinc-400">
                      <div>{product.category} • Stock: {product.stock}</div>
                    </div>
                    <div className="flex gap-3 mt-6">
                      <button onClick={() => setShowEditProduct(product)} className="flex-1 bg-zinc-800 py-2 rounded-2xl text-sm hover:bg-zinc-700">Edit</button>
                      <button onClick={() => deleteProduct(product.id)} className="flex-1 bg-red-950 text-red-400 py-2 rounded-2xl text-sm hover:bg-red-900">Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* CATEGORIES - Main Admin */}
          {activeTab === 'categories' && isMainAdmin && (
            <div className="max-w-xl">
              <div className="text-xl font-semibold mb-4">Product Categories</div>
              <div className="space-y-2">
                {['Apparel','Accessories','Footwear','Bags'].map(cat => (
                  <div key={cat} className="bg-zinc-900 px-6 py-4 rounded-2xl border border-zinc-800 flex justify-between">
                    {cat} <span className="text-zinc-400 text-sm">Active</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* USERS - Main Admin */}
          {activeTab === 'users' && isMainAdmin && (
            <div>
              <div className="font-medium mb-5">Registered Admins &amp; Users</div>
              <div className="bg-zinc-900 rounded-3xl overflow-hidden border border-zinc-800">
                {users.map(u => (
                  <div key={u.id} className="flex items-center gap-4 px-8 py-5 border-b border-zinc-800 last:border-none">
                    <div className="h-9 w-9 rounded-full bg-zinc-700 flex items-center justify-center text-xs">{u.avatar}</div>
                    <div className="flex-1">
                      <div>{u.name}</div>
                      <div className="text-sm text-zinc-400">{u.email}</div>
                    </div>
                    <div className="text-xs px-4 py-1 rounded-full bg-zinc-800 font-medium uppercase tracking-wider">{u.role}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ORDERS */}
          {activeTab === 'orders' && (
            <div className="space-y-4">
              {orders.filter(o => isMainAdmin || o.userId === currentUser?.id).map(order => (
                <div key={order.id} className="bg-zinc-900 border border-zinc-800 rounded-3xl px-8 py-6 flex justify-between items-center">
                  <div>
                    <div className="font-medium">Order #{order.id}</div>
                    <div className="text-xs text-zinc-400 mt-0.5">{order.date} • ${order.total}</div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className={`text-xs px-5 py-1 rounded-full ${order.status === 'Delivered' ? 'bg-emerald-900 text-emerald-400' : order.status === 'Shipped' ? 'bg-blue-900 text-blue-400' : 'bg-amber-900 text-amber-400'}`}>{order.status}</div>
                    {isMainAdmin && (
                      <select value={order.status} onChange={(e) => updateOrderStatus(order.id, e.target.value as any)} className="bg-zinc-800 text-sm px-4 py-2 rounded-2xl border border-zinc-700">
                        <option>Pending</option><option>Shipped</option><option>Delivered</option>
                      </select>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* SETTINGS - Main Admin */}
          {activeTab === 'settings' && isMainAdmin && (
            <div className="max-w-md space-y-6">
              <div>
                <label className="text-xs text-zinc-400">STORE NAME</label>
                <input value={settings.storeName} onChange={e => setSettings({...settings, storeName: e.target.value})} className="mt-1.5 block w-full bg-zinc-900 px-5 py-3 border border-zinc-700 rounded-2xl" />
              </div>
              <div>
                <label className="text-xs text-zinc-400">CURRENCY</label>
                <input value={settings.currency} onChange={e => setSettings({...settings, currency: e.target.value})} className="mt-1.5 block w-full bg-zinc-900 px-5 py-3 border border-zinc-700 rounded-2xl" />
              </div>
              <div className="pt-4 text-xs text-zinc-500">All changes are saved automatically.</div>
            </div>
          )}

          {/* USER ADMIN: Profile */}
          {activeTab === 'profile' && !isMainAdmin && (
            <div className="max-w-md bg-zinc-900 border border-zinc-800 p-9 rounded-3xl">
              <div className="font-semibold text-2xl mb-1 tracking-tight">{currentUser?.name}</div>
              <div className="text-emerald-400 text-sm tracking-[1px] mb-8">STUDENT ADMIN</div>
              <button onClick={() => setShowProfileEdit(true)} className="w-full py-3 bg-white text-black rounded-2xl font-medium">Edit Profile</button>
            </div>
          )}

          {/* CART */}
          {activeTab === 'cart' && !isMainAdmin && (
            <div>
              <div className="max-w-xl">
                {cart.length === 0 ? (
                  <div className="bg-zinc-900 border border-zinc-800 p-12 text-center rounded-3xl">Your cart is empty. Browse products below.</div>
                ) : (
                  <>
                    {cart.map(item => (
                      <div key={item.productId} className="flex justify-between px-7 py-5 border-b border-zinc-800 bg-zinc-900 rounded-3xl mb-3 items-center">
                        <div>{item.name} × {item.qty}</div>
                        <div className="flex gap-6 items-center">
                          <div>${item.price * item.qty}</div>
                          <button onClick={() => removeFromCart(item.productId)} className="text-red-400">Remove</button>
                        </div>
                      </div>
                    ))}
                    <button onClick={checkoutCart} className="mt-6 bg-white text-black px-9 py-3.5 text-sm font-medium rounded-2xl w-full">CHECKOUT • ${cart.reduce((s,i) => s + i.price*i.qty,0)}</button>
                  </>
                )}
              </div>
              <div className="mt-12">
                <div className="font-medium mb-4">Quick Add to Cart</div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {products.map(p => (
                    <button onClick={() => addToCart(p)} key={p.id} className="bg-zinc-900 hover:bg-zinc-800 transition p-5 border border-zinc-800 rounded-3xl text-left">
                      <div className="text-4xl mb-4">{p.image}</div>
                      <div className="text-sm font-medium">{p.name}</div>
                      <div className="text-xs text-emerald-400 mt-px">${p.price}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <footer className="px-8 py-5 border-t border-zinc-800 text-xs flex items-center justify-between text-zinc-400">
          <div>© Harry Store Admin Platform. All rights reserved.</div>
          <div className="flex gap-4">
            {['Twitter', 'Instagram', 'LinkedIn', 'GitHub'].map(s => (
              <a href="#" key={s} className="hover:text-white transition-colors">{s}</a>
            ))}
          </div>
        </footer>
      </div>

      {/* Add Product Modal (Main Admin) */}
      {showAddProduct && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center">
          <div className="bg-zinc-900 w-full max-w-md p-8 rounded-3xl border border-zinc-700">
            <div className="font-semibold mb-6 text-xl">Add New Product</div>
            <form onSubmit={(e) => {
              e.preventDefault();
              const form = e.target as HTMLFormElement;
              addProduct({
                name: (form[0] as HTMLInputElement).value,
                price: parseInt((form[1] as HTMLInputElement).value),
                category: (form[2] as HTMLInputElement).value,
                stock: parseInt((form[3] as HTMLInputElement).value),
                image: (form[4] as HTMLInputElement).value
              });
            }}>
              <input placeholder="Product Name" className="w-full mb-3 bg-zinc-950 px-5 py-3 rounded-2xl border border-zinc-700" required />
              <input type="number" placeholder="Price" className="w-full mb-3 bg-zinc-950 px-5 py-3 rounded-2xl border border-zinc-700" required />
              <input placeholder="Category" className="w-full mb-3 bg-zinc-950 px-5 py-3 rounded-2xl border border-zinc-700" required />
              <input type="number" placeholder="Stock" className="w-full mb-3 bg-zinc-950 px-5 py-3 rounded-2xl border border-zinc-700" required />
              <input placeholder="Emoji Icon" className="w-full mb-6 bg-zinc-950 px-5 py-3 rounded-2xl border border-zinc-700" defaultValue="📦" required />
              <div className="flex gap-3">
                <button type="button" onClick={() => setShowAddProduct(false)} className="flex-1 py-3 rounded-2xl bg-zinc-800">Cancel</button>
                <button type="submit" className="flex-1 py-3 rounded-2xl bg-white text-black font-medium">Add Product</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Product Modal */}
      {showEditProduct && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center">
          <div className="bg-zinc-900 w-full max-w-md p-8 rounded-3xl border border-zinc-700">
            <div className="font-semibold mb-6 text-xl">Edit Product</div>
            <form onSubmit={(e) => {
              e.preventDefault();
              const form = e.target as HTMLFormElement;
              updateProduct({
                ...showEditProduct,
                name: (form[0] as HTMLInputElement).value,
                price: parseInt((form[1] as HTMLInputElement).value),
                category: (form[2] as HTMLInputElement).value,
                stock: parseInt((form[3] as HTMLInputElement).value)
              });
            }}>
              <input defaultValue={showEditProduct.name} className="w-full mb-3 bg-zinc-950 px-5 py-3 rounded-2xl border border-zinc-700" required />
              <input type="number" defaultValue={showEditProduct.price} className="w-full mb-3 bg-zinc-950 px-5 py-3 rounded-2xl border border-zinc-700" required />
              <input defaultValue={showEditProduct.category} className="w-full mb-3 bg-zinc-950 px-5 py-3 rounded-2xl border border-zinc-700" required />
              <input type="number" defaultValue={showEditProduct.stock} className="w-full mb-6 bg-zinc-950 px-5 py-3 rounded-2xl border border-zinc-700" required />
              <div className="flex gap-3">
                <button type="button" onClick={() => setShowEditProduct(null)} className="flex-1 py-3 rounded-2xl bg-zinc-800">Cancel</button>
                <button type="submit" className="flex-1 py-3 rounded-2xl bg-white text-black font-medium">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Profile Edit */}
      {showProfileEdit && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center">
          <div className="bg-zinc-900 w-full max-w-sm p-8 rounded-3xl border border-zinc-700 text-center">
            <div className="font-medium mb-4">Update Profile</div>
            <input className="block w-full px-5 py-3 bg-zinc-950 border border-zinc-700 rounded-2xl mb-4" defaultValue={currentUser?.name} />
            <button onClick={() => setShowProfileEdit(false)} className="w-full bg-white text-black py-3 rounded-2xl">Save &amp; Close</button>
          </div>
        </div>
      )}

      {/* WhatsApp Support Button */}
      <a href="https://wa.me/923286503324" target="_blank" className="fixed bottom-8 right-8 bg-emerald-600 hover:bg-emerald-500 flex items-center gap-3 px-6 py-4 rounded-3xl text-sm shadow-xl z-50 transition-all active:scale-95">
        <span>💬</span>
        <span>WhatsApp Support</span>
      </a>
    </div>
  );
}
