import React, { useState, useEffect } from 'react';
import { useNavigate, Routes, Route, Link } from 'react-router-dom';
import { LayoutDashboard, Package, Image as ImageIcon, Users, Settings as SettingsIcon, LogOut, Plus, Trash2 } from 'lucide-react';
import { Product, Teaser, Subscriber, Settings } from '../types';

interface AdminProps {
  refresh: () => void;
}

export default function Admin({ refresh }: AdminProps) {
  const [token, setToken] = useState(localStorage.getItem('admin_token'));
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    if (res.ok) {
      const { token } = await res.json();
      localStorage.setItem('admin_token', token);
      setToken(token);
      setError('');
    } else {
      setError('كلمة المرور غير صحيحة');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    setToken(null);
    navigate('/admin');
  };

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
        <div className="bg-white p-8 rounded-3xl shadow-xl w-full max-w-md">
          <h1 className="text-3xl font-display text-center mb-8">لوحة التحكم AE Kids</h1>
          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">كلمة المرور</label>
              <input
                type="password"
                className="input-field"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            {error && <p className="text-red-500 text-sm">{error}</p>}
            <button type="submit" className="btn-primary w-full">دخول</button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-gray-50">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-l border-gray-200 flex flex-col">
        <div className="p-6 border-b border-gray-100">
          <h2 className="text-2xl font-display text-sky-blue">AE Kids Admin</h2>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <SidebarLink to="/admin" icon={<LayoutDashboard size={20} />} label="الرئيسية" />
          <SidebarLink to="/admin/products" icon={<Package size={20} />} label="المنتجات" />
          <SidebarLink to="/admin/teasers" icon={<ImageIcon size={20} />} label="الصور التشويقية" />
          <SidebarLink to="/admin/subscribers" icon={<Users size={20} />} label="المشتركين" />
          <SidebarLink to="/admin/settings" icon={<SettingsIcon size={20} />} label="الإعدادات" />
        </nav>
        <button
          onClick={handleLogout}
          className="p-4 flex items-center gap-3 text-red-500 hover:bg-red-50 transition-colors border-t border-gray-100"
        >
          <LogOut size={20} />
          <span>تسجيل الخروج</span>
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-y-auto">
        <Routes>
          <Route path="/" element={<DashboardOverview token={token} />} />
          <Route path="/products" element={<ManageProducts token={token} refresh={refresh} />} />
          <Route path="/teasers" element={<ManageTeasers token={token} refresh={refresh} />} />
          <Route path="/subscribers" element={<ViewSubscribers token={token} />} />
          <Route path="/settings" element={<ManageSettings token={token} refresh={refresh} />} />
        </Routes>
      </main>
    </div>
  );
}

function SidebarLink({ to, icon, label }: { to: string; icon: React.ReactNode; label: string }) {
  return (
    <Link
      to={to}
      className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-600 hover:bg-sky-blue/10 hover:text-sky-blue transition-all"
    >
      {icon}
      <span className="font-medium">{label}</span>
    </Link>
  );
}

function DashboardOverview({ token }: { token: string }) {
  const [stats, setStats] = useState({ subscribers: 0, products: 0, teasers: 0 });

  useEffect(() => {
    const fetchStats = async () => {
      const [dataRes, subRes] = await Promise.all([
        fetch('/api/data'),
        fetch('/api/admin/subscribers', { headers: { 'Authorization': `Bearer ${token}` } })
      ]);
      const data = await dataRes.json();
      const subs = await subRes.json();
      setStats({
        subscribers: subs.length,
        products: data.products.length,
        teasers: data.teasers.length
      });
    };
    fetchStats();
  }, [token]);

  return (
    <div>
      <h1 className="text-3xl font-display mb-8">مرحباً بك في لوحة التحكم</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <StatCard label="إجمالي المشتركين" value={stats.subscribers} color="text-sky-blue" />
        <StatCard label="إجمالي المنتجات" value={stats.products} color="text-soft-coral" />
        <StatCard label="الصور التشويقية" value={stats.teasers} color="text-green-500" />
      </div>
    </div>
  );
}

function StatCard({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
      <div className="text-gray-500 mb-2">{label}</div>
      <div className={`text-4xl font-display ${color}`}>{value}</div>
    </div>
  );
}

