require('dotenv').config();
const mongoose = require('mongoose');
const Bus = require('./models/Bus');
const Route = require('./models/Route');

const MONGODB_URI = process.env.MONGODB_URI;

// ── Helper ────────────────────────────────────────────────────────────────────
const addDays = (days) => {
    const d = new Date();
    d.setDate(d.getDate() + days);
    d.setHours(0, 0, 0, 0);
    return d;
};

// ── 15 Buses ──────────────────────────────────────────────────────────────────

const buses = [
    { busNumber: 'MH-07-AB-1001', busName: 'Konkan Express', totalSeats: 40, seatLayout: '2x2', busType: 'AC', category: 'Sleeper' },
    { busNumber: 'MH-07-AB-1002', busName: 'Sindhudurg Travels', totalSeats: 36, seatLayout: '2x2', busType: 'AC', category: 'Sleeper' },
    { busNumber: 'MH-07-AB-1003', busName: 'Malvan Coastal Travels', totalSeats: 45, seatLayout: '2x3', busType: 'Non-AC', category: 'Seater' },
    { busNumber: 'MH-07-AB-1004', busName: 'Sawantwadi Express', totalSeats: 40, seatLayout: '2x2', busType: 'AC', category: 'Semi-Sleeper' },
    { busNumber: 'MH-07-AB-1005', busName: 'Kudal Royal Travels', totalSeats: 36, seatLayout: '2x2', busType: 'AC', category: 'Sleeper' },
    { busNumber: 'MH-07-AB-1006', busName: 'Devgad Highway Travels', totalSeats: 50, seatLayout: '2x3', busType: 'Non-AC', category: 'Seater' },
    { busNumber: 'MH-07-AB-1007', busName: 'Vengurla Roadways', totalSeats: 40, seatLayout: '2x2', busType: 'AC', category: 'Semi-Sleeper' },
    { busNumber: 'MH-07-AB-1008', busName: 'Konkan Royal Express', totalSeats: 36, seatLayout: '2x2', busType: 'AC', category: 'Sleeper' },
    { busNumber: 'MH-07-AB-1009', busName: 'Tarkarli Travels', totalSeats: 45, seatLayout: '2x3', busType: 'Non-AC', category: 'Seater' },
    { busNumber: 'MH-07-AB-1010', busName: 'Mumbai Konkan Express', totalSeats: 40, seatLayout: '2x2', busType: 'AC', category: 'Sleeper' },
    { busNumber: 'MH-07-AB-1011', busName: 'Kankavli Travels', totalSeats: 40, seatLayout: '2x2', busType: 'AC', category: 'Semi-Sleeper' },
    { busNumber: 'MH-07-AB-1012', busName: 'Coastal Night Rider', totalSeats: 36, seatLayout: '2x2', busType: 'AC', category: 'Sleeper' },
    { busNumber: 'MH-07-AB-1013', busName: 'Panvel Sindhudurg Travels', totalSeats: 50, seatLayout: '2x3', busType: 'Non-AC', category: 'Seater' },
    { busNumber: 'MH-07-AB-1014', busName: 'Konkan Luxury Coach', totalSeats: 40, seatLayout: '2x2', busType: 'AC', category: 'Sleeper' },
    { busNumber: 'MH-07-AB-1015', busName: 'Vaibhavwadi Express', totalSeats: 45, seatLayout: '2x3', busType: 'Non-AC', category: 'Seater' },
    { busNumber: 'MH-04-CD-1016', busName: 'Thane Konkan Travels', totalSeats: 40, seatLayout: '2x2', busType: 'AC', category: 'Sleeper' },
    { busNumber: 'MH-46-EF-1017', busName: 'Panvel Coastal Express', totalSeats: 36, seatLayout: '2x2', busType: 'AC', category: 'Semi-Sleeper' },
    { busNumber: 'MH-47-GH-1018', busName: 'Borivali Night Travels', totalSeats: 45, seatLayout: '2x3', busType: 'Non-AC', category: 'Seater' },
    { busNumber: 'MH-43-IJ-1019', busName: 'Navi Mumbai Konkan', totalSeats: 40, seatLayout: '2x2', busType: 'AC', category: 'Sleeper' },
    { busNumber: 'MH-07-KL-1020', busName: 'Sindhu Royal Coach', totalSeats: 36, seatLayout: '2x2', busType: 'AC', category: 'Sleeper' },
];


// ── 2 routes per bus (30 total) ───────────────────────────────────────────────
// Each entry: [source, destination, depTime, arrTime, price, daysFromNow]

