import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Instagram, Facebook, MessageCircle, Send } from 'lucide-react';
import { AppData } from '../types';

interface HomeProps {
  data: AppData;
  refresh: () => void;
}

export default function Home({ data }: HomeProps) {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const [isLive, setIsLive] = useState(false);

  useEffect(() => {
    if (!data || !data.settings || !data.settings.countdown_date) return;
    
    const timer = setInterval(() => {
      const target = new Date(data.settings.countdown_date).getTime();
      const now = new Date().getTime();
      const distance = target - now;

      if (distance < 0) {
        clearInterval(timer);
        setIsLive(true);
        return;
      }

      setTimeLeft({
        days: Math.floor(distance / (1000 * 60 * 60 * 24)),
        hours: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((distance % (1000 * 60)) / 1000),
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [data?.settings?.countdown_date]);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, whatsapp }),
      });
      if (res.ok) {
        setSubscribed(true);
        setEmail('');
        setWhatsapp('');
      }
    } catch (error) {
      console.error('Subscription failed:', error);
    }
  };

  if (!data || !data.settings) {
    return null; // Or a loading spinner
  }

  return (
    <div className="min-h-screen flex flex-col overflow-x-hidden">
      {/* Hero Section */}
      <section className="relative min-h-[80vh] flex flex-col items-center justify-center text-center px-4 pt-20 pb-12 bg-gradient-to-b from-sky-blue/30 to-soft-white">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-4xl mx-auto"
        >
          {isLive ? (
            <>
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", bounce: 0.5 }}
                className="text-6xl mb-6"
              >
                🎉
              </motion.div>
              <h1 className="text-5xl md:text-7xl font-display text-gray-900 mb-6 leading-tight">
                تم الافتتاح بحمد الله!
              </h1>
              <p className="text-xl md:text-2xl text-gray-600 mb-12 max-w-2xl mx-auto">
                أهلاً بكم في عالم AE Kids. تسوقوا الآن أحدث تشكيلات ملابس الأطفال للعيد.
              </p>
              <a href="#products" className="btn-primary text-lg inline-block px-8 py-4">
                تصفح المنتجات الآن
              </a>
            </>
          ) : (
            <>
              <h1 className="text-5xl md:text-7xl font-display text-gray-900 mb-6 leading-tight">
                {data.settings.hero_text}
              </h1>
              <p className="text-xl md:text-2xl text-gray-600 mb-12 max-w-2xl mx-auto">
                {data.settings.sub_text}
              </p>

              {/* Countdown */}
              <div className="grid grid-cols-4 gap-4 md:gap-8 mb-12">
                {[
                  { label: 'يوم', value: timeLeft.days },
                  { label: 'ساعة', value: timeLeft.hours },
                  { label: 'دقيقة', value: timeLeft.minutes },
                  { label: 'ثانية', value: timeLeft.seconds },
                ].map((item, i) => (
                  <motion.div
                    key={i}
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: i * 0.1 }}
                    className="bg-white p-4 md:p-6 rounded-3xl shadow-xl border-b-4 border-sky-blue"
                  >
                    <div className="text-3xl md:text-5xl font-display text-soft-coral">{item.value}</div>
                    <div className="text-sm md:text-lg text-gray-500 font-medium">{item.label}</div>
                  </motion.div>
                ))}
              </div>

              <a href="#notify" className="btn-primary text-lg inline-block">
                سجل ليصلك إشعار الافتتاح
              </a>
            </>
          )}
        </motion.div>
      </section>

      {/* Teaser Gallery (Only show if NOT live) */}
      {!isLive && data.teasers.length > 0 && (
        <section className="py-20 px-4 bg-white">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-3xl md:text-4xl text-center mb-12">لمحة من مجموعتنا القادمة ✨</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {data.teasers.map((teaser, i) => (
                <motion.div
                  key={teaser.id}
                  whileHover={{ y: -10 }}
                  className="rounded-3xl overflow-hidden shadow-lg aspect-[4/5]"
                >
                  <img
                    src={teaser.image_url}
                    alt="Teaser"
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Products Placeholder */}
      {data.products.length > 0 && (
        <section id="products" className="py-20 px-4 bg-pastel-yellow/30">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-3xl md:text-4xl text-center mb-12">منتجاتنا المميزة</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {data.products.map((product) => (
                <div key={product.id} className="bg-white p-4 rounded-3xl shadow-sm border border-gray-100">
                  <div className="aspect-square rounded-2xl overflow-hidden mb-4 bg-gray-50">
                    <img
                      src={product.image_url}
                      alt={product.name}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <h3 className="text-lg font-bold mb-2">{product.name}</h3>
                  <div className="text-soft-coral font-display text-xl">{product.price} ج.م</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Newsletter Section */}
      <section id="notify" className="py-20 px-4 bg-sky-blue/20">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl mb-6">كوني أول من يعلم! 💌</h2>
          <p className="text-lg text-gray-600 mb-8">سجل الآن واحصل على خصم خاص عند الافتتاح</p>
          
          {subscribed ? (
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-green-100 text-green-700 p-6 rounded-3xl font-bold"
            >
              تم التسجيل بنجاح! سنقوم بإعلامك فور الافتتاح. 🎉
            </motion.div>
          ) : (
            <form onSubmit={handleSubscribe} className="space-y-4">
              <input
                type="email"
                placeholder="البريد الإلكتروني"
                className="input-field"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <input
                type="tel"
                placeholder="رقم الواتساب (اختياري)"
                className="input-field"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
              />
              <button type="submit" className="btn-secondary w-full flex items-center justify-center gap-2">
                <Send size={20} />
                اشترك الآن
              </button>
            </form>
          )}
        </div>
      </section>

      {/* About Section */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-3xl mx-auto text-center">
          <div className="w-24 h-24 bg-soft-coral/20 rounded-full flex items-center justify-center mx-auto mb-8">
            <span className="text-4xl">👶</span>
          </div>
          <h2 className="text-3xl mb-6">عن AE Kids</h2>
          <p className="text-xl text-gray-600 leading-relaxed">
            AE Kids علامة تجارية لملابس الأطفال أسسها أحمد إبراهيم، تهدف لتقديم ملابس عصرية بجودة عالية تناسب راحة طفلك. نحن نؤمن أن كل طفل يستحق الأفضل، ولذلك نختار خاماتنا بعناية فائقة.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 px-4 mt-auto">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-12 text-center md:text-right">
          <div>
            <h3 className="text-2xl font-display mb-6 text-sky-blue">AE Kids</h3>
            <p className="text-gray-400">ملابس أطفال عصرية بجودة عالمية.</p>
          </div>
          <div>
            <h4 className="text-lg font-bold mb-6">روابط سريعة</h4>
            <ul className="space-y-3 text-gray-400">
              <li><a href="#" className="hover:text-white">سياسة الخصوصية</a></li>
              <li><a href="#" className="hover:text-white">الشروط والأحكام</a></li>
              <li><a href="#" className="hover:text-white">تواصل معنا</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-lg font-bold mb-6">تابعونا</h4>
            <div className="flex justify-center md:justify-start gap-6">
              <a href="https://instagram.com/aekids" target="_blank" rel="noopener noreferrer" className="bg-white/10 p-3 rounded-full hover:bg-soft-coral transition-colors">
                <Instagram size={24} />
              </a>
              <a href="https://facebook.com/aekids" target="_blank" rel="noopener noreferrer" className="bg-white/10 p-3 rounded-full hover:bg-sky-blue transition-colors">
                <Facebook size={24} />
              </a>
              <a href="https://wa.me/20123456789" target="_blank" rel="noopener noreferrer" className="bg-white/10 p-3 rounded-full hover:bg-green-500 transition-colors">
                <MessageCircle size={24} />
              </a>
            </div>
          </div>
        </div>
        <div className="max-w-6xl mx-auto border-t border-white/10 mt-12 pt-8 text-center text-gray-500 text-sm">
          جميع الحقوق محفوظة © {new Date().getFullYear()} AE Kids - تصميم أحمد إبراهيم
        </div>
      </footer>
    </div>
  );
}