function ManageProducts({ token, refresh }: { token: string; refresh: () => void }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [newProduct, setNewProduct] = useState({ name: '', price: '', image_url: '' });

  const fetchProducts = async () => {
    const res = await fetch('/api/data');
    const data = await res.json();
    setProducts(data.products);
  };

  useEffect(() => { fetchProducts(); }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ ...newProduct, price: parseFloat(newProduct.price) }),
    });
    if (res.ok) {
      setNewProduct({ name: '', price: '', image_url: '' });
      fetchProducts();
      refresh();
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('هل أنت متأكد من حذف هذا المنتج؟')) return;
    const res = await fetch(`/api/admin/products/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` },
    });
    if (res.ok) {
      fetchProducts();
      refresh();
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-display mb-8">إدارة المنتجات</h1>
      
      <form onSubmit={handleAdd} className="bg-white p-6 rounded-3xl shadow-sm mb-8 grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
        <div>
          <label className="block text-sm mb-2">اسم المنتج</label>
          <input type="text" className="input-field" value={newProduct.name} onChange={e => setNewProduct({...newProduct, name: e.target.value})} required />
        </div>
        <div>
          <label className="block text-sm mb-2">السعر (ج.م)</label>
          <input type="number" className="input-field" value={newProduct.price} onChange={e => setNewProduct({...newProduct, price: e.target.value})} required />
        </div>
        <div>
          <label className="block text-sm mb-2">رابط الصورة</label>
          <input type="url" className="input-field" value={newProduct.image_url} onChange={e => setNewProduct({...newProduct, image_url: e.target.value})} required />
        </div>
        <button type="submit" className="btn-secondary flex items-center justify-center gap-2">
          <Plus size={20} /> إضافة منتج
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {products.map(p => (
          <div key={p.id} className="bg-white p-4 rounded-3xl shadow-sm border border-gray-100 flex items-center gap-4">
            <img src={p.image_url} className="w-20 h-20 object-cover rounded-2xl" referrerPolicy="no-referrer" />
            <div className="flex-1">
              <div className="font-bold">{p.name}</div>
              <div className="text-soft-coral">{p.price} ج.م</div>
            </div>
            <button onClick={() => handleDelete(p.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg">
              <Trash2 size={20} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function ManageTeasers({ token, refresh }: { token: string; refresh: () => void }) {
  const [teasers, setTeasers] = useState<Teaser[]>([]);
  const [imageUrl, setImageUrl] = useState('');

  const fetchTeasers = async () => {
    const res = await fetch('/api/data');
    const data = await res.json();
    setTeasers(data.teasers);
  };

  useEffect(() => { fetchTeasers(); }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/teasers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ image_url: imageUrl }),
    });
    if (res.ok) {
      setImageUrl('');
      fetchTeasers();
      refresh();
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/admin/teasers/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` },
    });
    if (res.ok) {
      fetchTeasers();
      refresh();
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-display mb-8">الصور التشويقية</h1>
      <form onSubmit={handleAdd} className="bg-white p-6 rounded-3xl shadow-sm mb-8 flex gap-4 items-end">
        <div className="flex-1">
          <label className="block text-sm mb-2">رابط الصورة</label>
          <input type="url" className="input-field" value={imageUrl} onChange={e => setImageUrl(e.target.value)} required />
        </div>
        <button type="submit" className="btn-secondary">إضافة صورة</button>
      </form>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {teasers.map(t => (
          <div key={t.id} className="relative group">
            <img src={t.image_url} className="w-full aspect-[4/5] object-cover rounded-3xl" referrerPolicy="no-referrer" />
            <button
              onClick={() => handleDelete(t.id)}
              className="absolute top-4 right-4 p-2 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function ViewSubscribers({ token }: { token: string }) {
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);

  useEffect(() => {
    fetch('/api/admin/subscribers', {
      headers: { 'Authorization': `Bearer ${token}` }
    }).then(res => res.json()).then(setSubscribers);
  }, []);

  return (
    <div>
      <h1 className="text-3xl font-display mb-8">المشتركين</h1>
      <div className="bg-white rounded-3xl shadow-sm overflow-hidden">
        <table className="w-full text-right">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="p-4">البريد الإلكتروني</th>
              <th className="p-4">واتساب</th>
              <th className="p-4">التاريخ</th>
            </tr>
          </thead>
          <tbody>
            {subscribers.map(s => (
              <tr key={s.id} className="border-b border-gray-50">
                <td className="p-4">{s.email || '-'}</td>
                <td className="p-4">{s.whatsapp || '-'}</td>
                <td className="p-4 text-gray-500 text-sm">{new Date(s.created_at).toLocaleString('ar-EG')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ManageSettings({ token, refresh }: { token: string; refresh: () => void }) {
  const [settings, setSettings] = useState<Settings | null>(null);

  useEffect(() => {
    fetch('/api/data').then(res => res.json()).then(data => setSettings(data.settings));
  }, []);

  const handleUpdate = async (key: string, value: string) => {
    const res = await fetch('/api/admin/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ key, value }),
    });
    if (res.ok) {
      setSettings(prev => prev ? { ...prev, [key]: value } : null);
      refresh();
    }
  };

  if (!settings) return null;

  return (
    <div className="max-w-2xl">
      <h1 className="text-3xl font-display mb-8">إعدادات الموقع</h1>
      <div className="space-y-8 bg-white p-8 rounded-3xl shadow-sm">
        <div>
          <label className="block text-sm font-bold mb-2">عنوان الهيرو</label>
          <input
            type="text"
            className="input-field"
            value={settings.hero_text}
            onChange={e => handleUpdate('hero_text', e.target.value)}
          />
        </div>
        <div>
          <label className="block text-sm font-bold mb-2">النص الفرعي</label>
          <textarea
            className="input-field h-24"
            value={settings.sub_text}
            onChange={e => handleUpdate('sub_text', e.target.value)}
          />
        </div>
        <div>
          <label className="block text-sm font-bold mb-2">تاريخ الافتتاح</label>
          <input
            type="datetime-local"
            className="input-field"
            value={settings.countdown_date.slice(0, 16)}
            onChange={e => handleUpdate('countdown_date', new Date(e.target.value).toISOString())}
          />
        </div>
      </div>
    </div>
  );
}
