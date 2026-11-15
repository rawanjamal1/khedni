# Khedni معك 🚕

### A Smart Shared Transportation Platform

**CSCI426 – Advanced Web Development**

## Project Overview

Khedni معك is a web application designed to improve shared transportation between Danniyeh and Tripoli, Lebanon.

The platform aims to connect passengers with drivers and make ride scheduling easier, more organized, and more accessible.

This project is developed as part of the CSCI426 Advanced Web Development course.

## Features

- Modern, interactive user interface
- Passenger and driver role selection
- Interactive map using React Leaflet and OpenStreetMap
- Current location detection using the browser Geolocation API
- Travel direction selection between Danniyeh and Tripoli
- Ride scheduling with date and time selection
- Seat quantity selection (1–5 seats)
- Full-car booking option
- Ride request review before submission
- Navigation between multiple pages
- Theme customization

## Technologies Used

- React.js
- JavaScript (JSX)
- HTML5 and CSS3
- Vite
- React Router
- React Leaflet
- OpenStreetMap
- React DatePicker
- Git and GitHub
- Netlify

## Project Structure

```text
khedni/
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   ├── data/
│   ├── pages/
│   ├── styles/
│   ├── App.jsx
│   └── main.jsx
├── package.json
├── README.md
└── vite.config.js
```

## How to Run the Project

1. Clone the repository:

```bash
git clone https://github.com/rawanjamal1/khedni.git
```

2. Navigate to the project folder:

```bash
cd khedni
```

3. Install dependencies:

```bash
npm install
```

4. Start the development server:

```bash
npm run dev
```

5. Open the local URL displayed in the terminal.

## Live Demo

[View Khedni on Netlify](https://joyful-smakager-49c7de.netlify.app/)

## GitHub Repository

https://github.com/rawanjamal1/khedni

## Development Status

**Phase 1 – Frontend Development**

The current version demonstrates the application's user interface and passenger booking flow.

Booking confirmation is currently a frontend preview. Real driver assignment, database storage, authentication, and backend functionality are planned for future development.

## Future Improvements

- Backend development using Node.js
- Database integration
- User authentication
- Driver dashboard and ride management
- Passenger–driver matching
- Booking management and cancellation rules
- Real-time ride status updates

## Author

Rawan Jamal

CSCI426 – Advanced Web Development

## Project Screenshots

### Home Page

![Khedni Home Page](public/screenshots/home.png)

### Rides Page

![Khedni Rides Page](public/screenshots/rides.png)

### Passenger Booking

![Passenger Booking Review](public/screenshots/passenger.png)
