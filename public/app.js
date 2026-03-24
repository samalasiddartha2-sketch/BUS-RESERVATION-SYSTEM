// API Base URL
const API_URL = 'http://localhost:3000/api';

// State Management
let currentBooking = {
    scheduleId: null,
    busDetails: null,
    selectedSeats: [],
    journeyDate: null,
    fare: 0
};

// Initialize App
document.addEventListener('DOMContentLoaded', async () => {
    await loadCities();
    setMinDate();
    setupEventListeners();
});

// Set minimum date to today
function setMinDate() {
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('journey-date').setAttribute('min', today);
}

// Load cities from API
async function loadCities() {
    try {
        const response = await fetch(`${API_URL}/cities`);
        const cities = await response.json();
        
        const sourceSelect = document.getElementById('source');
        const destSelect = document.getElementById('destination');
        
        cities.forEach(city => {
            sourceSelect.innerHTML += `<option value="${city}">${city}</option>`;
            destSelect.innerHTML += `<option value="${city}">${city}</option>`;
        });
    } catch (error) {
        console.error('Error loading cities:', error);
    }
}

// Setup Event Listeners
function setupEventListeners() {
    // Search Form
    document.getElementById('search-form').addEventListener('submit', handleSearch);
    
    // Passenger Form
    document.getElementById('passenger-form').addEventListener('submit', handleBooking);
    
    // Proceed to Booking
    document.getElementById('proceed-booking').addEventListener('click', () => {
        if (currentBooking.selectedSeats.length > 0) {
            showPassengerForm();
        }
    });
}

// Handle Bus Search
async function handleSearch(e) {
    e.preventDefault();
    
    const source = document.getElementById('source').value;
    const destination = document.getElementById('destination').value;
    const date = document.getElementById('journey-date').value;
    
    if (!source || !destination || !date) {
        alert('Please fill all fields');
        return;
    }
    
    if (source === destination) {
        alert('Source and destination cannot be the same');
        return;
    }
    
    currentBooking.journeyDate = date;
    
    const resultsDiv = document.getElementById('search-results');
    resultsDiv.innerHTML = '<div class="loading">🔍 Searching for buses...</div>';
    
    try {
        const response = await fetch(
            `${API_URL}/search-buses?source=${source}&destination=${destination}&date=${date}`
        );
        const buses = await response.json();
        
        if (buses.length === 0) {
            resultsDiv.innerHTML = `
                <div class="no-results">
                    <h3>No buses found</h3>
                    <p>Try searching for a different route or date</p>
                </div>
            `;
            return;
        }
        
        displayBuses(buses);
    } catch (error) {
        console.error('Error searching buses:', error);
        resultsDiv.innerHTML = '<div class="error-message">Failed to search buses. Please try again.</div>';
    }
}

// Display Buses
function displayBuses(buses) {
    const resultsDiv = document.getElementById('search-results');
    
    resultsDiv.innerHTML = buses.map(bus => `
        <div class="bus-card">
            <div class="bus-info">
                <div class="bus-header">
                    <span class="bus-name">${bus.bus_name}</span>
                    <span class="bus-type">${bus.bus_type}</span>
                </div>
                <div class="route-info">
                    <span class="route-location">${bus.source}</span>
                    <span class="route-arrow">→</span>
                    <span class="route-location">${bus.destination}</span>
                </div>
                <div class="bus-details">
                    <div class="detail-item">
                        <span class="detail-label">Departure</span>
                        <span class="detail-value">${formatTime(bus.departure_time)}</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">Arrival</span>
                        <span class="detail-value">${formatTime(bus.arrival_time)}</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">Duration</span>
                        <span class="detail-value">${bus.duration_hours} hrs</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">Bus Number</span>
                        <span class="detail-value">${bus.bus_number}</span>
                    </div>
                </div>
            </div>
            <div class="bus-action">
                <div class="fare-display">₹${bus.fare}</div>
                <div class="seats-available">${bus.available_seats} seats available</div>
                <button class="btn btn-primary" onclick="selectBus(${bus.schedule_id}, ${JSON.stringify(bus).replace(/"/g, '&quot;')})">
                    Select Seats
                </button>
            </div>
        </div>
    `).join('');
}

