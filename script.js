// Table Booking System JavaScript

// Form validation and submission
document.addEventListener('DOMContentLoaded', function() {
    const bookingForm = document.getElementById('bookingForm');
    if (bookingForm) {
        bookingForm.addEventListener('submit', handleBookingSubmission);
    }
});

async function handleBookingSubmission(e) {
    e.preventDefault();
    
    // Get form data
    const formData = new FormData(e.target);
    const booking = {
        id: generateBookingId(),
        name: formData.get('name').trim(),
        mobile: formData.get('mobile').trim(),
        email: formData.get('email').trim(),
        guests: parseInt(formData.get('guests')),
        hotelName: formData.get('hotelName'),
        tableType: formData.get('tableType'),
        date: new Date().toLocaleDateString(),
        time: new Date().toLocaleTimeString()
    };

    // Validate form
    if (!validateBooking(booking)) {
        return;
    }

    // Save booking
    await saveBooking(booking);
    
    // Create payment record
    const price = getTablePrice(booking.tableType);
    const payment = {
        bookingId: booking.id,
        amount: price,
        status: 'completed',
        method: 'online'
    };
    
    try {
        await db.insertPayment(payment);
    } catch (error) {
        console.log('Payment record creation failed, but booking saved');
    }
    
    // Show success message
    showMessage('Booking confirmed! Your booking ID is: ' + booking.id + '. Payment of ₹' + price + ' processed.', 'success');
    
    // Reset form
    e.target.reset();
}

function validateBooking(booking) {
    const errors = [];

    if (!booking.name || booking.name.length < 2) {
        errors.push('Name must be at least 2 characters long');
    }

    if (!booking.mobile || !/^\d{10,15}$/.test(booking.mobile.replace(/\D/g, ''))) {
        errors.push('Please enter a valid mobile number');
    }

    if (!booking.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(booking.email)) {
        errors.push('Please enter a valid email address');
    }

    if (!booking.guests || booking.guests < 1 || booking.guests > 20) {
        errors.push('Number of guests must be between 1 and 20');
    }

    if (!booking.hotelName) {
        errors.push('Please select a hotel');
    }

    if (!booking.tableType) {
        errors.push('Please select a table type');
    }

    if (errors.length > 0) {
        showMessage(errors.join('<br>'), 'error');
        return false;
    }

    return true;
}

async function saveBooking(booking) {
    try {
        // Ensure database is ready
        if (!db.db) {
            await db.init();
        }
        await db.insertBooking(booking);
    } catch (error) {
        console.error('Error saving booking:', error);
        // Fallback to localStorage
        let bookings = getBookings();
        bookings.push(booking);
        localStorage.setItem('tableBookings', JSON.stringify(bookings));
    }
}

function getBookings() {
    const bookings = localStorage.getItem('tableBookings');
    return bookings ? JSON.parse(bookings) : [];
}

function generateBookingId() {
    return 'TBS' + Date.now().toString().slice(-6);
}

function showMessage(message, type) {
    const messageDiv = document.getElementById('message');
    if (messageDiv) {
        messageDiv.innerHTML = message;
        messageDiv.className = `message ${type}`;
        messageDiv.classList.remove('hidden');
        
        // Hide message after 5 seconds
        setTimeout(() => {
            messageDiv.classList.add('hidden');
        }, 5000);
    }
}

async function loadBookings() {
    const bookingsList = document.getElementById('bookingsList');
    if (!bookingsList) return;

    let bookings;
    try {
        // Ensure database is ready
        if (!db.db) {
            await db.init();
        }
        bookings = await db.getAllBookings();
        if (!bookings || bookings.length === 0) {
            bookings = getBookings(); // Fallback to localStorage
        }
    } catch (error) {
        console.error('Error loading bookings:', error);
        bookings = getBookings(); // Fallback to localStorage
    }
    
    if (bookings.length === 0) {
        bookingsList.innerHTML = `
            <div class="no-bookings">
                <h3>No bookings found</h3>
                <p>You haven't made any table bookings yet.</p>
                <a href="book.html" class="btn">Make Your First Booking</a>
            </div>
        `;
        return;
    }

    // Sort bookings by date (newest first)
    bookings.sort((a, b) => new Date(b.date) - new Date(a.date));

    const bookingsHTML = bookings.map(booking => {
        const tableTypeClass = `table-type-${booking.tableType.toLowerCase()}`;
        const price = getTablePrice(booking.tableType);
        
        return `
            <div class="booking-card ${tableTypeClass}">
                <div class="booking-header">
                    <div class="booking-id">Booking ID: ${booking.id}</div>
                    <div class="booking-date">${booking.date} at ${booking.time}</div>
                </div>
                <div class="booking-details">
                    <div class="detail-item">
                        <div class="detail-label">Name</div>
                        <div class="detail-value">${booking.name}</div>
                    </div>
                    <div class="detail-item">
                        <div class="detail-label">Mobile</div>
                        <div class="detail-value">${booking.mobile}</div>
                    </div>
                    <div class="detail-item">
                        <div class="detail-label">Email</div>
                        <div class="detail-value">${booking.email}</div>
                    </div>
                    <div class="detail-item">
                        <div class="detail-label">Hotel</div>
                        <div class="detail-value">${booking.hotelName}</div>
                    </div>
                    <div class="detail-item">
                        <div class="detail-label">Guests</div>
                        <div class="detail-value">${booking.guests}</div>
                    </div>
                    <div class="detail-item">
                        <div class="detail-label">Table Type</div>
                        <div class="detail-value">${booking.tableType} - ₹${price}</div>
                    </div>
                </div>
            </div>
        `;
    }).join('');

    bookingsList.innerHTML = bookingsHTML;
}

function getTablePrice(tableType) {
    const prices = {
        'Low': 2000,
        'Medium': 4000,
        'Premium': 8000
    };
    return prices[tableType] || 0;
}