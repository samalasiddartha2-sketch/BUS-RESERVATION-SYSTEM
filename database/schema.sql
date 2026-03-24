-- Create Database
CREATE DATABASE IF NOT EXISTS bus_reservation;
USE bus_reservation;

-- Buses Table
CREATE TABLE IF NOT EXISTS buses (
    bus_id INT PRIMARY KEY AUTO_INCREMENT,
    bus_number VARCHAR(20) UNIQUE NOT NULL,
    bus_name VARCHAR(100) NOT NULL,
    bus_type VARCHAR(50) NOT NULL,
    total_seats INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Routes Table
CREATE TABLE IF NOT EXISTS routes (
    route_id INT PRIMARY KEY AUTO_INCREMENT,
    source VARCHAR(100) NOT NULL,
    destination VARCHAR(100) NOT NULL,
    distance_km DECIMAL(10,2),
    duration_hours DECIMAL(5,2),
    fare DECIMAL(10,2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Bus Schedules Table
CREATE TABLE IF NOT EXISTS bus_schedules (
    schedule_id INT PRIMARY KEY AUTO_INCREMENT,
    bus_id INT NOT NULL,
    route_id INT NOT NULL,
    departure_time TIME NOT NULL,
    arrival_time TIME NOT NULL,
    available_days VARCHAR(50) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (bus_id) REFERENCES buses(bus_id),
    FOREIGN KEY (route_id) REFERENCES routes(route_id)
);

-- Bookings Table
CREATE TABLE IF NOT EXISTS bookings (
    booking_id INT PRIMARY KEY AUTO_INCREMENT,
    schedule_id INT NOT NULL,
    passenger_name VARCHAR(100) NOT NULL,
    passenger_email VARCHAR(100) NOT NULL,
    passenger_phone VARCHAR(15) NOT NULL,
    seat_numbers VARCHAR(200) NOT NULL,
    journey_date DATE NOT NULL,
    total_fare DECIMAL(10,2) NOT NULL,
    booking_status VARCHAR(20) DEFAULT 'confirmed',
    booking_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (schedule_id) REFERENCES bus_schedules(schedule_id)
);

-- Insert Sample Data

-- Sample Buses
INSERT INTO buses (bus_number, bus_name, bus_type, total_seats) VALUES
('TS-01-AB-1234', 'Express Traveller', 'AC Sleeper', 40),
('TS-01-AB-5678', 'Royal Voyager', 'AC Seater', 45),
('TS-01-AB-9012', 'City Connect', 'Non-AC Seater', 50),
('TS-01-AB-3456', 'Premium Deluxe', 'AC Sleeper', 35),
('TS-01-AB-7890', 'Metro Express', 'AC Seater', 40);

-- Sample Routes
INSERT INTO routes (source, destination, distance_km, duration_hours, fare) VALUES
('Hyderabad', 'Bangalore', 569.00, 8.50, 800.00),
('Hyderabad', 'Vijayawada', 275.00, 4.50, 400.00),
('Hyderabad', 'Chennai', 626.00, 9.00, 900.00),
('Bangalore', 'Chennai', 346.00, 6.00, 600.00),
('Hyderabad', 'Mumbai', 711.00, 12.00, 1200.00),
('Vijayawada', 'Chennai', 430.00, 7.00, 650.00);

-- Sample Bus Schedules
INSERT INTO bus_schedules (bus_id, route_id, departure_time, arrival_time, available_days) VALUES
(1, 1, '22:00:00', '06:30:00', 'Daily'),
(2, 2, '08:00:00', '12:30:00', 'Daily'),
(3, 3, '21:00:00', '06:00:00', 'Daily'),
(4, 4, '23:00:00', '05:00:00', 'Daily'),
(5, 5, '18:00:00', '06:00:00', 'Daily'),
(1, 2, '14:00:00', '18:30:00', 'Mon,Wed,Fri'),
(2, 1, '20:00:00', '04:30:00', 'Daily');

-- Create indexes for better performance
CREATE INDEX idx_bookings_date ON bookings(journey_date);
CREATE INDEX idx_bookings_schedule ON bookings(schedule_id);
CREATE INDEX idx_routes_source_dest ON routes(source, destination);
