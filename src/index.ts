import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from './models/User';
import Event from './models/Event';
import Registration from './models/Registration';
import { createObjectCsvStringifier } from 'csv-writer';

const app = express();
app.use(cors());
app.use(express.json());

const JWT_SECRET = 'your_jwt_secret_key';

// Connect to MongoDB
mongoose.connect('mongodb://127.0.0.1:27017/event_portal')
  .then(() => console.log('MongoDB Connected'))
  .catch(err => console.log(err));

// Middleware
const auth = async (req: any, res: any, next: any) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (!token) throw new Error();
    const decoded: any = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (!user) throw new Error();
    req.user = user;
    next();
  } catch (err) {
    res.status(401).send({ error: 'Please authenticate.' });
  }
};

const adminAuth = async (req: any, res: any, next: any) => {
  await auth(req, res, () => {
    if (req.user.role !== 'ADMIN') return res.status(403).send({ error: 'Admin access required.' });
    next();
  });
};

// Auth Routes
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({ name, email, password: hashedPassword });
    await user.save();
    const token = jwt.sign({ id: user._id }, JWT_SECRET);
    res.status(201).send({ user, token });
  } catch (error: any) {
    res.status(400).send({ error: error.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !user.password) throw new Error('Invalid login credentials');
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) throw new Error('Invalid login credentials');
    const token = jwt.sign({ id: user._id }, JWT_SECRET);
    res.send({ user, token });
  } catch (error: any) {
    res.status(400).send({ error: error.message });
  }
});

// Event Routes
app.get('/api/events', async (req, res) => {
  try {
    const events = await Event.find().sort({ date: 1 });
    res.send(events);
  } catch (error: any) {
    res.status(500).send({ error: error.message });
  }
});

app.get('/api/events/:id', async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).send();
    
    // Count registrations
    const count = await Registration.countDocuments({ event: event._id });
    res.send({ ...event.toObject(), _count: { registrations: count } });
  } catch (error: any) {
    res.status(500).send({ error: error.message });
  }
});

app.post('/api/events', adminAuth, async (req: any, res: any) => {
  try {
    const event = new Event(req.body);
    await event.save();
    res.status(201).send(event);
  } catch (error: any) {
    res.status(400).send({ error: error.message });
  }
});

// Registration Routes
app.post('/api/register', auth, async (req: any, res: any) => {
  try {
    const { eventId } = req.body;
    
    const event = await Event.findById(eventId);
    if (!event) return res.status(404).send({ error: 'Event not found' });

    const count = await Registration.countDocuments({ event: event._id });
    if (count >= event.capacity) return res.status(400).send({ error: 'Event is full' });

    const existing = await Registration.findOne({ user: req.user._id, event: event._id });
    if (existing) return res.status(400).send({ error: 'Already registered' });

    const registration = new Registration({ user: req.user._id, event: event._id });
    await registration.save();
    
    res.status(201).send(registration);
  } catch (error: any) {
    res.status(400).send({ error: error.message });
  }
});

app.get('/api/my-registrations', auth, async (req: any, res: any) => {
  try {
    const registrations = await Registration.find({ user: req.user._id }).populate('event');
    res.send(registrations);
  } catch (error: any) {
    res.status(500).send({ error: error.message });
  }
});

// Admin Route to get registrations for an event
app.get('/api/admin/events/:id/csv', adminAuth, async (req: any, res: any) => {
  try {
    const event = await Event.findById(req.params.id);
    const registrations = await Registration.find({ event: req.params.id }).populate('user');
    
    const csvStringifier = createObjectCsvStringifier({
      header: [
        { id: 'name', title: 'Name' },
        { id: 'email', title: 'Email' },
        { id: 'date', title: 'Registration Date' }
      ]
    });
    
    const records = registrations.map((r: any) => ({
      name: r.user.name,
      email: r.user.email,
      date: new Date(r.createdAt).toLocaleString()
    }));
    
    const csvString = csvStringifier.getHeaderString() + csvStringifier.stringifyRecords(records);
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${event?.title}_registrations.csv"`);
    res.send(csvString);
  } catch (error: any) {
    res.status(500).send({ error: error.message });
  }
});

app.delete('/api/events/:id', adminAuth, async (req: any, res: any) => {
  try {
    await Registration.deleteMany({ event: req.params.id });
    await Event.findByIdAndDelete(req.params.id);
    res.send({ message: 'Event deleted' });
  } catch (error: any) {
    res.status(500).send({ error: error.message });
  }
});
app.get('/api/admin/events/:id/registrations', adminAuth, async (req: any, res: any) => {
  try {
    const registrations = await Registration.find({ event: req.params.id }).populate('user');
    res.send(registrations);
  } catch (error: any) {
    res.status(500).send({ error: error.message });
  }
});

app.delete('/api/admin/registrations/:id', adminAuth, async (req: any, res: any) => {
  try {
    await Registration.findByIdAndDelete(req.params.id);
    res.send({ message: 'Deleted successfully' });
  } catch (error: any) {
    res.status(500).send({ error: error.message });
  }
});

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
