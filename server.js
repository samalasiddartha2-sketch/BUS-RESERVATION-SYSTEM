const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const db = require('./config/database');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));

// API Routes

// 1. Search buses by route and date
app.get('/api/search-buses', async (req, res) => {
    try {
        const { source, destination, date } = req.query;
        
        if (!source || !destination || !date) {
            return res.status(400).json({ error: 'Source, destination, and date are required' });
        }

        const query = `
            SELECT 
                bs.schedule_id,
                b.bus_number,
                b.bus_name,
                b.bus_type,
                b.total_seats,
                r.source,
                r.destination,
                r.fare,
                r.distance_km,
                r.duration_hours,
                bs.departure_time,
                bs.arrival_time,
                bs.available_days,
                COALESCE(COUNT(bk.booking_id), 0) as booked_seats
            FROM bus_schedules bs
            INNER JOIN buses b ON bs.bus_id = b.bus_id
            INNER JOIN routes r ON bs.route_id = r.route_id
            LEFT JOIN bookings bk ON bs.schedule_id = bk.schedule_id 
                AND bk.journey_date = ? 
                AND bk.booking_status = 'confirmed'
            WHERE r.source = ? AND r.destination = ?
            GROUP BY bs.schedule_id, b.bus_id, r.route_id
            HAVING (b.total_seats - booked_seats) > 0
        `;

        const [buses] = await db.query(query, [date, source, destination]);
        
        // Calculate available seats
        const results = buses.map(bus => ({
            ...bus,
            available_seats: bus.total_seats - bus.booked_seats
        }));

        res.json(results);
    } catch (error) {
        console.error('Error searching buses:', error);
        res.status(500).json({ error: 'Failed to search buses' });
    }
});

// 2. Get available seats for a schedule
app.get('/api/available-seats/:scheduleId', async (req, res) => {
    try {
        const { scheduleId } = req.params;
        const { date } = req.query;

        if (!date) {
            return res.status(400).json({ error: 'Date is required' });
        }

        // Get total seats
        const [scheduleInfo] = await db.query(`
            SELECT b.total_seats
            FROM bus_schedules bs
            INNER JOIN buses b ON bs.bus_id = b.bus_id
            WHERE bs.schedule_id = ?
        `, [scheduleId]);

        if (scheduleInfo.length === 0) {
            return res.status(404).json({ error: 'Schedule not found' });
        }

        const totalSeats = scheduleInfo[0].total_seats;

        // Get booked seats
        const [bookings] = await db.query(`
            SELECT seat_numbers
            FROM bookings
            WHERE schedule_id = ? AND journey_date = ? AND booking_status = 'confirmed'
        `, [scheduleId, date]);

        const bookedSeats = bookings.reduce((acc, booking) => {
            const seats = booking.seat_numbers.split(',').map(s => parseInt(s.trim()));
            return [...acc, ...seats];
        }, []);

        res.json({
            totalSeats,
            bookedSeats,
            availableSeats: totalSeats - bookedSeats.length
        });
    } catch (error) {
        console.error('Error fetching available seats:', error);
        res.status(500).json({ error: 'Failed to fetch available seats' });
    }
});

// 3. Create a booking
app.post('/api/bookings', async (req, res) => {
    try {
        const {
            schedule_id,
            passenger_name,
            passenger_email,
            passenger_phone,
            seat_numbers,
            journey_date,
            total_fare
        } = req.body;

        // Validate required fields
        if (!schedule_id || !passenger_name || !passenger_email || !passenger_phone || 
            !seat_numbers || !journey_date || !total_fare) {
            return res.status(400).json({ error: 'All fields are required' });
        }

        // Check if seats are available
        const seatArray = seat_numbers.split(',').map(s => parseInt(s.trim()));
        
        const [bookings] = await db.query(`
            SELECT seat_numbers
            FROM bookings
            WHERE schedule_id = ? AND journey_date = ? AND booking_status = 'confirmed'
        `, [schedule_id, journey_date]);

        const bookedSeats = bookings.reduce((acc, booking) => {
            const seats = booking.seat_numbers.split(',').map(s => parseInt(s.trim()));
            return [...acc, ...seats];
        }, []);

        const conflictSeats = seatArray.filter(seat => bookedSeats.includes(seat));
        
        if (conflictSeats.length > 0) {
            return res.status(400).json({ 
                error: 'Some seats are already booked',
                conflictSeats 
            });
        }

        // Insert booking
        const [result] = await db.query(`
            INSERT INTO bookings 
            (schedule_id, passenger_name, passenger_email, passenger_phone, 
             seat_numbers, journey_date, total_fare, booking_status)
            VALUES (?, ?, ?, ?, ?, ?, ?, 'confirmed')
        `, [schedule_id, passenger_name, passenger_email, passenger_phone, 
            seat_numbers, journey_date, total_fare]);

        res.status(201).json({
            message: 'Booking created successfully',
            bookingId: result.insertId
        });
    } catch (error) {
        console.error('Error creating booking:', error);
        res.status(500).json({ error: 'Failed to create booking' });
    }
});

// 4. Get booking details
app.get('/api/bookings/:bookingId', async (req, res) => {
    try {
        const { bookingId } = req.params;

        const [bookings] = await db.query(`
            SELECT 
                bk.*,
                b.bus_number,
                b.bus_name,
                b.bus_type,
                r.source,
                r.destination,
                bs.departure_time,
                bs.arrival_time
            FROM bookings bk
            INNER JOIN bus_schedules bs ON bk.schedule_id = bs.schedule_id
            INNER JOIN buses b ON bs.bus_id = b.bus_id
            INNER JOIN routes r ON bs.route_id = r.route_id
            WHERE bk.booking_id = ?
        `, [bookingId]);

        if (bookings.length === 0) {
            return res.status(404).json({ error: 'Booking not found' });
        }

        res.json(bookings[0]);
    } catch (error) {
        console.error('Error fetching booking:', error);
        res.status(500).json({ error: 'Failed to fetch booking' });
    }
});

// 5. Cancel booking
app.put('/api/bookings/:bookingId/cancel', async (req, res) => {
    try {
        const { bookingId } = req.params;

        const [result] = await db.query(`
            UPDATE bookings
            SET booking_status = 'cancelled'
            WHERE booking_id = ? AND booking_status = 'confirmed'
        `, [bookingId]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Booking not found or already cancelled' });
        }

        res.json({ message: 'Booking cancelled successfully' });
    } catch (error) {
        console.error('Error cancelling booking:', error);
        res.status(500).json({ error: 'Failed to cancel booking' });
    }
});

// 6. Get all unique cities (for dropdowns)
app.get('/api/cities', async (req, res) => {
    try {
        const [cities] = await db.query(`
            SELECT DISTINCT source as city FROM routes
            UNION
            SELECT DISTINCT destination as city FROM routes
            ORDER BY city
        `);

        res.json(cities.map(c => c.city));
    } catch (error) {
        console.error('Error fetching cities:', error);
        res.status(500).json({ error: 'Failed to fetch cities' });
    }
});

// Serve index.html for root route
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start server
app.listen(PORT, () => {
    console.log(`\n🚌 Bus Reservation System`);
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`Database: ${process.env.DB_NAME || 'bus_reservation'}\n`);
});
