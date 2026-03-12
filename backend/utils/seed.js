import 'dotenv/config';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Product from '../models/Product.js';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/online-shopping';

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('MongoDB connected for seed.');

    // Clear existing (optional - comment out to preserve data)
    await User.deleteMany({});
    await Product.deleteMany({});

    // Create Admin
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@example.com',
      password: 'admin123',
      role: 'admin',
    });
    console.log('Admin created:', admin.email);

    // Create Vendor
    const vendor = await User.create({
      name: 'Vendor One',
      email: 'vendor@example.com',
      password: 'vendor123',
      role: 'vendor',
      phone: '555-0100',
    });
    console.log('Vendor created:', vendor.email);

    // Create User (Customer)
    const user = await User.create({
      name: 'John Customer',
      email: 'user@example.com',
      password: 'user123',
      role: 'user',
      phone: '555-0200',
      address: { street: '123 Main St', city: 'New York', state: 'NY', zip: '10001' },
    });
    console.log('User created:', user.email);

    // Sample products (vendor's products - approved for demo)
    const products = await Product.insertMany([
      {
        name: 'Wireless Bluetooth Headphones',
        description: 'High-quality over-ear headphones with noise cancellation.',
        price: 79.99,
        category: 'Electronics',
        brand: 'SoundMax',
        stock: 50,
        vendor: vendor._id,
        approvalStatus: 'approved',
      },
      {
        name: 'Organic Cotton T-Shirt',
        description: 'Soft organic cotton t-shirt, unisex fit.',
        price: 24.99,
        category: 'Clothing',
        brand: 'EcoWear',
        stock: 100,
        vendor: vendor._id,
        approvalStatus: 'approved',
      },
      {
        name: 'Stainless Steel Water Bottle',
        description: '1L insulated bottle, keeps cold 24h, hot 12h.',
        price: 29.99,
        category: 'Accessories',
        brand: 'HydroLife',
        stock: 75,
        vendor: vendor._id,
        approvalStatus: 'approved',
      },
      {
        name: 'Running Shoes',
        description: 'Lightweight running shoes with cushioning.',
        price: 89.99,
        category: 'Footwear',
        brand: 'RunFast',
        stock: 30,
        vendor: vendor._id,
        approvalStatus: 'approved',
      },
      {
        name: 'LED Desk Lamp',
        description: 'Adjustable brightness, USB charging port.',
        price: 45.00,
        category: 'Electronics',
        brand: 'BrightHome',
        stock: 40,
        vendor: vendor._id,
        approvalStatus: 'approved',
      },
    ]);
    console.log('Products created:', products.length);

    console.log('\n--- Seed completed. Sample credentials ---');
    console.log('Admin:  admin@example.com / admin123');
    console.log('Vendor: vendor@example.com / vendor123');
    console.log('User:   user@example.com / user123');
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
}

seed();
