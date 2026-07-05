# Delhi Peak Electricity Demand Prediction Dashboard

A premium, interactive web application dashboard analyzing and forecasting Delhi's electricity load. The project features real-time weather analytics, historical demand charts, dynamic scenario simulators, and hourly forecast sheets.

## Features

- **Real-Time Weather Integration**: Fetches current temperature, humidity, dew point, pressure, and wind speed in Delhi via OpenWeatherMap API (with automated offline/mock database fallback).
- **Interactive Load Forecast**: Visualizes a 24-hour timeline of actual and predicted load in Megawatts (MW) using custom interactive Recharts lines.
- **KPI Metrics Tracker**: Displays peak loads, peak hours, average loads, and performance change vs. yesterday.
- **Scenario Simulator**: Allows you to simulate different dates, scenario types (Normal vs. High Temp), temperatures, and humidity percentages to predict electricity load and see confidence ratings.
- **Hourly Forecast Table**: Lists upcoming hourly forecasts with search/sort capabilities and CSV Export options.
- **PNG Chart Exporters**: Exports forecast charts as high-resolution PNG images.
- **Adaptive Dark Mode Toggle**: Responsive dark mode styling optimized for premium design standards.

## Project Structure

```text
├── index.html                  # Main HTML entry document
├── package.json                # Project dependencies and run scripts
├── vite.config.js              # Vite server configuration
├── tailwind.config.js          # Tailwind CSS style configuration
├── postcss.config.js           # PostCSS setup (Tailwind + Autoprefixer)
└── src
    ├── main.jsx                # React app renderer
    ├── index.css               # Styling entry linking Tailwind layers
    ├── api.js                  # Weather API integrations and simulation math
    └── App.jsx                 # Dashboard components, simulation forms, and layouts
```

## Setup & Running Locally

Ensure you have [Node.js](https://nodejs.org/) installed on your machine.

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Run in Development Mode**:
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173` in your browser.

3. **Build for Production**:
   ```bash
   npm run build
   ```
   This generates optimized production assets in the `dist/` directory.

4. **Preview Production Build**:
   ```bash
   npm run preview
   ```