// Select Bus and Show Seats
async function selectBus(scheduleId, busDetails) {
    currentBooking.scheduleId = scheduleId;
    currentBooking.busDetails = busDetails;
    currentBooking.selectedSeats = [];
    
    // Display bus details
    document.getElementById('bus-details').innerHTML = `
        <h3>${busDetails.bus_name} - ${busDetails.bus_type}</h3>
        <div class="route-info">
            <span class="route-location">${busDetails.source}</span>
            <span class="route-arrow">→</span>
            <span class="route-location">${busDetails.destination}</span>
        </div>
        <p>Journey Date: ${formatDate(currentBooking.journeyDate)}</p>
    `;
    
    // Load seat layout
    try {
        const response = await fetch(
            `${API_URL}/available-seats/${scheduleId}?date=${currentBooking.journeyDate}`
        );
        const seatData = await response.json();
        
        renderSeatLayout(seatData);
        showSection('seat');
    } catch (error) {
        console.error('Error loading seats:', error);
        alert('Failed to load seat layout');
    }
}

// Render Seat Layout
function renderSeatLayout(seatData) {
    const seatLayout = document.getElementById('seat-layout');
    const { totalSeats, bookedSeats } = seatData;
    
    seatLayout.innerHTML = '';
    
    for (let i = 1; i <= totalSeats; i++) {
        const seat = document.createElement('div');
        seat.className = 'seat';
        seat.textContent = i;
        
        if (bookedSeats.includes(i)) {
            seat.classList.add('booked');
        } else {
            seat.classList.add('available');
            seat.addEventListener('click', () => toggleSeat(i, seat));
        }
        
        seatLayout.appendChild(seat);
    }
    
    updateBookingSummary();
}

// Toggle Seat Selection
function toggleSeat(seatNumber, seatElement) {
    const index = currentBooking.selectedSeats.indexOf(seatNumber);
    
    if (index > -1) {
        currentBooking.selectedSeats.splice(index, 1);
        seatElement.classList.remove('selected');
        seatElement.classList.add('available');
    } else {
        currentBooking.selectedSeats.push(seatNumber);
        seatElement.classList.remove('available');
        seatElement.classList.add('selected');
    }
    
    currentBooking.selectedSeats.sort((a, b) => a - b);
    updateBookingSummary();
}

// Update Booking Summary
function updateBookingSummary() {
    const seatsDisplay = document.getElementById('selected-seats-display');
    const fareDisplay = document.getElementById('total-fare-display');
    const proceedBtn = document.getElementById('proceed-booking');
    
    if (currentBooking.selectedSeats.length === 0) {
        seatsDisplay.textContent = 'None';
        fareDisplay.textContent = '₹0';
        proceedBtn.disabled = true;
    } else {
        seatsDisplay.textContent = currentBooking.selectedSeats.join(', ');
        const totalFare = currentBooking.selectedSeats.length * currentBooking.busDetails.fare;
        fareDisplay.textContent = `₹${totalFare}`;
        currentBooking.fare = totalFare;
        proceedBtn.disabled = false;
    }
}

// Show Passenger Form
function showPassengerForm() {
    const reviewContent = document.getElementById('booking-review-content');
    
    reviewContent.innerHTML = `
        <div class="review-item">
            <span>Bus:</span>
            <span>${currentBooking.busDetails.bus_name}</span>
        </div>
        <div class="review-item">
            <span>Route:</span>
            <span>${currentBooking.busDetails.source} → ${currentBooking.busDetails.destination}</span>
        </div>
        <div class="review-item">
            <span>Date:</span>
            <span>${formatDate(currentBooking.journeyDate)}</span>
        </div>
        <div class="review-item">
            <span>Seats:</span>
            <span>${currentBooking.selectedSeats.join(', ')}</span>
        </div>
        <div class="review-item">
            <span>Total Fare:</span>
            <span>₹${currentBooking.fare}</span>
        </div>
    `;
    
    showSection('passenger');
}

// Handle Booking
async function handleBooking(e) {
    e.preventDefault();
    
    const passengerName = document.getElementById('passenger-name').value;
    const passengerEmail = document.getElementById('passenger-email').value;
    const passengerPhone = document.getElementById('passenger-phone').value;
    
    const bookingData = {
        schedule_id: currentBooking.scheduleId,
        passenger_name: passengerName,
        passenger_email: passengerEmail,
        passenger_phone: passengerPhone,
        seat_numbers: currentBooking.selectedSeats.join(','),
        journey_date: currentBooking.journeyDate,
        total_fare: currentBooking.fare
    };
    
    try {
        const response = await fetch(`${API_URL}/bookings`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(bookingData)
        });
        
        const result = await response.json();
        
        if (response.ok) {
            showConfirmation(result.bookingId, bookingData);
        } else {
            alert(result.error || 'Booking failed');
        }
    } catch (error) {
        console.error('Error creating booking:', error);
        alert('Failed to create booking. Please try again.');
    }
}

