// MongoDB initialization script for Docker
db = db.getSiblingDB('taxibooking');

// Create collections
db.createCollection('users');
db.createCollection('bookings');
db.createCollection('vehicles');

// Create indexes
db.users.createIndex({ email: 1 }, { unique: true });
db.users.createIndex({ phone: 1 }, { unique: true });
db.users.createIndex({ 'driverInfo.currentLocation': '2dsphere' });

db.bookings.createIndex({ user: 1, createdAt: -1 });
db.bookings.createIndex({ driver: 1, createdAt: -1 });
db.bookings.createIndex({ status: 1 });
db.bookings.createIndex({ bookingId: 1 }, { unique: true });
db.bookings.createIndex({ 'pickup.coordinates': '2dsphere' });
db.bookings.createIndex({ 'dropoff.coordinates': '2dsphere' });

db.vehicles.createIndex({ type: 1 }, { unique: true });
db.vehicles.createIndex({ 'availability.isActive': 1 });

print('Database initialized successfully!');
