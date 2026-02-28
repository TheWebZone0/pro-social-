import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShoppingBag, 
  CheckCircle, 
  Clock, 
  Trash2, 
  Plus, 
  Edit, 
  LogOut, 
  LayoutDashboard, 
  Package, 
  MessageSquare,
  X,
  Send,
  Lock,
  Menu,
  ChevronRight,
  TrendingUp,
  Users,
  Zap
} from 'lucide-react';
import { Service, Order } from './types';

const WHATSAPP_NUMBER = "201091569465";

export default function App() {
  const [view, setView] = useState<'user' | 'login' | 'admin'>('user');
  const [services, setServices] = useState<Service[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);

  useEffect(() => {
    fetchServices();
    if (isLoggedIn) {
      fetchOrders();
    }
  }, [isLoggedIn]);

  const fetchServices = async () => {
    const res = await fetch('/api/services');
    const data = await res.json();
    setServices(data);
  };

  const fetchOrders = async () => {
    const res = await fetch('/api/orders');
    const data = await res.json();
    setOrders(data);
  };

  const handleOrder = async (formData: any) => {
    const orderData = {
      ...formData,
      serviceId: selectedService?.id,
      serviceName: selectedService?.name,
    };

    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderData),
    });

    if (res.ok) {
      // Format WhatsApp message
      const discountedPrice = selectedService! .price * (1 - (selectedService!.discount / 100));
      const message = `*New Order from Pro Social Services*%0A%0A` +
        `*Client:* ${formData.clientName}%0A` +
        `*Phone:* ${formData.phoneNumber}%0A` +
        `*Service:* ${selectedService?.name}%0A` +
        `*Price:* $${discountedPrice.toFixed(2)}%0A` +
        `*Notes:* ${formData.notes || 'None'}`;
      
      window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${message}`, '_blank');
      setIsCheckoutOpen(false);
      setSelectedService(null);
    }
  };

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const email = formData.get('email');
    const password = formData.get('password');

    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    if (res.ok) {
      setIsLoggedIn(true);
      setView('admin');
    } else {
      alert('Invalid credentials');
    }
  };

  const handleSaveService = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const serviceData = {
      name: formData.get('name'),
      description: formData.get('description'),
      price: parseFloat(formData.get('price') as string),
      discount: parseInt(formData.get('discount') as string),
      image: formData.get('image'),
    };

    const url = editingService ? `/api/services/${editingService.id}` : '/api/services';
    const method = editingService ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(serviceData),
    });

    if (res.ok) {
      fetchServices();
      setIsServiceModalOpen(false);
      setEditingService(null);
    }
  };

  const deleteService = async (id: number) => {
    if (confirm('Are you sure you want to delete this service?')) {
      await fetch(`/api/services/${id}`, { method: 'DELETE' });
      fetchServices();
    }
  };

  const updateOrderStatus = async (id: number, status: string) => {
    await fetch(`/api/orders/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    fetchOrders();
  };

  return (
    <div className="min-h-screen bg-[#0a192f] text-slate-300">
      {/* Navbar */}
      <nav className="fixed top-0 w-full z-50 glass border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setView('user')}>
            <div className="w-10 h-10 bg-neon rounded-lg flex items-center justify-center">
              <TrendingUp className="text-primary w-6 h-6" />
            </div>
            <span className="text-xl font-bold text-white tracking-tight">PRO SOCIAL</span>
          </div>
          
          <div className="flex items-center gap-4">
            {view === 'user' ? (
              <button 
                onClick={() => setView('login')}
                className="text-sm font-medium hover:text-neon transition-colors"
              >
                Admin Login
              </button>
            ) : (
              <button 
                onClick={() => {
                  setIsLoggedIn(false);
                  setView('user');
                }}
                className="flex items-center gap-2 text-sm font-medium text-red-400 hover:text-red-300 transition-colors"
              >
                <LogOut size={16} />
                Logout
              </button>
            )}
          </div>
        </div>
      </nav>

      <main className="pt-24 pb-12 px-4 max-w-7xl mx-auto">
        {view === 'user' && (
          <div className="space-y-16">
            {/* Hero Section */}
            <section className="text-center space-y-6 py-12">
              <motion.h1 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-5xl md:text-7xl font-bold text-white tracking-tight"
              >
                Boost Your <span className="text-neon">Social Presence</span>
              </motion.h1>
              <motion.p 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="text-xl text-slate-400 max-w-2xl mx-auto"
              >
                Premium social media marketing services to help you grow faster, reach more people, and build a powerful brand.
              </motion.p>
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="flex flex-wrap justify-center gap-4 pt-4"
              >
                <div className="flex items-center gap-2 px-4 py-2 glass rounded-full text-sm">
                  <CheckCircle className="text-neon w-4 h-4" />
                  Real Active Users
                </div>
                <div className="flex items-center gap-2 px-4 py-2 glass rounded-full text-sm">
                  <Clock className="text-neon w-4 h-4" />
                  Fast Delivery
                </div>
                <div className="flex items-center gap-2 px-4 py-2 glass rounded-full text-sm">
                  <Lock className="text-neon w-4 h-4" />
                  Secure Payment
                </div>
              </motion.div>
            </section>

            {/* Services Grid */}
            <section id="services" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {services.map((service, index) => (
                <motion.div
                  key={service.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="glass rounded-2xl overflow-hidden group hover:border-neon/50 transition-all duration-300"
                >
                  <div className="h-48 overflow-hidden relative">
                    <img 
                      src={service.image} 
                      alt={service.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      referrerPolicy="no-referrer"
                    />
                    {service.discount > 0 && (
                      <div className="absolute top-4 right-4 bg-neon text-primary text-xs font-bold px-2 py-1 rounded">
                        {service.discount}% OFF
                      </div>
                    )}
                  </div>
                  <div className="p-6 space-y-4">
                    <h3 className="text-xl font-bold text-white">{service.name}</h3>
                    <p className="text-sm text-slate-400 line-clamp-2">{service.description}</p>
                    <div className="flex items-end justify-between pt-4">
                      <div className="space-y-1">
                        {service.discount > 0 && (
                          <span className="text-xs text-slate-500 line-through">${service.price.toFixed(2)}</span>
                        )}
                        <div className="text-2xl font-bold text-white">
                          ${(service.price * (1 - (service.discount / 100))).toFixed(2)}
                        </div>
                      </div>
                      <button 
                        onClick={() => {
                          setSelectedService(service);
                          setIsCheckoutOpen(true);
                        }}
                        className="bg-neon text-primary px-6 py-2 rounded-lg font-bold hover:shadow-[0_0_20px_rgba(57,255,20,0.4)] transition-all flex items-center gap-2"
                      >
                        Order Now
                        <ChevronRight size={18} />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </section>
          </div>
        )}

        {view === 'login' && (
          <div className="max-w-md mx-auto mt-20">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="glass p-8 rounded-2xl space-y-8"
            >
              <div className="text-center space-y-2">
                <div className="w-16 h-16 bg-neon/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Lock className="text-neon w-8 h-8" />
                </div>
                <h2 className="text-2xl font-bold text-white">Admin Access</h2>
                <p className="text-slate-400">Please enter your credentials to continue</p>
              </div>
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-300">Email Address</label>
                  <input 
                    name="email"
                    type="email" 
                    required
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 focus:border-neon outline-none transition-colors"
                    placeholder="admin@gmail.com"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-300">Password</label>
                  <input 
                    name="password"
                    type="password" 
                    required
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 focus:border-neon outline-none transition-colors"
                    placeholder="••••••••"
                  />
                </div>
                <button 
                  type="submit"
                  className="w-full bg-neon text-primary py-3 rounded-lg font-bold hover:shadow-[0_0_20px_rgba(57,255,20,0.4)] transition-all"
                >
                  Login to Dashboard
                </button>
              </form>
              <button 
                onClick={() => setView('user')}
                className="w-full text-sm text-slate-500 hover:text-slate-300 transition-colors"
              >
                Back to Website
              </button>
            </motion.div>
          </div>
        )}

        {view === 'admin' && isLoggedIn && (
          <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <h2 className="text-3xl font-bold text-white">Admin Dashboard</h2>
                <p className="text-slate-400">Manage your services and track client orders</p>
              </div>
              <button 
                onClick={() => {
                  setEditingService(null);
                  setIsServiceModalOpen(true);
                }}
                className="bg-neon text-primary px-6 py-2 rounded-lg font-bold flex items-center gap-2 hover:shadow-[0_0_20px_rgba(57,255,20,0.4)] transition-all"
              >
                <Plus size={20} />
                Add New Service
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Services Management */}
              <div className="lg:col-span-1 space-y-4">
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  <Package size={20} className="text-neon" />
                  Services ({services.length})
                </h3>
                <div className="space-y-3">
                  {services.map(service => (
                    <div key={service.id} className="glass p-4 rounded-xl flex items-center gap-4">
                      <img src={service.image} className="w-12 h-12 rounded-lg object-cover" referrerPolicy="no-referrer" />
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-white truncate">{service.name}</h4>
                        <p className="text-xs text-slate-400">${service.price} • {service.discount}% off</p>
                      </div>
                      <div className="flex gap-2">
                        <button 
                          onClick={() => {
                            setEditingService(service);
                            setIsServiceModalOpen(true);
                          }}
                          className="p-2 hover:bg-white/10 rounded-lg text-slate-400 hover:text-neon transition-colors"
                        >
                          <Edit size={18} />
                        </button>
                        <button 
                          onClick={() => deleteService(service.id)}
                          className="p-2 hover:bg-white/10 rounded-lg text-slate-400 hover:text-red-400 transition-colors"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Orders Management */}
              <div className="lg:col-span-2 space-y-4">
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  <ShoppingBag size={20} className="text-neon" />
                  Recent Orders ({orders.length})
                </h3>
                <div className="glass rounded-2xl overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-slate-500">
                          <th className="px-6 py-4 font-medium">Client</th>
                          <th className="px-6 py-4 font-medium">Service</th>
                          <th className="px-6 py-4 font-medium">Date</th>
                          <th className="px-6 py-4 font-medium">Status</th>
                          <th className="px-6 py-4 font-medium">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {orders.map(order => (
                          <tr key={order.id} className="text-sm hover:bg-white/5 transition-colors">
                            <td className="px-6 py-4">
                              <div className="font-bold text-white">{order.clientName}</div>
                              <div className="text-xs text-slate-500">{order.phoneNumber}</div>
                            </td>
                            <td className="px-6 py-4 text-slate-300">{order.serviceName}</td>
                            <td className="px-6 py-4 text-slate-500">
                              {new Date(order.createdAt).toLocaleDateString()}
                            </td>
                            <td className="px-6 py-4">
                              <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${
                                order.status === 'completed' 
                                  ? 'bg-green-500/10 text-green-400' 
                                  : 'bg-yellow-500/10 text-yellow-400'
                              }`}>
                                {order.status}
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              {order.status === 'pending' && (
                                <button 
                                  onClick={() => updateOrderStatus(order.id, 'completed')}
                                  className="text-neon hover:underline text-xs font-bold"
                                >
                                  Mark Done
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Checkout Modal */}
      <AnimatePresence>
        {isCheckoutOpen && selectedService && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCheckoutOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg glass p-8 rounded-2xl space-y-6"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-white">Complete Your Order</h2>
                <button onClick={() => setIsCheckoutOpen(false)} className="text-slate-500 hover:text-white">
                  <X size={24} />
                </button>
              </div>

              <div className="bg-white/5 p-4 rounded-xl flex items-center gap-4">
                <img src={selectedService.image} className="w-16 h-16 rounded-lg object-cover" referrerPolicy="no-referrer" />
                <div>
                  <h3 className="font-bold text-white">{selectedService.name}</h3>
                  <p className="text-neon font-bold">
                    ${(selectedService.price * (1 - (selectedService.discount / 100))).toFixed(2)}
                  </p>
                </div>
              </div>

              <form onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                handleOrder(Object.fromEntries(formData));
              }} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">Full Name</label>
                    <input name="clientName" required className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 outline-none focus:border-neon" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">Phone Number</label>
                    <input name="phoneNumber" required className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 outline-none focus:border-neon" />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase">Email (Optional)</label>
                  <input name="email" type="email" className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 outline-none focus:border-neon" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase">Notes / Profile Link</label>
                  <textarea name="notes" rows={3} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 outline-none focus:border-neon resize-none" />
                </div>
                <button className="w-full bg-neon text-primary py-4 rounded-xl font-bold text-lg hover:shadow-[0_0_30px_rgba(57,255,20,0.4)] transition-all flex items-center justify-center gap-2">
                  Confirm & Pay via WhatsApp
                  <Send size={20} />
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Service Modal (Add/Edit) */}
      <AnimatePresence>
        {isServiceModalOpen && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsServiceModalOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg glass p-8 rounded-2xl space-y-6"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-white">
                  {editingService ? 'Edit Service' : 'Add New Service'}
                </h2>
                <button onClick={() => setIsServiceModalOpen(false)} className="text-slate-500 hover:text-white">
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={handleSaveService} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase">Service Name</label>
                  <input name="name" defaultValue={editingService?.name} required className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 outline-none focus:border-neon" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase">Description</label>
                  <textarea name="description" defaultValue={editingService?.description} rows={2} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 outline-none focus:border-neon resize-none" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">Price ($)</label>
                    <input name="price" type="number" step="0.01" defaultValue={editingService?.price} required className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 outline-none focus:border-neon" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">Discount (%)</label>
                    <input name="discount" type="number" defaultValue={editingService?.discount || 0} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 outline-none focus:border-neon" />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase">Image URL</label>
                  <input name="image" defaultValue={editingService?.image} required className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 outline-none focus:border-neon" />
                </div>
                <button className="w-full bg-neon text-primary py-3 rounded-xl font-bold hover:shadow-[0_0_20px_rgba(57,255,20,0.4)] transition-all">
                  {editingService ? 'Update Service' : 'Create Service'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Footer */}
      <footer className="border-t border-white/10 py-12 mt-20">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-12">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-neon rounded flex items-center justify-center">
                <TrendingUp className="text-primary w-5 h-5" />
              </div>
              <span className="text-lg font-bold text-white">PRO SOCIAL</span>
            </div>
            <p className="text-sm text-slate-500">
              The #1 platform for premium social media marketing services. Fast, secure, and reliable growth for your brand.
            </p>
          </div>
          <div className="space-y-4">
            <h4 className="text-white font-bold">Quick Links</h4>
            <ul className="space-y-2 text-sm text-slate-500">
              <li><a href="#" className="hover:text-neon transition-colors">Services</a></li>
              <li><a href="#" className="hover:text-neon transition-colors">About Us</a></li>
              <li><a href="#" className="hover:text-neon transition-colors">Terms of Service</a></li>
              <li><a href="#" className="hover:text-neon transition-colors">Privacy Policy</a></li>
            </ul>
          </div>
          <div className="space-y-4">
            <h4 className="text-white font-bold">Contact Us</h4>
            <div className="flex items-center gap-3 text-sm text-slate-500">
              <MessageSquare size={18} className="text-neon" />
              <span>WhatsApp: +20 109 156 9465</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-slate-500">
              <CheckCircle size={18} className="text-neon" />
              <span>24/7 Customer Support</span>
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 pt-12 mt-12 border-t border-white/5 text-center text-xs text-slate-600">
          © 2024 Pro Social Services. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