const routeTemplates = [
    // Bus 0 - Konkan Express
    [
        ['Mumbai', 'Kudal', '18:00', '07:00', 900, 1],
        ['Kudal', 'Mumbai', '18:30', '07:30', 900, 2]
    ],

    // Bus 1 - Sindhudurg Travels
    [
        ['Borivali', 'Sawantwadi', '17:00', '07:00', 1000, 1],
        ['Sawantwadi', 'Borivali', '18:00', '08:00', 1000, 2]
    ],

    // Bus 2 - Malvan Coastal Travels
    [
        ['Mumbai', 'Malvan', '19:00', '08:00', 850, 1],
        ['Malvan', 'Mumbai', '18:00', '07:00', 850, 2]
    ],

    // Bus 3 - Sawantwadi Express
    [
        ['Thane', 'Sawantwadi', '18:30', '07:30', 950, 1],
        ['Sawantwadi', 'Thane', '18:00', '07:00', 950, 2]
    ],

    // Bus 4 - Kudal Royal Travels
    [
        ['Dadar', 'Kudal', '19:00', '07:30', 1100, 1],
        ['Kudal', 'Dadar', '18:30', '07:00', 1100, 2]
    ],

    // Bus 5 - Devgad Highway Travels
    [
        ['Mumbai', 'Devgad', '17:30', '08:00', 950, 1],
        ['Devgad', 'Mumbai', '18:00', '08:30', 950, 2]
    ],

    // Bus 6 - Vengurla Roadways
    [
        ['Panvel', 'Vengurla', '18:00', '07:00', 850, 1],
        ['Vengurla', 'Panvel', '18:30', '07:30', 850, 2]
    ],

    // Bus 7 - Konkan Royal Express
    [
        ['Mumbai', 'Kankavli', '20:00', '07:00', 800, 1],
        ['Kankavli', 'Mumbai', '19:00', '06:00', 800, 2]
    ],

    // Bus 8 - Tarkarli Travels
    [
        ['Borivali', 'Tarkarli', '17:30', '08:00', 1000, 1],
        ['Tarkarli', 'Borivali', '18:00', '08:30', 1000, 2]
    ],

    // Bus 9 - Mumbai Konkan Express
    [
        ['Mumbai', 'Sawantwadi', '19:30', '07:30', 950, 1],
        ['Sawantwadi', 'Mumbai', '19:00', '07:00', 950, 2]
    ],

    // Bus 10 - Kankavli Travels
    [
        ['Thane', 'Kankavli', '18:00', '06:30', 850, 1],
        ['Kankavli', 'Thane', '18:30', '07:00', 850, 2]
    ],

    // Bus 11 - Coastal Night Rider
    [
        ['Dadar', 'Malvan', '20:00', '08:30', 1200, 1],
        ['Malvan', 'Dadar', '19:30', '08:00', 1200, 2]
    ],

    // Bus 12 - Panvel Sindhudurg Travels
    [
        ['Panvel', 'Kudal', '19:00', '06:30', 750, 1],
        ['Kudal', 'Panvel', '18:00', '05:30', 750, 2]
    ],

    // Bus 13 - Konkan Luxury Coach
    [
        ['Mumbai', 'Vengurla', '18:00', '08:00', 1300, 1],
        ['Vengurla', 'Mumbai', '18:30', '08:30', 1300, 2]
    ],

    // Bus 14 - Vaibhavwadi Express
    [
        ['Mumbai', 'Vaibhavwadi', '17:00', '06:30', 800, 1],
        ['Vaibhavwadi', 'Mumbai', '18:00', '07:30', 800, 2]
    ],

    // Bus 15 - Thane Konkan Travels
    [
        ['Thane', 'Devgad', '18:00', '07:00', 950, 1],
        ['Devgad', 'Kalyan', '18:30', '07:30', 900, 2]
    ],

    // Bus 16 - Panvel Coastal Express
    [
        ['Panvel', 'Malvan', '19:00', '08:00', 1000, 1],
        ['Malvan', 'Vashi', '18:00', '07:00', 950, 2]
    ],

    // Bus 17 - Borivali Night Travels
    [
        ['Borivali', 'Kankavli', '17:30', '06:30', 900, 1],
        ['Kankavli', 'Andheri', '18:00', '07:00', 850, 2]
    ],

    // Bus 18 - Navi Mumbai Konkan
    [
        ['Vashi', 'Sawantwadi', '18:30', '07:30', 1050, 1],
        ['Sawantwadi', 'Thane', '18:00', '07:00', 1000, 2]
    ],

    // Bus 19 - Sindhu Royal Coach
    [
        ['Mumbai', 'Vengurla', '19:00', '08:00', 1200, 1],
        ['Vengurla', 'Panvel', '18:30', '07:30', 1100, 2]
    ]
];


// ── Main ──────────────────────────────────────────────────────────────────────
async function seed() {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Remove existing seeded buses (by bus numbers in our list)
    const busNumbers = buses.map(b => b.busNumber);
    const existing = await Bus.find({ busNumber: { $in: busNumbers } });
    if (existing.length > 0) {
        const ids = existing.map(b => b._id);
        await Route.deleteMany({ busId: { $in: ids } });
        await Bus.deleteMany({ busNumber: { $in: busNumbers } });
        console.log(`🗑  Removed ${existing.length} existing seeded buses and their routes`);
    }

    // Insert buses
    const insertedBuses = await Bus.insertMany(buses);
    console.log(`🚌 Inserted ${insertedBuses.length} buses`);

    // Insert routes
    const routeDocs = [];
    for (let i = 0; i < insertedBuses.length; i++) {
        const busId = insertedBuses[i]._id;
        for (const [src, dst, dep, arr, price, days] of routeTemplates[i]) {
            routeDocs.push({
                busId,
                source: src,
                destination: dst,
                departureDate: addDays(days),
                departureTime: dep,
                arrivalTime: arr,
                price,
                status: 'active'
            });
        }
    }
    await Route.insertMany(routeDocs);
    console.log(`🗺  Inserted ${routeDocs.length} routes`);

    console.log('🎉 Seeding complete!');
    await mongoose.disconnect();
}

seed().catch(err => {
    console.error('❌ Seed failed:', err.message);
    process.exit(1);
});