// Show Confirmation
function showConfirmation(bookingId, bookingData) {
    const confirmationDetails = document.getElementById('confirmation-details');
    
    confirmationDetails.innerHTML = `
        <div class="confirmation-details">
            <div class="review-item">
                <span>Booking ID:</span>
                <span style="color: var(--primary-color); font-weight: 700;">#${bookingId}</span>
            </div>
            <div class="review-item">
                <span>Passenger:</span>
                <span>${bookingData.passenger_name}</span>
            </div>
            <div class="review-item">
                <span>Bus:</span>
                <span>${currentBooking.busDetails.bus_name}</span>
            </div>
            <div class="review-item">
                <span>Route:</span>
                <span>${currentBooking.busDetails.source} → ${currentBooking.busDetails.destination}</span>
            </div>
            <div class="review-item">
                <span>Journey Date:</span>
                <span>${formatDate(currentBooking.journeyDate)}</span>
            </div>
            <div class="review-item">
                <span>Seats:</span>
                <span>${currentBooking.selectedSeats.join(', ')}</span>
            </div>
            <div class="review-item">
                <span>Total Fare:</span>
                <span>₹${currentBooking.fare}</span>
            </div>
        </div>
        <p style="margin-top: 1rem; color: var(--text-secondary);">
            A confirmation email has been sent to ${bookingData.passenger_email}
        </p>
    `;
    
    // Reset form
    document.getElementById('passenger-form').reset();
    
    showSection('confirmation');
}

// Search Booking
async function searchBooking() {
    const bookingId = document.getElementById('booking-id-search').value;
    
    if (!bookingId) {
        alert('Please enter a booking ID');
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/bookings/${bookingId}`);
        
        if (!response.ok) {
            alert('Booking not found');
            return;
        }
        
        const booking = await response.json();
        displayBooking(booking);
    } catch (error) {
        console.error('Error fetching booking:', error);
        alert('Failed to fetch booking');
    }
}

// Display Booking
function displayBooking(booking) {
    const bookingsList = document.getElementById('bookings-list');
    
    bookingsList.innerHTML = `
        <div class="booking-card">
            <div class="booking-header">
                <span class="booking-id">Booking #${booking.booking_id}</span>
                <span class="booking-status ${booking.booking_status}">${booking.booking_status.toUpperCase()}</span>
            </div>
            <div class="booking-details-grid">
                <div class="detail-item">
                    <span class="detail-label">Passenger</span>
                    <span class="detail-value">${booking.passenger_name}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Email</span>
                    <span class="detail-value">${booking.passenger_email}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Phone</span>
                    <span class="detail-value">${booking.passenger_phone}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Bus</span>
                    <span class="detail-value">${booking.bus_name}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Route</span>
                    <span class="detail-value">${booking.source} → ${booking.destination}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Journey Date</span>
                    <span class="detail-value">${formatDate(booking.journey_date)}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Departure</span>
                    <span class="detail-value">${formatTime(booking.departure_time)}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Seats</span>
                    <span class="detail-value">${booking.seat_numbers}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Total Fare</span>
                    <span class="detail-value">₹${booking.total_fare}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Booked On</span>
                    <span class="detail-value">${formatDateTime(booking.booking_date)}</span>
                </div>
            </div>
            ${booking.booking_status === 'confirmed' ? `
                <button onclick="cancelBooking(${booking.booking_id})" class="btn btn-danger" style="margin-top: 1rem;">
                    Cancel Booking
                </button>
            ` : ''}
        </div>
    `;
}

// Cancel Booking
async function cancelBooking(bookingId) {
    if (!confirm('Are you sure you want to cancel this booking?')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/bookings/${bookingId}/cancel`, {
            method: 'PUT'
        });
        
        if (response.ok) {
            alert('Booking cancelled successfully');
            searchBooking();
        } else {
            alert('Failed to cancel booking');
        }
    } catch (error) {
        console.error('Error cancelling booking:', error);
        alert('Failed to cancel booking');
    }
}

// Show Section
function showSection(sectionName) {
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });
    
    document.getElementById(`${sectionName}-section`).classList.add('active');
    window.scrollTo(0, 0);
}

// Utility Functions
function formatTime(timeString) {
    const [hours, minutes] = timeString.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });
}

function formatDateTime(dateTimeString) {
    const date = new Date(dateTimeString);
    return date.toLocaleString('en-IN', { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}
