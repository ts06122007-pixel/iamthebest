import React, { useState, useMemo, createContext, useContext, useEffect } from 'react';
import { 
  ShoppingBag, ChefHat, Truck, MapPin, QrCode, CheckCircle, 
  Clock, User, Store, ArrowRight, Ban, Moon, 
  Plus, LogIn, LogOut, UtensilsCrossed, Image as ImageIcon,
  LayoutGrid, List as ListIcon, Map, Coffee
} from 'lucide-react';

// ==========================================
// 1. MOCK DATABASE & GLOBAL CONTEXT
// ==========================================
const MOCK_USERS = [
  { id: 'U_SV1', phone: '0901', name: 'Nam Sinh Viên', role: 'STUDENT' },
  { id: 'U_SHOP1', phone: '0902', name: 'Cô Ba Cơm Thố', role: 'SHOP', shopId: 'S_1' },
  { id: 'U_SHIP1', phone: '0903', name: 'Hải Shipper', role: 'SHIPPER' }
];

const MOCK_SHOPS = [
  { id: 'S_1', ownerId: 'U_SHOP1', name: 'Cơm Thố Cô Ba', isOpen: true, isNight: false, tags: ['Cơm', 'Ăn đêm'] },
  { id: 'S_2', ownerId: 'U_SHOP2', name: 'Bún Cá Cay', isOpen: true, isNight: false, tags: ['Bún/Phở'] }
];

const MOCK_ITEMS = [
  { id: 'I_1', shopId: 'S_1', name: 'Cơm Thố Xá Xíu', price: 35000, category: 'Cơm', isAvailable: true, photoUrl: 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=200&q=80' },
  { id: 'I_2', shopId: 'S_1', name: 'Cơm Gà Xối Mỡ', price: 35000, category: 'Cơm', isAvailable: true, photoUrl: 'https://images.unsplash.com/photo-1598514982205-f36b96d1e8d4?auto=format&fit=crop&w=200&q=80' },
  { id: 'I_3', shopId: 'S_2', name: 'Bún Cá Cay Hải Phòng', price: 40000, category: 'Bún/Phở', isAvailable: true, photoUrl: 'https://images.unsplash.com/photo-1582878826629-29b7ad1cb438?auto=format&fit=crop&w=200&q=80' }
];

const DELIVERY_POINTS = ['Cổng trường', 'Sân xà', 'Sân lái', 'Sảnh Dom F', 'Ghim tự do'];

const AppContext = createContext();

function AppProvider({ children }) {
  const [users, setUsers] = useState(MOCK_USERS);
  const [currentUser, setCurrentUser] = useState(null);
  const [shops, setShops] = useState(MOCK_SHOPS);
  const [menuItems, setMenuItems] = useState(MOCK_ITEMS);
  const [orders, setOrders] = useState([]);
  
  // Auth Actions
  const login = (phone) => {
    const user = users.find(u => u.phone === phone);
    if (user) setCurrentUser(user);
    return user;
  };

  const logout = () => setCurrentUser(null);

  const register = (data) => {
    const newUser = { id: `U_${Date.now()}`, phone: data.phone, name: data.name, role: data.role };
    if (data.role === 'SHOP') {
      const newShopId = `S_${Date.now()}`;
      newUser.shopId = newShopId;
      setShops(prev => [...prev, { id: newShopId, ownerId: newUser.id, name: data.shopName, isOpen: true, isNight: false, tags: [] }]);
    }
    setUsers(prev => [...prev, newUser]);
    setCurrentUser(newUser);
  };

  // Data Actions
  const addOrder = (order) => setOrders(prev => [{ ...order, id: `ORD${Date.now()}`, createdAt: Date.now() }, ...prev]);
  const updateOrder = (id, updates) => setOrders(prev => prev.map(o => o.id === id ? { ...o, ...updates } : o));
  const updateShop = (id, updates) => setShops(prev => prev.map(s => s.id === id ? { ...s, ...updates } : s));
  const addMenuItem = (item) => setMenuItems(prev => [{ ...item, id: `ITM${Date.now()}`, isAvailable: true }, ...prev]);
  const toggleMenuItem = (id) => setMenuItems(prev => prev.map(i => i.id === id ? { ...i, isAvailable: !i.isAvailable } : i));
  const deleteMenuItem = (id) => setMenuItems(prev => prev.filter(i => i.id !== id));

  return (
    <AppContext.Provider value={{
      users, currentUser, shops, menuItems, orders, DELIVERY_POINTS,
      login, logout, register,
      addOrder, updateOrder, updateShop, addMenuItem, toggleMenuItem, deleteMenuItem
    }}>
      {children}
    </AppContext.Provider>
  );
}

const formatVND = (num) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(num);

// ==========================================
// 2. MAIN APP COMPONENT
// ==========================================
export default function App() {
  return (
    <AppProvider>
      <MainLayout />
    </AppProvider>
  );
}

function MainLayout() {
  const { currentUser, logout } = useContext(AppContext);

  if (!currentUser) {
    return <AuthScreen />;
  }

  const headerConfig = {
    STUDENT: { title: 'UniFood', color: 'bg-orange-500', icon: <User className="w-5 h-5" /> },
    SHOP: { title: 'Quản Lý Quán', color: 'bg-red-600', icon: <Store className="w-5 h-5" /> },
    SHIPPER: { title: 'Tài xế UniFood', color: 'bg-blue-600', icon: <Truck className="w-5 h-5" /> }
  };

  const config = headerConfig[currentUser.role];

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center font-sans text-gray-800">
      <div className="w-full max-w-md bg-white min-h-screen shadow-2xl flex flex-col relative overflow-hidden">
        
        {/* Sticky Header */}
        <header className={`${config.color} text-white p-4 flex justify-between items-center sticky top-0 z-50 shadow-md`}>
          <div className="flex items-center gap-2 font-bold text-lg">
            {config.icon}
            <h1>{config.title}</h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs opacity-90 truncate max-w-[100px]">{currentUser.name}</span>
            <button onClick={logout} className="p-1.5 bg-black/20 hover:bg-black/30 rounded-full transition-colors">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto bg-gray-50/50 relative">
          {currentUser.role === 'STUDENT' && <StudentView />}
          {currentUser.role === 'SHOP' && <ShopView />}
          {currentUser.role === 'SHIPPER' && <ShipperView />}
        </main>
      </div>
    </div>
  );
}

