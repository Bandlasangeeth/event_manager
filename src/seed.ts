import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from './models/User';
import Event from './models/Event';
import Registration from './models/Registration';

async function seed() {
  await mongoose.connect('mongodb://127.0.0.1:27017/event_portal');
  
  await User.deleteMany({});
  await Event.deleteMany({});
  await Registration.deleteMany({});

  const adminPassword = await bcrypt.hash('admin123', 10);
  const admin = await User.create({
    name: 'Admin User',
    email: 'admin@admin.com',
    password: adminPassword,
    role: 'ADMIN'
  });

  const events = [
    {
      title: "Global Tech Summit 2026",
      description: "Join industry leaders to discuss the future of AI, Web3, and sustainable technology. Featuring keynote speakers from top tech companies.",
      date: new Date(Date.now() + 1000 * 60 * 60 * 24 * 10), // 10 days from now
      location: "San Francisco, CA & Virtual",
      capacity: 500,
      imageUrl: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=80",
    },
    {
      title: "Design Systems Conference",
      description: "A two-day deep dive into building, scaling, and maintaining robust design systems for modern web applications.",
      date: new Date(Date.now() + 1000 * 60 * 60 * 24 * 25), // 25 days from now
      location: "London, UK",
      capacity: 300,
      imageUrl: "https://images.unsplash.com/photo-1558403194-611308249627?w=800&q=80",
    },
    {
      title: "Startup Pitch Night",
      description: "Watch early-stage startups pitch their innovative ideas to a panel of expert investors. Networking session included.",
      date: new Date(Date.now() + 1000 * 60 * 60 * 24 * 5), // 5 days from now
      location: "New York, NY",
      capacity: 150,
      imageUrl: "https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=800&q=80",
    },
  ];

  await Event.insertMany(events);
  
  console.log('Seeded successfully with dummy data!');
  process.exit();
}

seed();
