import express from 'express';
import { createServer as createViteServer } from 'vite';
import mongoose from 'mongoose';

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize MongoDB
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/aekids';

mongoose.connect(MONGODB_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));

// Mongoose Schemas & Models
const SettingSchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true },
  value: { type: String, required: true }
});
const Setting = mongoose.model('Setting', SettingSchema);

const ProductSchema = new mongoose.Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true },
  image_url: { type: String, required: true }
});
const Product = mongoose.model('Product', ProductSchema);

const TeaserSchema = new mongoose.Schema({
  image_url: { type: String, required: true }
});
const Teaser = mongoose.model('Teaser', TeaserSchema);

const SubscriberSchema = new mongoose.Schema({
  email: { type: String },
  whatsapp: { type: String },
  created_at: { type: Date, default: Date.now }
});
const Subscriber = mongoose.model('Subscriber', SubscriberSchema);

// Seed Initial Data
const seedData = async () => {
  try {
    const settingsCount = await Setting.countDocuments();
    if (settingsCount === 0) {
      await Setting.insertMany([
        { key: 'hero_text', value: 'انتظروا افتتاح AE Kids في العيد 🎉' },
        { key: 'sub_text', value: 'أحدث صيحات ملابس الأطفال بجودة عالية وأسعار مميزة' },
        { key: 'countdown_date', value: '2026-03-20T00:00:00.000Z' },
        { key: 'is_live', value: 'false' }
      ]);
    }

    const teaserCount = await Teaser.countDocuments();
    if (teaserCount === 0) {
      await Teaser.insertMany([
        { image_url: 'https://picsum.photos/seed/kids1/800/1000' },
        { image_url: 'https://picsum.photos/seed/kids2/800/1000' },
        { image_url: 'https://picsum.photos/seed/kids3/800/1000' }
      ]);
    }

    const productCount = await Product.countDocuments();
    if (productCount === 0) {
      await Product.insertMany([
        { name: 'طقم صيفي ولادي', price: 450, image_url: 'https://picsum.photos/seed/p1/400/400' },
        { name: 'فستان بناتي رقيق', price: 550, image_url: 'https://picsum.photos/seed/p2/400/400' },
        { name: 'بيجاما قطن مريحة', price: 300, image_url: 'https://picsum.photos/seed/p3/400/400' },
        { name: 'شورت جينز عصري', price: 250, image_url: 'https://picsum.photos/seed/p4/400/400' }
      ]);
    }
  } catch (error) {
    console.error('Error seeding data:', error);
  }
};

mongoose.connection.once('open', seedData);

// API Routes
app.get('/api/data', async (req, res) => {
  try {
    const settingsDocs = await Setting.find();
    const settings = settingsDocs.reduce((acc, doc) => {
      acc[doc.key] = doc.value;
      return acc;
    }, {} as Record<string, string>);

    const productsDocs = await Product.find();
    const products = productsDocs.map(p => ({ id: p._id, name: p.name, price: p.price, image_url: p.image_url }));

    const teasersDocs = await Teaser.find();
    const teasers = teasersDocs.map(t => ({ id: t._id, image_url: t.image_url }));

    res.json({ settings, products, teasers });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch data' });
  }
});

app.post('/api/subscribe', async (req, res) => {
  const { email, whatsapp } = req.body;
  if (!email && !whatsapp) {
    return res.status(400).json({ error: 'Email or WhatsApp is required' });
  }
  
  try {
    const sub = new Subscriber({ email: email || null, whatsapp: whatsapp || null });
    await sub.save();
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to subscribe' });
  }
});

// Admin Middleware (Simple hardcoded password for demonstration)
const adminAuth = (req: express.Request, res: express.Response, next: express.NextFunction) => {
  const token = req.headers.authorization;
  if (token === 'Bearer admin123') {
    next();
  } else {
    res.status(401).json({ error: 'Unauthorized' });
  }
};

app.post('/api/admin/login', (req, res) => {
  const { password } = req.body;
  if (password === 'admin123') {
    res.json({ token: 'admin123' });
  } else {
    res.status(401).json({ error: 'Invalid password' });
  }
});

app.put('/api/admin/settings', adminAuth, async (req, res) => {
  const { key, value } = req.body;
  try {
    await Setting.findOneAndUpdate({ key }, { value }, { upsert: true });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update setting' });
  }
});

app.post('/api/admin/products', adminAuth, async (req, res) => {
  const { name, price, image_url } = req.body;
  try {
    const product = new Product({ name, price, image_url });
    await product.save();
    res.json({ id: product._id, name, price, image_url });
  } catch (error) {
    res.status(500).json({ error: 'Failed to add product' });
  }
});

app.delete('/api/admin/products/:id', adminAuth, async (req, res) => {
  try {
    await Product.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete product' });
  }
});

app.post('/api/admin/teasers', adminAuth, async (req, res) => {
  const { image_url } = req.body;
  try {
    const teaser = new Teaser({ image_url });
    await teaser.save();
    res.json({ id: teaser._id, image_url });
  } catch (error) {
    res.status(500).json({ error: 'Failed to add teaser' });
  }
});

app.delete('/api/admin/teasers/:id', adminAuth, async (req, res) => {
  try {
    await Teaser.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete teaser' });
  }
});

app.get('/api/admin/subscribers', adminAuth, async (req, res) => {
  try {
    const subscribersDocs = await Subscriber.find().sort({ created_at: -1 });
    const subscribers = subscribersDocs.map(s => ({
      id: s._id,
      email: s.email,
      whatsapp: s.whatsapp,
      created_at: s.created_at
    }));
    res.json(subscribers);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch subscribers' });
  }
});

// Vite middleware for development
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static('dist'));
    app.get('*', (req, res) => {
      res.sendFile('dist/index.html', { root: '.' });
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