// ==========================================
// 3. AUTH SCREEN (LOGIN / REGISTER)
// ==========================================
function AuthScreen() {
  const { login, register } = useContext(AppContext);
  const [isLogin, setIsLogin] = useState(true);
  
  // Form State
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState('STUDENT'); // STUDENT | SHOP | SHIPPER
  const [shopName, setShopName] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (isLogin) {
      if (!login(phone)) setError('Không tìm thấy số điện thoại này!');
    } else {
      if (!phone || !name) return setError('Vui lòng điền đủ thông tin!');
      if (role === 'SHOP' && !shopName) return setError('Vui lòng nhập tên quán!');
      register({ phone, name, role, shopName });
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-xl overflow-hidden flex flex-col">
        {/* Banner */}
        <div className="p-8 text-center bg-gradient-to-br from-orange-400 to-red-500 text-white">
          <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
            <UtensilsCrossed className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-black mb-1">UniFood</h1>
          <p className="text-orange-100 text-sm">Giao đồ ăn nội khu siêu tốc</p>
        </div>
        
        <div className="p-6 flex-1">
          {/* Tabs */}
          <div className="flex bg-gray-100 p-1 rounded-xl mb-6">
            <button onClick={() => { setIsLogin(true); setError(''); }} className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${isLogin ? 'bg-white shadow text-orange-600' : 'text-gray-500'}`}>Đăng nhập</button>
            <button onClick={() => { setIsLogin(false); setError(''); }} className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${!isLogin ? 'bg-white shadow text-orange-600' : 'text-gray-500'}`}>Đăng ký mới</button>
          </div>

          {error && <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-200 text-center font-medium">{error}</div>}

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">Họ và Tên</label>
                <input required value={name} onChange={e=>setName(e.target.value)} type="text" className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:border-orange-500 focus:bg-white transition-all" placeholder="VD: Nguyễn Văn A" />
              </div>
            )}
            
            <div>
              <label className="block text-xs font-bold text-gray-500 mb-1">Số điện thoại</label>
              <input required value={phone} onChange={e=>setPhone(e.target.value)} type="tel" className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:border-orange-500 focus:bg-white transition-all" placeholder="Nhập SĐT của bạn" />
            </div>

            {!isLogin && (
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-2">Bạn là ai?</label>
                <div className="grid grid-cols-3 gap-2">
                  <button type="button" onClick={() => setRole('STUDENT')} className={`p-2 border rounded-xl flex flex-col items-center gap-1 transition-all ${role==='STUDENT' ? 'border-orange-500 bg-orange-50 text-orange-700' : 'border-gray-200 text-gray-500'}`}><User className="w-5 h-5"/><span className="text-xs font-bold">Sinh viên</span></button>
                  <button type="button" onClick={() => setRole('SHOP')} className={`p-2 border rounded-xl flex flex-col items-center gap-1 transition-all ${role==='SHOP' ? 'border-orange-500 bg-orange-50 text-orange-700' : 'border-gray-200 text-gray-500'}`}><Store className="w-5 h-5"/><span className="text-xs font-bold">Chủ quán</span></button>
                  <button type="button" onClick={() => setRole('SHIPPER')} className={`p-2 border rounded-xl flex flex-col items-center gap-1 transition-all ${role==='SHIPPER' ? 'border-orange-500 bg-orange-50 text-orange-700' : 'border-gray-200 text-gray-500'}`}><Truck className="w-5 h-5"/><span className="text-xs font-bold">Shipper</span></button>
                </div>
              </div>
            )}

            {!isLogin && role === 'SHOP' && (
              <div className="animate-fade-in-up">
                <label className="block text-xs font-bold text-gray-500 mb-1">Tên quán ăn của bạn</label>
                <input required value={shopName} onChange={e=>setShopName(e.target.value)} type="text" className="w-full p-3 bg-red-50 border border-red-200 rounded-xl outline-none focus:border-red-500 focus:bg-white transition-all" placeholder="VD: Cơm Gà Dom F" />
              </div>
            )}

            <button type="submit" className="w-full bg-gray-900 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 mt-6 hover:bg-gray-800 transition-colors">
              <LogIn className="w-5 h-5" />
              {isLogin ? 'Đăng Nhập' : 'Tạo Tài Khoản'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 4. STUDENT VIEW (ADVANCED FILTERS)
// ==========================================
function StudentView() {
  const { currentUser, shops, menuItems, orders, DELIVERY_POINTS, addOrder, updateOrder } = useContext(AppContext);
  
  const [viewMode, setViewMode] = useState('BY_CATEGORY'); // BY_SHOP | BY_CATEGORY | NIGHT
  const [activeCategory, setActiveCategory] = useState('Tất cả');
  const [cart, setCart] = useState([]);
  const [showCheckout, setShowCheckout] = useState(false);
  const [selectedPoint, setSelectedPoint] = useState('');

  const activeOrders = orders.filter(o => o.userId === currentUser.id && o.status !== 'COMPLETED');

  // Lấy danh sách category duy nhất
  const categories = useMemo(() => ['Tất cả', ...new Set(menuItems.map(i => i.category))], [menuItems]);

  const addToCart = (item, shop) => {
    if (cart.length > 0 && cart[0].shopId !== shop.id) {
      alert(`Giỏ hàng đang có đồ của quán "${cart[0].shopName}". Bạn chỉ được đặt 1 quán trong 1 đơn để shipper dễ gom đồ!`);
      return;
    }
    const existing = cart.find(c => c.id === item.id);
    if (existing) {
      setCart(cart.map(c => c.id === item.id ? { ...c, qty: c.qty + 1 } : c));
    } else {
      setCart([...cart, { ...item, qty: 1, shopName: shop.name }]);
    }
  };

  const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);

  useEffect(() => {
    if (cart.length === 0) setShowCheckout(false);
  }, [cart]);

  const updateCartQty = (item, delta) => {
    setCart(prev => prev.map(c => c.id === item.id ? { ...c, qty: c.qty + delta } : c).filter(c => c.qty > 0));
  };

  const handleCheckout = () => {
    if (!selectedPoint) return alert("Vui lòng chọn điểm giao hàng!");
    const newOrder = {
      userId: currentUser.id,
      shopId: cart[0].shopId,
      shopName: cart[0].shopName,
      items: cart,
      total: cartTotal,
      deliveryPoint: selectedPoint,
      status: 'PENDING',
      paymentStatus: 'UNPAID'
    };
    addOrder(newOrder);
    setCart([]);
    setShowCheckout(false);
  };

  return (
    <div className="pb-24">
      {/* Tracker đơn hàng */}
      {activeOrders.length > 0 && (
        <div className="p-4 bg-orange-50 mb-2 border-b border-orange-100 shadow-inner">
          <h2 className="font-bold text-orange-800 flex items-center gap-2 mb-3 text-sm">
            <Clock className="w-5 h-5" /> Trạng thái đơn của bạn
          </h2>
          <div className="space-y-3">
            {activeOrders.map(order => <StudentOrderCard key={order.id} order={order} updateOrder={updateOrder} />)}
          </div>
        </div>
      )}

      {/* Main Tabs Selection */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="flex p-2 gap-2">
          <button onClick={() => setViewMode('BY_CATEGORY')} className={`flex-1 flex flex-col items-center justify-center p-2 rounded-xl transition-all ${viewMode === 'BY_CATEGORY' ? 'bg-orange-50 text-orange-600 font-bold' : 'text-gray-500'}`}>
            <UtensilsCrossed className="w-5 h-5 mb-1" />
            <span className="text-[11px] uppercase tracking-wide">Theo Món</span>
          </button>
          <button onClick={() => setViewMode('BY_SHOP')} className={`flex-1 flex flex-col items-center justify-center p-2 rounded-xl transition-all ${viewMode === 'BY_SHOP' ? 'bg-orange-50 text-orange-600 font-bold' : 'text-gray-500'}`}>
            <Store className="w-5 h-5 mb-1" />
            <span className="text-[11px] uppercase tracking-wide">Theo Quán</span>
          </button>
          <button onClick={() => setViewMode('NIGHT')} className={`flex-1 flex flex-col items-center justify-center p-2 rounded-xl transition-all ${viewMode === 'NIGHT' ? 'bg-indigo-50 text-indigo-600 font-bold' : 'text-gray-500'}`}>
            <Moon className="w-5 h-5 mb-1" />
            <span className="text-[11px] uppercase tracking-wide">Ăn Đêm</span>
          </button>
        </div>
      </div>

      <div className="p-4 space-y-6">
        
        {/* VIEW 1: THEO MÓN (Hiển thị list item trộn lẫn, lọc theo category) */}
        {viewMode === 'BY_CATEGORY' && (
          <>
            <div className="flex gap-2 overflow-x-auto hide-scrollbar pb-2">
              {categories.map(cat => (
                <button 
                  key={cat} onClick={() => setActiveCategory(cat)}
                  className={`whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium transition-colors border ${activeCategory === cat ? 'bg-gray-900 text-white border-gray-900' : 'bg-white text-gray-600 border-gray-200'}`}
                >
                  {cat}
                </button>
              ))}
            </div>
            
            <div className="grid grid-cols-1 gap-4">
              {menuItems
                .filter(i => i.isAvailable && (activeCategory === 'Tất cả' || i.category === activeCategory))
                .filter(i => shops.find(s => s.id === i.shopId)?.isOpen) // Chỉ hiện món của quán đang mở
                .map(item => {
                  const shop = shops.find(s => s.id === item.shopId);
                  return (
                    <div key={item.id} className="bg-white rounded-xl shadow-sm border border-gray-100 flex overflow-hidden">
                      {/* Image Thumbnail */}
                      <div className="w-28 h-28 bg-gray-100 flex-shrink-0 relative">
                        {item.photoUrl ? (
                          <img src={item.photoUrl} alt={item.name} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-300"><ImageIcon className="w-8 h-8"/></div>
                        )}
                      </div>
                      <div className="p-3 flex flex-col justify-between flex-1">
                        <div>
                          <h4 className="font-bold text-gray-800 leading-tight">{item.name}</h4>
                          <p className="text-xs text-gray-500 mt-1 truncate">📍 {shop?.name}</p>
                        </div>
                        <div className="flex justify-between items-center mt-2">
                          <span className="font-bold text-orange-600 text-sm">{formatVND(item.price)}</span>
                          <button onClick={() => addToCart(item, shop)} className="bg-orange-100 text-orange-600 w-8 h-8 rounded-full flex items-center justify-center hover:bg-orange-200">
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
              })}
            </div>
          </>
        )}

        {/* VIEW 2 & 3: THEO QUÁN / ĂN ĐÊM */}
        {(viewMode === 'BY_SHOP' || viewMode === 'NIGHT') && (
          <div className="space-y-6">
            {shops
              .filter(s => viewMode === 'NIGHT' ? s.isNight : true)
              .map(shop => (
                <div key={shop.id} className={`bg-white rounded-2xl shadow-sm border overflow-hidden ${!shop.isOpen ? 'opacity-60' : 'border-gray-200'}`}>
                  <div className="p-4 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
                    <div>
                      <h3 className="font-bold text-lg text-gray-800">{shop.name}</h3>
                      <div className="flex gap-2 mt-1">
                        {!shop.isOpen && <span className="text-[10px] uppercase bg-red-100 text-red-600 px-2 py-0.5 rounded font-bold">Tạm nghỉ</span>}
                        {shop.isNight && <span className="text-[10px] uppercase bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded font-bold flex items-center gap-1"><Moon className="w-3 h-3"/> Ăn đêm</span>}
                      </div>
                    </div>
                  </div>
                  
                  <div className="divide-y divide-gray-100">
                    {menuItems.filter(i => i.shopId === shop.id && i.isAvailable).map(item => (
                      <div key={item.id} className="p-3 flex gap-3">
                         <div className="w-20 h-20 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                          {item.photoUrl ? <img src={item.photoUrl} className="w-full h-full object-cover" /> : <ImageIcon className="w-6 h-6 m-auto mt-7 text-gray-300"/>}
                        </div>
                        <div className="flex-1 flex flex-col justify-between">
                          <p className="font-medium text-gray-800 leading-tight">{item.name}</p>
                          <div className="flex justify-between items-center mt-2">
                            <span className="font-bold text-orange-600">{formatVND(item.price)}</span>
                            <button 
                              disabled={!shop.isOpen}
                              onClick={() => addToCart(item, shop)}
                              className="w-8 h-8 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center hover:bg-orange-200 disabled:opacity-50"
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
            ))}
          </div>
        )}
      </div>

      {/* Floating Cart Button */}
      {cart.length > 0 && !showCheckout && (
        <div className="fixed bottom-4 left-0 right-0 px-4 z-10 flex justify-center">
          <button onClick={() => setShowCheckout(true)} className="w-full max-w-md bg-gray-900 text-white p-4 rounded-2xl shadow-xl flex justify-between items-center animate-fade-in-up">
            <div className="flex items-center gap-3">
              <div className="relative">
                <ShoppingBag className="w-6 h-6" />
                <span className="absolute -top-2 -right-2 bg-orange-500 text-xs w-5 h-5 flex items-center justify-center rounded-full font-bold">{cart.reduce((a,b)=>a+b.qty,0)}</span>
              </div>
              <span className="font-medium">Xem giỏ hàng</span>
            </div>
            <span className="font-bold text-lg">{formatVND(cartTotal)}</span>
          </button>
        </div>
      )}

      {/* Checkout Modal */}
      {showCheckout && (
        <div className="fixed inset-0 z-50 bg-black/60 flex flex-col justify-end backdrop-blur-sm">
          <div className="bg-white w-full max-w-md mx-auto rounded-t-3xl p-6 shadow-2xl h-[85vh] flex flex-col animate-fade-in-up">
            <div className="flex justify-between items-center mb-6">
              <h2 className="font-bold text-xl">Xác nhận đơn hàng</h2>
              <button onClick={() => setShowCheckout(false)} className="bg-gray-100 text-gray-500 w-8 h-8 rounded-full flex justify-center items-center font-bold">&times;</button>
            </div>
            
            <div className="flex-1 overflow-y-auto space-y-6 hide-scrollbar pb-20">
              <div className="bg-gray-50 p-4 rounded-xl space-y-3 border border-gray-200">
                <div className="font-bold text-sm text-gray-500 pb-2 border-b border-gray-200">Quán: {cart[0]?.shopName}</div>
                {cart.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center text-sm">
                    <div className="flex items-center gap-3">
                       <div className="flex items-center bg-white border border-gray-200 rounded-lg overflow-hidden">
                          <button onClick={() => updateCartQty(item, -1)} className="w-7 h-7 flex items-center justify-center font-bold text-gray-600 hover:bg-gray-100 transition-colors">-</button>
                          <span className="w-6 text-center font-bold text-xs">{item.qty}</span>
                          <button onClick={() => updateCartQty(item, 1)} className="w-7 h-7 flex items-center justify-center font-bold text-gray-600 hover:bg-gray-100 transition-colors">+</button>
                       </div>
                       <span className="font-medium">{item.name}</span>
                    </div>
                    <span className="text-gray-600 font-medium">{formatVND(item.price * item.qty)}</span>
                  </div>
                ))}
                <div className="pt-3 border-t border-gray-200 flex justify-between font-black text-lg">
                  <span>Tổng cộng:</span>
                  <span className="text-orange-600">{formatVND(cartTotal)}</span>
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-800 mb-3 flex items-center gap-2">
                  <Map className="w-5 h-5 text-orange-500" /> Chọn điểm nhận cơm
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {DELIVERY_POINTS.map(pt => (
                    <button 
                      key={pt} onClick={() => setSelectedPoint(pt)}
                      className={`p-3 text-sm font-medium border rounded-xl flex flex-col items-center justify-center gap-1 transition-all ${selectedPoint === pt ? 'border-orange-500 bg-orange-50 text-orange-700 ring-1 ring-orange-500' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}
                    >
                      <MapPin className={`w-5 h-5 ${selectedPoint === pt ? 'text-orange-500' : 'text-gray-400'}`} />
                      {pt}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="absolute bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-100">
              <button 
                onClick={handleCheckout} disabled={!selectedPoint}
                className="w-full bg-orange-500 disabled:bg-gray-300 text-white font-bold py-4 rounded-2xl shadow-lg transition-all text-lg"
              >
                Đặt Đơn ({formatVND(cartTotal)})
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StudentOrderCard({ order, updateOrder }) {
  const isPaid = order.paymentStatus === 'PAID';

  const statusInfo = {
    PENDING: { label: 'Chờ quán nhận', color: 'bg-yellow-100 text-yellow-800 border-yellow-200' },
    COOKING: { label: 'Quán đang nấu', color: 'bg-orange-100 text-orange-800 border-orange-200' },
    READY: { label: 'Đang chờ Shipper', color: 'bg-blue-100 text-blue-800 border-blue-200' },
    DELIVERING: { label: 'Shipper đang giao', color: 'bg-indigo-100 text-indigo-800 border-indigo-200' },
    ARRIVED: { label: 'Shipper đã tới!', color: 'bg-green-100 text-green-800 border-green-300 animate-pulse ring-2 ring-green-400' },
    CANCELLED: { label: 'Đã hủy', color: 'bg-red-100 text-red-800 border-red-200' },
  };
  const curr = statusInfo[order.status] || statusInfo.PENDING;

  return (
    <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-200 relative overflow-hidden">
      <div className="flex justify-between items-start mb-3">
        <div>
          <p className="font-bold text-gray-800">{order.shopName}</p>
          <p className="text-xs text-gray-500 font-mono mt-0.5">#{order.id}</p>
        </div>
        <span className={`px-2.5 py-1 rounded text-[11px] font-bold border ${curr.color}`}>{curr.label}</span>
      </div>
      
      <div className="text-sm text-gray-600 mb-3 flex items-center gap-1.5">
        <MapPin className="w-4 h-4 text-gray-400"/>
        Giao đến: <span className="font-bold text-gray-800">{order.deliveryPoint}</span>
      </div>

      <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
        {order.status === 'CANCELLED' ? (
           <div className="text-center text-red-500 font-bold text-sm py-2">Đơn hàng đã bị hủy</div>
        ) : !isPaid ? (
          <div className="text-center">
            {order.qrCodeUrl ? (
              <div className="mb-3 animate-fade-in-up">
                 <p className="text-xs text-gray-600 font-bold mb-2">Quét mã QR để thanh toán cho quán:</p>
                 <img src={order.qrCodeUrl} alt="QR Thanh toán" className="w-32 h-32 mx-auto rounded-lg border-2 border-dashed border-gray-300 object-cover" />
              </div>
            ) : (
                 <p className="text-xs text-red-500 font-medium mb-2">Chưa trả tiền (Nếu quét mã, quán sẽ nhận đơn nhanh hơn)</p>
            )}
            <button onClick={() => updateOrder(order.id, { paymentStatus: 'PAID' })} className="w-full bg-[#0066CC] text-white text-sm font-bold py-2.5 rounded-lg flex items-center justify-center gap-2 mb-2">
              <QrCode className="w-4 h-4" /> Giả lập CK Ngân hàng
            </button>
            {order.status === 'PENDING' && (
              <button onClick={() => { if(window.confirm('Bạn chắc chắn muốn hủy đơn này?')) updateOrder(order.id, { status: 'CANCELLED' }) }} className="w-full bg-red-100 text-red-600 text-sm font-bold py-2.5 rounded-lg hover:bg-red-200 transition-colors">
                Hủy đơn hàng
              </button>
            )}
          </div>
        ) : order.status === 'ARRIVED' ? (
           <button onClick={() => updateOrder(order.id, { status: 'COMPLETED' })} className="w-full bg-green-500 text-white text-sm font-black py-3 rounded-lg flex items-center justify-center gap-2 shadow-lg hover:bg-green-600 transition-colors">
            <CheckCircle className="w-5 h-5" /> TÔI ĐÃ NHẬN ĐƯỢC CƠM
          </button>
        ) : (
          <div className="flex justify-center items-center gap-2 text-green-600 font-bold text-sm">
            <CheckCircle className="w-4 h-4" /> Đã chuyển khoản thành công
          </div>
        )}
      </div>
    </div>
  );
}

// ==========================================
// 5. SHOP OWNER VIEW (MENU & ORDERS)
// ==========================================
function ShopView() {
  const { currentUser, shops, menuItems, orders, updateShop, addMenuItem, toggleMenuItem, updateOrder, deleteMenuItem } = useContext(AppContext);
  const [tab, setTab] = useState('ORDERS'); // ORDERS | MENU

  // Auto-find shop for this owner
  const shop = shops.find(s => s.ownerId === currentUser.id);
  if (!shop) return <div className="p-8 text-center text-gray-500">Lỗi: Không tìm thấy dữ liệu quán.</div>;

  const shopOrders = orders.filter(o => o.shopId === shop.id && !['DELIVERING', 'ARRIVED', 'COMPLETED'].includes(o.status));
  const shopItems = menuItems.filter(i => i.shopId === shop.id);

  return (
    <div className="pb-20">
      {/* Settings Header */}
      <div className="bg-white p-4 shadow-sm z-10 sticky top-0 border-b border-gray-200">
        <h2 className="font-black text-xl text-gray-800 mb-3">{shop.name}</h2>
        <div className="flex gap-4">
          <label className="flex items-center gap-2 cursor-pointer bg-gray-50 px-3 py-2 rounded-lg border border-gray-200 flex-1 justify-center">
            <input type="checkbox" checked={shop.isOpen} onChange={() => updateShop(shop.id, { isOpen: !shop.isOpen })} className="w-4 h-4 accent-red-600" />
            <span className={`text-sm font-bold ${shop.isOpen ? 'text-green-600' : 'text-gray-400'}`}>{shop.isOpen ? 'Mở cửa' : 'Tạm nghỉ'}</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer bg-gray-50 px-3 py-2 rounded-lg border border-gray-200 flex-1 justify-center">
            <input type="checkbox" checked={shop.isNight} onChange={() => updateShop(shop.id, { isNight: !shop.isNight })} className="w-4 h-4 accent-indigo-600" />
            <span className={`text-sm font-bold ${shop.isNight ? 'text-indigo-600' : 'text-gray-400'}`}>Bán đêm 🌙</span>
          </label>
        </div>
      </div>

      <div className="flex bg-white border-b border-gray-200">
        <button onClick={() => setTab('ORDERS')} className={`flex-1 py-3 text-sm font-bold flex justify-center items-center gap-2 border-b-2 ${tab === 'ORDERS' ? 'border-red-600 text-red-600' : 'border-transparent text-gray-500'}`}>
          <ListIcon className="w-4 h-4"/> Đơn hàng {shopOrders.length > 0 && <span className="bg-red-600 text-white text-[10px] px-1.5 py-0.5 rounded-full">{shopOrders.length}</span>}
        </button>
        <button onClick={() => setTab('MENU')} className={`flex-1 py-3 text-sm font-bold flex justify-center items-center gap-2 border-b-2 ${tab === 'MENU' ? 'border-red-600 text-red-600' : 'border-transparent text-gray-500'}`}>
          <LayoutGrid className="w-4 h-4"/> Thực đơn
        </button>
      </div>

      <div className="p-4">
        {tab === 'ORDERS' ? (
          <div className="space-y-4">
            {shopOrders.length === 0 ? <p className="text-center text-gray-400 mt-10">Thảnh thơi, chưa có đơn nào.</p> : shopOrders.map(order => <ShopOrderCard key={order.id} order={order} updateOrder={updateOrder} />)}
          </div>
        ) : (
          <ShopMenuManager shopId={shop.id} items={shopItems} addMenuItem={addMenuItem} toggleMenuItem={toggleMenuItem} deleteMenuItem={deleteMenuItem} />
        )}
      </div>
    </div>
  );
}

function ShopMenuManager({ shopId, items, addMenuItem, toggleMenuItem, deleteMenuItem }) {
  const [newItem, setNewItem] = useState({ name: '', price: '', category: 'Cơm', photoUrl: '' });

  const handleAdd = (e) => {
    e.preventDefault();
    if (!newItem.name || !newItem.price) return;
    addMenuItem({ shopId, name: newItem.name, price: parseInt(newItem.price), category: newItem.category, photoUrl: newItem.photoUrl });
    setNewItem({ name: '', price: '', category: 'Cơm', photoUrl: '' });
  };

  return (
    <div className="space-y-6">
      {/* Thêm món Form */}
      <form onSubmit={handleAdd} className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
        <h3 className="font-bold text-gray-800 mb-3 text-sm">Thêm món mới vào Menu</h3>
        <div className="space-y-3">
          <input required type="text" placeholder="Tên món (VD: Cơm sườn trứng)" value={newItem.name} onChange={e => setNewItem({...newItem, name: e.target.value})} className="w-full p-2.5 text-sm border bg-gray-50 rounded-lg outline-none focus:border-red-500 focus:bg-white" />
          <div className="flex gap-2">
            <input required type="number" placeholder="Giá (VNĐ)" value={newItem.price} onChange={e => setNewItem({...newItem, price: e.target.value})} className="w-1/2 p-2.5 text-sm border bg-gray-50 rounded-lg outline-none focus:border-red-500 focus:bg-white" />
            <select value={newItem.category} onChange={e => setNewItem({...newItem, category: e.target.value})} className="w-1/2 p-2.5 text-sm border bg-gray-50 rounded-lg outline-none focus:border-red-500 focus:bg-white">
              <option value="Cơm">Cơm</option>
              <option value="Bún/Phở">Bún/Phở</option>
              <option value="Ăn vặt">Ăn vặt</option>
              <option value="Đồ uống">Đồ uống</option>
            </select>
          </div>
          <div>
            <div className="relative">
              <ImageIcon className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
              <input type="file" accept="image/*" onChange={(e) => {
                 const file = e.target.files[0];
                 if (file) {
                    const reader = new FileReader();
                    reader.onloadend = () => setNewItem({...newItem, photoUrl: reader.result});
                    reader.readAsDataURL(file);
                 }
              }} className="w-full p-1.5 pl-9 text-sm border bg-gray-50 rounded-lg outline-none focus:border-red-500 focus:bg-white file:mr-4 file:py-1 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-red-50 file:text-red-700 hover:file:bg-red-100" />
            </div>
            {newItem.photoUrl ? (
              <img src={newItem.photoUrl} alt="Preview" className="h-20 mt-2 rounded-lg object-cover border border-gray-200" />
            ) : (
              <p className="text-[10px] text-gray-400 mt-1 italic">Tải ảnh món ăn trực tiếp từ thiết bị của bạn</p>
            )}
          </div>
          <button type="submit" className="w-full bg-red-600 text-white font-bold py-3 rounded-lg text-sm hover:bg-red-700 transition-colors">Đăng Món Lên App</button>
        </div>
      </form>

      {/* Danh sách món */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <h3 className="font-bold text-gray-800 p-4 border-b border-gray-100 bg-gray-50 text-sm">Menu hiện tại của quán</h3>
        <div className="divide-y divide-gray-100">
          {items.map(item => (
            <div key={item.id} className={`p-4 flex gap-3 ${!item.isAvailable ? 'bg-gray-50 opacity-60' : ''}`}>
              <div className="w-16 h-16 bg-gray-200 rounded-lg overflow-hidden flex-shrink-0">
                 {item.photoUrl ? <img src={item.photoUrl} className="w-full h-full object-cover" /> : <ImageIcon className="w-6 h-6 m-auto mt-5 text-gray-400"/>}
              </div>
              <div className="flex-1">
                <div className="flex justify-between items-start">
                  <p className="font-bold text-gray-800 text-sm leading-tight">{item.name}</p>
                  <button onClick={() => deleteMenuItem(item.id)} className="text-gray-400 hover:text-red-500 text-xs px-1">&times;</button>
                </div>
                <p className="text-xs text-red-600 font-bold mt-1">{formatVND(item.price)}</p>
                <button 
                  onClick={() => toggleMenuItem(item.id)}
                  className={`mt-2 px-3 py-1 rounded text-[10px] font-bold uppercase transition-colors ${item.isAvailable ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-600'}`}
                >
                  {item.isAvailable ? 'Đang bán' : 'Hết hàng'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ShopOrderCard({ order, updateOrder }) {
  const isPaid = order.paymentStatus === 'PAID';
  const [uploadingQr, setUploadingQr] = useState(false);
  const [qrUrl, setQrUrl] = useState('');

  const handleQrUpload = (e) => {
     const file = e.target.files[0];
     if (file) {
        const reader = new FileReader();
        reader.onloadend = () => setQrUrl(reader.result);
        reader.readAsDataURL(file);
     }
  };

  const confirmAccept = () => {
     updateOrder(order.id, { status: 'COOKING', qrCodeUrl: qrUrl });
     setUploadingQr(false);
  };

  if (order.status === 'CANCELLED') return null;

  return (
    <div className={`bg-white rounded-xl shadow-sm border overflow-hidden ${order.status === 'PENDING' ? 'border-yellow-400 ring-2 ring-yellow-100' : 'border-gray-200'}`}>
      <div className="p-3 bg-gray-50 border-b border-gray-100 flex justify-between items-center">
        <div>
          <span className="bg-gray-800 text-white text-xs font-bold px-2 py-1 rounded-md">{order.deliveryPoint}</span>
          <span className="text-xs text-gray-500 font-mono ml-2">#{order.id.slice(-4)}</span>
        </div>
        <span className="font-black text-gray-900">{formatVND(order.total)}</span>
      </div>

      <div className={`px-3 py-2 text-xs font-bold flex items-center justify-between ${isPaid ? 'bg-green-100 text-green-700' : 'bg-red-50 text-red-600'}`}>
        <div className="flex items-center gap-1.5">
          {isPaid ? <CheckCircle className="w-4 h-4" /> : <Ban className="w-4 h-4" />}
          {isPaid ? 'TING TING! ĐÃ NHẬN TIỀN' : 'CHƯA TRẢ (THU HỘ)'}
        </div>
        {!isPaid && <button onClick={() => updateOrder(order.id, { paymentStatus: 'PAID' })} className="underline text-[10px]">Xác nhận thu ngoài</button>}
      </div>

      <div className="p-4">
        <ul className="text-sm font-medium text-gray-800 mb-4 space-y-1">
          {order.items.map((item, idx) => (
            <li key={idx}><span className="text-red-600 mr-2 font-black">{item.qty}x</span> {item.name}</li>
          ))}
        </ul>

        {order.status === 'PENDING' && !uploadingQr && (
          <button onClick={() => setUploadingQr(true)} className="w-full bg-yellow-500 hover:bg-yellow-600 text-white font-black py-3 rounded-lg flex justify-center items-center gap-2 transition-colors">
            <ChefHat className="w-5 h-5" /> NHẬN ĐƠN & BẮT ĐẦU NẤU
          </button>
        )}

        {order.status === 'PENDING' && uploadingQr && (
          <div className="bg-yellow-50 p-3 rounded-lg border border-yellow-200 animate-fade-in-up">
            <p className="text-xs font-bold text-yellow-800 mb-2">Tải lên mã QR nhận tiền ({formatVND(order.total)}) để khách quét (Tùy chọn)</p>
            <input type="file" accept="image/*" onChange={handleQrUpload} className="w-full text-xs mb-2 file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:text-xs file:font-semibold file:bg-yellow-100 file:text-yellow-700 hover:file:bg-yellow-200" />
            {qrUrl && <img src={qrUrl} alt="QR" className="w-24 h-24 mb-3 rounded border border-yellow-300 object-cover" />}
            <div className="flex gap-2">
               <button onClick={confirmAccept} className="flex-1 bg-yellow-500 text-white text-xs font-bold py-2 rounded hover:bg-yellow-600">Xong, Bắt đầu nấu</button>
               <button onClick={() => {setUploadingQr(false); setQrUrl('');}} className="px-3 bg-gray-300 text-gray-700 text-xs font-bold rounded hover:bg-gray-400">Hủy</button>
            </div>
          </div>
        )}
        
        {order.status === 'COOKING' && (
          <button onClick={() => updateOrder(order.id, { status: 'READY' })} className="w-full bg-green-500 hover:bg-green-600 text-white font-black py-3 rounded-lg flex justify-center items-center gap-2 transition-colors">
            <CheckCircle className="w-5 h-5" /> NẤU XONG - BÁO SHIPPER LẤY
          </button>
        )}
        {order.status === 'READY' && (
          <div className="text-center text-sm font-bold text-blue-600 py-3 border border-blue-200 bg-blue-50 rounded-lg animate-pulse">
            Đang báo động cho Shipper cắm chốt...
          </div>
        )}
      </div>
    </div>
  );
}

// ==========================================
// 6. SHIPPER VIEW (CẮM CHỐT)
// ==========================================
function ShipperView() {
  const { shops, orders, updateOrder } = useContext(AppContext);
  const [stationedShopId, setStationedShopId] = useState(shops[0]?.id || '');

  const stationedShop = shops.find(s => s.id === stationedShopId);
  const availableOrders = orders.filter(o => o.shopId === stationedShopId && o.status === 'READY');
  const myDeliveries = orders.filter(o => ['DELIVERING', 'ARRIVED'].includes(o.status));

  // Nhóm các đơn READY theo điểm giao để Shipper bốc 1 phát đi luôn
  const groupedOrders = availableOrders.reduce((acc, order) => {
    if (!acc[order.deliveryPoint]) acc[order.deliveryPoint] = [];
    acc[order.deliveryPoint].push(order);
    return acc;
  }, {});

  return (
    <div className="pb-20">
      {/* Camp Selection */}
      <div className="bg-white p-4 shadow-sm z-10 sticky top-0 border-b border-gray-200">
        <label className="text-xs text-gray-500 font-bold mb-2 block">📍 Quán bạn đang cắm chốt chờ đơn:</label>
        <select 
          value={stationedShopId} onChange={(e) => setStationedShopId(e.target.value)}
          className="w-full bg-blue-50 border border-blue-200 text-blue-800 rounded-lg p-3 font-black outline-none"
        >
          {shops.map(s => <option key={s.id} value={s.id}>{s.name} {s.isOpen ? '' : '(Đóng cửa)'}</option>)}
        </select>
        <p className="text-[10px] text-gray-400 mt-2 italic leading-tight">Mẹo: Hệ thống tự động gom các đơn chung điểm nhận của quán này để bạn nhận 1 lần giao cho lẹ.</p>
      </div>

      <div className="p-4 space-y-6">
        {/* Active Deliveries */}
        {myDeliveries.length > 0 && (
          <div className="space-y-3 bg-blue-50 p-3 rounded-2xl border border-blue-100">
            <h3 className="font-black text-blue-900 flex items-center gap-2">
              <Truck className="w-5 h-5" /> Đơn đang trên yên xe ({myDeliveries.length})
            </h3>
            {myDeliveries.map(order => <ShipperActiveCard key={order.id} order={order} updateOrder={updateOrder} />)}
          </div>
        )}

        {/* Available to Take */}
        <div>
           <h3 className="font-bold text-gray-800 mb-3 border-b border-gray-200 pb-2">Đơn nấu xong tại {stationedShop?.name || 'Quán'}</h3>
           {Object.keys(groupedOrders).length === 0 ? (
             <div className="text-center py-10 bg-white rounded-xl border border-dashed border-gray-300">
                <Coffee className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                <p className="text-gray-400 text-sm font-medium">Bếp đang nấu, ngồi uống cốc trà đá chờ xíu...</p>
             </div>
           ) : (
             Object.entries(groupedOrders).map(([point, ords]) => (
               <div key={point} className="bg-white border-2 border-gray-200 rounded-xl overflow-hidden mb-4 shadow-sm relative">
                 <div className="bg-gray-100 p-3 flex justify-between items-center border-b border-gray-200">
                   <div className="flex items-center gap-2">
                     <MapPin className="w-5 h-5 text-gray-600" />
                     <span className="font-black text-lg text-gray-800">{point}</span>
                   </div>
                   <span className="bg-gray-800 text-white text-xs font-bold px-2 py-1 rounded-full">{ords.length} đơn</span>
                 </div>
                 
                 <div className="p-3 space-y-3 divide-y divide-gray-100">
                   {ords.map(order => (
                     <div key={order.id} className="pt-3 first:pt-0">
                       <div className="flex justify-between text-sm font-medium mb-1">
                         <span className="text-gray-500 font-mono text-xs">#{order.id.slice(-4)}</span>
                         <span className="font-black">{formatVND(order.total)}</span>
                       </div>
                       <div className="text-xs text-gray-600 mb-2 leading-relaxed">
                         {order.items.map(i => `${i.qty}x ${i.name}`).join(', ')}
                       </div>
                       <div className={`text-[10px] font-black inline-block px-2 py-1 rounded ${order.paymentStatus === 'PAID' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                         {order.paymentStatus === 'PAID' ? '✅ ĐÃ TRẢ TRƯỚC (KHÔNG THU)' : '💰 THU HỘ KHÁCH CHƯA TRẢ'}
                       </div>
                     </div>
                   ))}
                   <button 
                     onClick={() => ords.forEach(o => updateOrder(o.id, { status: 'DELIVERING' }))}
                     className="w-full mt-4 bg-blue-600 text-white font-black py-3.5 rounded-lg shadow-md hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
                   >
                     <Truck className="w-5 h-5"/> NHẬN GIAO CỤM {ords.length} ĐƠN NÀY
                   </button>
                 </div>
               </div>
             ))
           )}
        </div>
      </div>
    </div>
  );
}

function ShipperActiveCard({ order, updateOrder }) {
  const isPaid = order.paymentStatus === 'PAID';
  const isArrived = order.status === 'ARRIVED';
  const [showQr, setShowQr] = useState(false);

  return (
    <div className={`bg-white rounded-xl shadow-md border-2 overflow-hidden transition-all ${isArrived ? 'border-green-500' : 'border-blue-400'}`}>
      <div className={`p-3 text-white flex justify-between items-center ${isArrived ? 'bg-green-500' : 'bg-blue-600'}`}>
        <div className="flex items-center gap-2">
          <MapPin className="w-5 h-5" />
          <span className="font-black text-lg">{order.deliveryPoint}</span>
        </div>
        <span className="text-xs font-mono bg-white/20 px-2 py-0.5 rounded">#{order.id.slice(-4)}</span>
      </div>

      <div className="p-4">
        <div className={`p-3 rounded-lg mb-4 text-sm font-black border flex flex-col gap-2 ${isPaid ? 'bg-green-50 text-green-700 border-green-200' : 'bg-red-50 text-red-700 border-red-200'}`}>
          <div className="flex items-center gap-2">
            {isPaid ? <CheckCircle className="w-5 h-5"/> : <Ban className="w-5 h-5"/>}
            {isPaid ? 'CHỈ CẦN GIAO HÀNG' : `NHỚ THU HỘ: ${formatVND(order.total)}`}
          </div>
          {!isPaid && order.qrCodeUrl && (
             <div className="mt-1 border-t border-red-200 pt-2 text-center">
                <button onClick={() => setShowQr(!showQr)} className="text-xs underline text-red-800 font-bold">
                  {showQr ? 'Ẩn mã QR của quán' : 'Hiện mã QR của quán để khách quét'}
                </button>
                {showQr && <img src={order.qrCodeUrl} className="w-32 h-32 mx-auto mt-2 rounded border-2 border-dashed border-red-200 object-cover" />}
             </div>
          )}
        </div>

        {!isArrived ? (
          <button onClick={() => updateOrder(order.id, { status: 'ARRIVED' })} className="w-full bg-blue-100 hover:bg-blue-200 text-blue-800 font-black py-3.5 rounded-lg flex justify-center items-center gap-2 transition-colors">
            TÔI ĐÃ TỚI SẢNH - BÁO KHÁCH XUỐNG
          </button>
        ) : (
          <div className="text-center p-3 bg-green-50 text-green-700 font-bold rounded-lg border border-green-200">
            Khách đang xuống. Hãy nhắc khách bấm "Đã nhận được đồ" trên máy của họ!
          </div>
        )}
      </div>
    </div>
  );
}