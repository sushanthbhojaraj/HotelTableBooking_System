// Complete SQL-like database using IndexedDB
class SimpleDB {
    constructor() {
        this.dbName = 'HotelBookingDB';
        this.version = 2;
        this.db = null;
    }

    async init() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.dbName, this.version);
            
            request.onerror = () => reject(request.error);
            request.onsuccess = () => {
                this.db = request.result;
                this.seedData();
                resolve();
            };
            
            request.onupgradeneeded = (event) => {
                const db = event.target.result;
                
                // Create users table
                if (!db.objectStoreNames.contains('users')) {
                    const userStore = db.createObjectStore('users', { keyPath: 'email' });
                    userStore.createIndex('name', 'name', { unique: false });
                    userStore.createIndex('createdAt', 'createdAt', { unique: false });
                }
                
                // Create bookings table
                if (!db.objectStoreNames.contains('bookings')) {
                    const bookingStore = db.createObjectStore('bookings', { keyPath: 'id' });
                    bookingStore.createIndex('email', 'email', { unique: false });
                    bookingStore.createIndex('hotelName', 'hotelName', { unique: false });
                    bookingStore.createIndex('tableType', 'tableType', { unique: false });
                    bookingStore.createIndex('date', 'date', { unique: false });
                }
                
                // Create hotels table
                if (!db.objectStoreNames.contains('hotels')) {
                    const hotelStore = db.createObjectStore('hotels', { keyPath: 'id', autoIncrement: true });
                    hotelStore.createIndex('name', 'name', { unique: true });
                    hotelStore.createIndex('location', 'location', { unique: false });
                }
                
                // Create tables table
                if (!db.objectStoreNames.contains('tables')) {
                    const tableStore = db.createObjectStore('tables', { keyPath: 'id', autoIncrement: true });
                    tableStore.createIndex('type', 'type', { unique: false });
                    tableStore.createIndex('hotelId', 'hotelId', { unique: false });
                }
                
                // Create payments table
                if (!db.objectStoreNames.contains('payments')) {
                    const paymentStore = db.createObjectStore('payments', { keyPath: 'id', autoIncrement: true });
                    paymentStore.createIndex('bookingId', 'bookingId', { unique: false });
                    paymentStore.createIndex('status', 'status', { unique: false });
                }
            };
        });
    }

    async seedData() {
        try {
            // Seed hotels data
            const hotels = await this.getAllHotels();
            if (!hotels || hotels.length === 0) {
            const hotelData = [
                { name: 'Udupi Krishna Hotel', location: 'Udupi', description: 'Authentic South Indian cuisine', rating: 4.5 },
                { name: 'Bangalore Taj Hotel', location: 'Bangalore', description: 'Premium dining experience', rating: 4.8 },
                { name: 'Mysuru Bene Dose Hotel', location: 'Mysuru', description: 'Famous for crispy dosas', rating: 4.3 },
                { name: 'Mathura Hotel', location: 'Mathura', description: 'Divine dining experience', rating: 4.6 }
            ];
            
            for (const hotel of hotelData) {
                await this.insertHotel(hotel);
            }
        }
        
        // Seed tables data
        const tables = await this.getAllTables();
        if (!tables || tables.length === 0) {
            const tableData = [
                { type: 'Low', capacity: 4, price: 2000, hotelId: 1 },
                { type: 'Medium', capacity: 6, price: 4000, hotelId: 1 },
                { type: 'Premium', capacity: 8, price: 8000, hotelId: 1 },
                { type: 'Low', capacity: 4, price: 2000, hotelId: 2 },
                { type: 'Medium', capacity: 6, price: 4000, hotelId: 2 },
                { type: 'Premium', capacity: 8, price: 8000, hotelId: 2 }
            ];
            
            for (const table of tableData) {
                await this.insertTable(table);
            }
        }
        } catch (error) {
            console.error('Error seeding data:', error);
        }
    }

    async insertUser(user) {
        const transaction = this.db.transaction(['users'], 'readwrite');
        const store = transaction.objectStore('users');
        user.createdAt = new Date().toISOString();
        return store.add(user);
    }

    async getUser(email) {
        const transaction = this.db.transaction(['users'], 'readonly');
        const store = transaction.objectStore('users');
        return new Promise((resolve) => {
            const request = store.get(email);
            request.onsuccess = () => resolve(request.result);
        });
    }

    async insertBooking(booking) {
        const transaction = this.db.transaction(['bookings'], 'readwrite');
        const store = transaction.objectStore('bookings');
        booking.createdAt = new Date().toISOString();
        booking.status = 'confirmed';
        return store.add(booking);
    }

    async getAllBookings() {
        const transaction = this.db.transaction(['bookings'], 'readonly');
        const store = transaction.objectStore('bookings');
        return new Promise((resolve) => {
            const request = store.getAll();
            request.onsuccess = () => resolve(request.result);
        });
    }

    async getAllUsers() {
        const transaction = this.db.transaction(['users'], 'readonly');
        const store = transaction.objectStore('users');
        return new Promise((resolve) => {
            const request = store.getAll();
            request.onsuccess = () => resolve(request.result);
        });
    }

    async insertHotel(hotel) {
        const transaction = this.db.transaction(['hotels'], 'readwrite');
        const store = transaction.objectStore('hotels');
        return store.add(hotel);
    }

    async getAllHotels() {
        const transaction = this.db.transaction(['hotels'], 'readonly');
        const store = transaction.objectStore('hotels');
        return new Promise((resolve) => {
            const request = store.getAll();
            request.onsuccess = () => resolve(request.result);
        });
    }

    async insertTable(table) {
        const transaction = this.db.transaction(['tables'], 'readwrite');
        const store = transaction.objectStore('tables');
        return store.add(table);
    }

    async getAllTables() {
        const transaction = this.db.transaction(['tables'], 'readonly');
        const store = transaction.objectStore('tables');
        return new Promise((resolve) => {
            const request = store.getAll();
            request.onsuccess = () => resolve(request.result);
        });
    }

    async insertPayment(payment) {
        const transaction = this.db.transaction(['payments'], 'readwrite');
        const store = transaction.objectStore('payments');
        payment.createdAt = new Date().toISOString();
        return store.add(payment);
    }

    async getAllPayments() {
        const transaction = this.db.transaction(['payments'], 'readonly');
        const store = transaction.objectStore('payments');
        return new Promise((resolve) => {
            const request = store.getAll();
            request.onsuccess = () => resolve(request.result);
        });
    }

    async getBookingsByHotel(hotelName) {
        const transaction = this.db.transaction(['bookings'], 'readonly');
        const store = transaction.objectStore('bookings');
        const index = store.index('hotelName');
        return new Promise((resolve) => {
            const request = index.getAll(hotelName);
            request.onsuccess = () => resolve(request.result);
        });
    }

    async deleteBooking(bookingId) {
        const transaction = this.db.transaction(['bookings'], 'readwrite');
        const store = transaction.objectStore('bookings');
        return store.delete(bookingId);
    }

    async updateBookingStatus(bookingId, status) {
        const transaction = this.db.transaction(['bookings'], 'readwrite');
        const store = transaction.objectStore('bookings');
        const booking = await new Promise((resolve) => {
            const request = store.get(bookingId);
            request.onsuccess = () => resolve(request.result);
        });
        if (booking) {
            booking.status = status;
            return store.put(booking);
        }
    }
}

// Initialize database
const db = new SimpleDB();
let dbInitialized = false;

// Initialize database with retry mechanism
async function initializeDatabase() {
    try {
        await db.init();
        dbInitialized = true;
        console.log('Database initialized successfully');
    } catch (error) {
        console.error('Database initialization failed:', error);
        // Retry after 1 second
        setTimeout(initializeDatabase, 1000);
    }
}

// Start database initialization
initializeDatabase();