# 🚌 Bus Ticket Reservation System

A full-stack web application for bus ticket booking with HTML frontend, Node.js backend, and MySQL database.

## Features

- 🔍 Search buses by route and date
- 💺 Interactive seat selection
- 📝 Passenger information management
- ✅ Booking confirmation
- 🔎 View and manage bookings
- ❌ Cancel bookings
- 📱 Responsive design

## Tech Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Backend**: Node.js, Express.js
- **Database**: MySQL
- **Additional**: CORS, Body-Parser, dotenv

## Prerequisites

You need only these two tools (no XAMPP required):

- **VS Code** ✓ (already installed)
- **MySQL** ✓ (already installed)

That's it! Node.js packages will be installed automatically using npm.

## Installation & Setup

### Step 1: Open Project in VS Code

1. Extract the project folder
2. Open VS Code
3. Click `File` → `Open Folder`
4. Select the `bus-reservation` folder

### Step 2: Install Dependencies

Open VS Code Terminal (`Terminal` → `New Terminal` or `Ctrl + ~`) and run:

```bash
npm install
```

This will install all required Node.js packages (Express, MySQL driver, etc.).

### Step 3: Setup MySQL Database

Make sure MySQL is running. Then choose ONE method:

**Method A - MySQL Workbench:**
1. Open MySQL Workbench
2. Connect to your local server
3. Open file: `database/schema.sql`
4. Click Execute (⚡) button

**Method B - Command Line:**

Open VS Code Terminal and run:

```bash
mysql -u root -p
```

Enter your password, then copy and paste the entire contents of `database/schema.sql` into the MySQL prompt.

This will:
- Create the `bus_reservation` database
- Create all required tables
- Insert sample data

### Step 4: Configure Environment Variables

1. In VS Code, rename `.env.example` to `.env`
2. Open `.env` and change your MySQL password on this line:

   ```env
   DB_PASSWORD=your_mysql_password
   ```
   
   Replace `your_mysql_password` with your actual MySQL password.

The complete `.env` file should look like:

   ```env
   PORT=3000
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=myactualpassword
   DB_NAME=bus_reservation
   ```

### Step 5: Start the Application

In VS Code Terminal, run:

```bash
npm start
```

Or for development with auto-reload:

```bash
npm run dev
```

You should see:

```
🚌 Bus Reservation System
Server running on http://localhost:3000
Database: bus_reservation
✓ Database connected successfully
```

### Step 6: Access the Application

Open your browser and navigate to:

```
http://localhost:3000
```

## Project Structure

```
bus-reservation/
├── config/
│   └── database.js          # Database connection configuration
├── database/
│   └── schema.sql           # Database schema and sample data
├── public/
│   ├── index.html           # Main HTML page
│   ├── styles.css           # Styling
│   └── app.js               # Frontend JavaScript
├── .env.example             # Environment variables template
├── package.json             # Node.js dependencies
├── server.js                # Express server and API routes
└── README.md                # Documentation
```

## API Endpoints

### 1. Search Buses
```
GET /api/search-buses?source={city}&destination={city}&date={YYYY-MM-DD}
```

### 2. Get Available Seats
```
GET /api/available-seats/{scheduleId}?date={YYYY-MM-DD}
```

### 3. Create Booking
```
POST /api/bookings
Body: {
  schedule_id, passenger_name, passenger_email, 
  passenger_phone, seat_numbers, journey_date, total_fare
}
```

### 4. Get Booking Details
```
GET /api/bookings/{bookingId}
```

### 5. Cancel Booking
```
PUT /api/bookings/{bookingId}/cancel
```

### 6. Get Cities
```
GET /api/cities
```

## Usage Guide

### Booking a Ticket

1. **Search for Buses**
   - Select source city
   - Select destination city
   - Choose journey date
   - Click "Search Buses"

2. **Select Seats**
   - Click "Select Seats" on your preferred bus
   - Click on available seats to select them
   - Selected seats will turn blue
   - Click "Proceed to Book"

3. **Enter Passenger Details**
   - Fill in name, email, and phone number
   - Review booking summary
   - Click "Confirm Booking"

4. **Booking Confirmation**
   - Note your Booking ID
   - Confirmation details will be displayed

### Managing Bookings

1. Click "My Bookings" in the navigation
2. Enter your Booking ID
3. Click "Search"
4. View booking details
5. Click "Cancel Booking" if needed

## Sample Data

The database comes with sample data:

**Routes Available:**
- Hyderabad → Bangalore
- Hyderabad → Vijayawada
- Hyderabad → Chennai
- Bangalore → Chennai
- Hyderabad → Mumbai
- Vijayawada → Chennai

**Bus Types:**
- AC Sleeper
- AC Seater
- Non-AC Seater

## Troubleshooting

### Database Connection Error

**Error**: `Error connecting to database`

**Solution**:
- Check if MySQL is running
- Verify credentials in `.env` file
- Ensure database `bus_reservation` exists

### Port Already in Use

**Error**: `Port 3000 is already in use`

**Solution**:
- Change PORT in `.env` file to 3001 or another available port
- Or stop the process using port 3000

### Cannot Find Module

**Error**: `Cannot find module 'express'`

**Solution**:
- Run `npm install` again
- Delete `node_modules` folder and `package-lock.json`
- Run `npm install` again

### CORS Error

**Error**: `Access to fetch blocked by CORS policy`

**Solution**:
- Ensure server is running on `http://localhost:3000`
- Check that CORS is enabled in `server.js`

## Development Tips

### VS Code Extensions (Recommended)

- **ES7+ React/Redux/React-Native snippets** - Code snippets
- **Prettier** - Code formatter
- **Live Server** - For HTML preview
- **MySQL** - Database management

### Testing the Application

1. **Test Search Functionality**
   - Try different routes
   - Test with past dates (should not allow)
   - Test with same source and destination

2. **Test Seat Selection**
   - Select multiple seats
   - Try to select already booked seats
   - Verify fare calculation

3. **Test Booking Creation**
   - Submit with valid data
   - Try duplicate seat booking
   - Verify email validation

## Future Enhancements

- User authentication and login
- Payment gateway integration
- Email notifications
- Bus operator dashboard
- Route management interface
- Real-time seat availability updates
- Mobile app version

## Database Schema

### Tables

1. **buses** - Bus information
2. **routes** - Travel routes with fare
3. **bus_schedules** - Bus schedules for routes
4. **bookings** - Passenger bookings

### Relationships

- `bus_schedules` references `buses` and `routes`
- `bookings` references `bus_schedules`

## Support

For issues or questions:
- Check the Troubleshooting section
- Review the code comments
- Verify all prerequisites are installed

## License

This project is open source and available for educational purposes.

---

**Built with ❤️ for learning purposes**
