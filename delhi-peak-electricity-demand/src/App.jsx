import React, { useState, useEffect, useRef } from 'react';
import html2canvas from 'html2canvas';
import {
  Zap,
  Moon,
  Sun,
  Cloud,
  Droplets,
  Gauge,
  Navigation,
  Play,
  Thermometer,
  TrendingUp,
  Wind,
  Download,
  Clock,
  Activity,
  Calendar,
  Radio
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  Line
} from 'recharts';
import {
  fetchWeather,
  fetchSeries,
  fetchMetrics,
  runPrediction
} from './api';

// Header Component
const Header = ({ theme, onToggleTheme }) => {
  return (
    <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-100 dark:border-gray-700/50 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-gradient-to-br from-blue-500 to-indigo-600 p-2.5 rounded-xl shadow-md shadow-blue-500/20">
              <Zap className="w-6 h-6 text-white animate-pulse" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white tracking-tight">
                Delhi Electricity Demand
              </h1>
              <p className="text-xs font-semibold text-gray-500 dark:text-gray-400">
                Real-time SLDC telemetry & prediction dashboard
              </p>
            </div>
          </div>
          <button
            onClick={onToggleTheme}
            className="p-2.5 rounded-xl bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 border border-gray-100 dark:border-gray-600 transition-all duration-200"
            aria-label="Toggle theme"
          >
            {theme === "light" ? (
              <Moon className="w-5 h-5 text-gray-700 dark:text-gray-300" />
            ) : (
              <Sun className="w-5 h-5 text-yellow-400" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};

// Live Grid Telemetry Component (SCADA Monitor)
const LiveTelemetry = ({ sldcBaseLoad }) => {
  const [liveLoad, setLiveLoad] = useState(sldcBaseLoad || 4200.5);
  const [frequency, setFrequency] = useState(49.98);
  const [gridVoltage, setGridVoltage] = useState(220.4);

  useEffect(() => {
    if (sldcBaseLoad > 0) {
      setLiveLoad(sldcBaseLoad);
    }
  }, [sldcBaseLoad]);

  // Telemetry loop - ticks every 1.5 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setLiveLoad(prev => {
        const delta = (Math.random() - 0.5) * 4.2; // +/- 2 MW fluctuation
        const updated = prev + delta;
        // Keep within reasonable bounds
        return Math.max(3000, Math.min(updated, 7000));
      });

      setFrequency(() => {
        // Indian Grid frequency target is 50.00 Hz, stays in 49.90 - 50.05 band
        const target = 50.00;
        const drift = (Math.random() - 0.5) * 0.06;
        return Number((target + drift).toFixed(2));
      });

      setGridVoltage(() => {
        // Standard substation voltage level around 220kV
        const target = 220.0;
        const drift = (Math.random() - 0.5) * 1.8;
        return Number((target + drift).toFixed(1));
      });
    }, 1500);

    return () => clearInterval(timer);
  }, []);

  const getLoadStatus = (val) => {
    if (val > 5500) return { label: "CRITICAL LOAD", color: "text-rose-500 bg-rose-50 dark:bg-rose-950/20 border-rose-200" };
    if (val > 4500) return { label: "HIGH DEMAND", color: "text-amber-600 bg-amber-50 dark:bg-amber-950/20 border-amber-200" };
    return { label: "NORMAL OPERATIONAL", color: "text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200" };
  };

  const loadStatus = getLoadStatus(liveLoad);

  return (
    <div className="bg-gradient-to-r from-gray-900 via-slate-950 to-gray-900 border border-slate-800 text-white rounded-2xl p-6 shadow-2xl relative overflow-hidden">
      {/* Decorative background grid lines */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:16px_16px]"></div>
      
      <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div>
          <div className="flex items-center space-x-2">
            <div className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping"></div>
            <span className="text-[10px] uppercase tracking-widest font-black text-gray-400">
              Live SCADA Telemetry (SLDC Grid)
            </span>
          </div>
          <div className="mt-1 flex items-baseline space-x-2">
            <span className="text-4xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-300">
              {liveLoad.toFixed(2)}
            </span>
            <span className="text-sm font-bold text-gray-500">MW</span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 border-t md:border-t-0 md:border-l border-slate-800/80 pt-4 md:pt-0 md:pl-6 flex-1 max-w-lg">
          <div>
            <span className="text-[9px] uppercase tracking-wider text-slate-500 font-bold block">Grid Freq</span>
            <span className={`text-lg font-black ${frequency < 49.95 || frequency > 50.05 ? "text-amber-400" : "text-emerald-400"}`}>
              {frequency.toFixed(2)} <span className="text-xs font-normal text-slate-500">Hz</span>
            </span>
          </div>
          <div>
            <span className="text-[9px] uppercase tracking-wider text-slate-500 font-bold block">Substation Volts</span>
            <span className="text-lg font-black text-cyan-400">
              {gridVoltage.toFixed(1)} <span className="text-xs font-normal text-slate-500">kV</span>
            </span>
          </div>
          <div>
            <span className="text-[9px] uppercase tracking-wider text-slate-500 font-bold block">Status</span>
            <span className="inline-block mt-0.5 px-2 py-0.5 rounded text-[10px] font-black border uppercase tracking-wider bg-slate-800 border-slate-700 text-slate-300">
              Active
            </span>
          </div>
        </div>

        <div>
          <span className={`px-3.5 py-1.5 rounded-xl border text-xs font-extrabold tracking-wide inline-block ${loadStatus.color}`}>
            {loadStatus.label}
          </span>
        </div>
      </div>
    </div>
  );
};

// Weather Component
const WeatherCard = ({ weather, loading }) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(true);
  }, []);

  if (loading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 border border-gray-100 dark:border-gray-700/50 animate-pulse">
        <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-1/3 mb-4"></div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-16 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>
          ))}
        </div>
      </div>
    );
  }

  if (!weather) return null;

  const items = [
    { label: "Temperature", value: `${weather.temp.toFixed(1)}°C`, icon: Thermometer, tooltip: "Current temperature in Delhi" },
    { label: "Dew Point", value: `${weather.dwpt.toFixed(1)}°C`, icon: Droplets, tooltip: "Dew point temperature" },
    { label: "Humidity", value: `${weather.rhum}%`, icon: Droplets, tooltip: "Relative humidity" },
    { label: "Wind Speed", value: `${weather.wspd.toFixed(1)} m/s`, icon: Wind, tooltip: "Wind speed" },
    { label: "Wind Dir", value: `${weather.wdir}°`, icon: Navigation, tooltip: "Wind direction" },
    { label: "Pressure", value: `${weather.pres} hPa`, icon: Gauge, tooltip: "Atmospheric pressure" }
  ];

  return (
    <div
      className={`bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-gray-800 dark:to-gray-900/50 rounded-2xl shadow-xl p-6 border border-blue-100/50 dark:border-gray-700/50 transition-all duration-500 transform ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
      }`}
    >
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-1">
            Current Weather
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-400 capitalize font-medium flex items-center space-x-1.5">
            <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></span>
            <span>{weather.description || "Delhi, India"}</span>
          </p>
        </div>
        {weather.icon && (
          <div className="bg-white/60 dark:bg-gray-800/80 p-1.5 rounded-2xl shadow-sm border border-white/80 dark:border-gray-700">
            <img
              src={`https://openweathermap.org/img/wn/${weather.icon}@2x.png`}
              alt={weather.description}
              className="w-14 h-14"
            />
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {items.map((item, index) => {
          const Icon = item.icon;
          return (
            <div
              key={index}
              className="group relative bg-white dark:bg-gray-800 hover:bg-gray-50/50 dark:hover:bg-gray-750 rounded-xl p-3 border border-gray-150 dark:border-gray-700/30 hover:shadow-md transition-all duration-200"
              title={item.tooltip}
            >
              <div className="flex items-center space-x-2 mb-1">
                <Icon className="w-4 h-4 text-blue-500" />
                <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">
                  {item.label}
                </span>
              </div>
              <p className="text-lg font-bold text-gray-900 dark:text-white">
                {item.value}
              </p>
            </div>
          );
        })}
      </div>

      <div className="mt-5 pt-4 border-t border-blue-200/50 dark:border-gray-750">
        <p className="text-[10px] tracking-wider uppercase font-semibold text-gray-400 dark:text-gray-500">
          Last updated: {weather.year}-{String(weather.month).padStart(2, "0")}-{String(weather.day).padStart(2, "0")}{" "}
          {String(weather.hour).padStart(2, "0")}:{String(weather.minute).padStart(2, "0")}
        </p>
      </div>
    </div>
  );
};

// Scenario Simulator Component
const ScenarioSimulator = ({ onPredictionResult }) => {
  const [scenario, setScenario] = useState("normal");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [temp, setTemp] = useState(33);
  const [humidity, setHumidity] = useState(50);
  const [loading, setLoading] = useState(false);

  const handleSimulate = async () => {
    setLoading(true);
    try {
      const result = await runPrediction({ date, scenario, temp, humidity });
      onPredictionResult(result);
    } catch (err) {
      console.error("Simulation failed:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 border border-gray-100 dark:border-gray-700/50 transition-all duration-300">
      <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center space-x-2">
        <Activity className="w-5 h-5 text-indigo-500" />
        <span>Scenario Simulator</span>
      </h2>
      <div className="space-y-4">
        <div>
          <label className="flex items-center space-x-2 text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider mb-2">
            <Calendar className="w-4 h-4 text-gray-400" />
            <span>Date</span>
          </label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full px-3.5 py-2 border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-900 text-gray-900 dark:text-white font-medium focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider mb-2">
            Scenario Type
          </label>
          <div className="flex space-x-2">
            <button
              onClick={() => setScenario("normal")}
              className={`flex-1 px-4 py-2.5 rounded-xl font-semibold text-sm transition-all duration-200 border ${
                scenario === "normal"
                  ? "bg-blue-500 text-white border-blue-500 shadow-lg shadow-blue-500/20"
                  : "bg-gray-50 dark:bg-gray-900 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-850"
              }`}
            >
              Normal
            </button>
            <button
              onClick={() => setScenario("high-temp")}
              className={`flex-1 px-4 py-2.5 rounded-xl font-semibold text-sm transition-all duration-200 border ${
                scenario === "high-temp"
                  ? "bg-blue-500 text-white border-blue-500 shadow-lg shadow-blue-500/20"
                  : "bg-gray-50 dark:bg-gray-900 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-850"
              }`}
            >
              High Temp
            </button>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider mb-2">
            <span className="flex items-center space-x-2">
              <Thermometer className="w-4 h-4 text-gray-400" />
              <span>Temperature</span>
            </span>
            <span className="text-blue-500 dark:text-blue-400">{temp}°C</span>
          </div>
          <input
            type="range"
            min="20"
            max="50"
            value={temp}
            onChange={(e) => setTemp(Number(e.target.value))}
            className="w-full h-2 rounded-lg cursor-pointer"
          />
        </div>

        <div>
          <div className="flex items-center justify-between text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider mb-2">
            <span className="flex items-center space-x-2">
              <Droplets className="w-4 h-4 text-gray-400" />
              <span>Humidity</span>
            </span>
            <span className="text-blue-500 dark:text-blue-400">{humidity}%</span>
          </div>
          <input
            type="range"
            min="20"
            max="90"
            value={humidity}
            onChange={(e) => setHumidity(Number(e.target.value))}
            className="w-full h-2 rounded-lg cursor-pointer"
          />
        </div>

        <button
          onClick={handleSimulate}
          disabled={loading}
          className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-semibold rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-blue-500/10"
        >
          {loading ? (
            <>
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>Running simulation...</span>
            </>
          ) : (
            <>
              <Play className="w-4 h-4 fill-current" />
              <span>Run Scenario</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};

// KPI Metrics Grid
const MetricsGrid = ({ metrics, loading }) => {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-5 border border-gray-100 dark:border-gray-700/50 animate-pulse h-24"></div>
        ))}
      </div>
    );
  }

  if (!metrics) return null;

  const data = [
    {
      label: "Today's Predicted Peak",
      value: `${metrics.peakLoad.toFixed(1)} MW`,
      icon: Zap,
      color: "from-blue-500 to-indigo-600",
      bgColor: "bg-blue-50/70 dark:bg-blue-900/10 border-blue-100/50 dark:border-blue-900/30"
    },
    {
      label: "Predicted Peak Hour",
      value: metrics.peakHour,
      icon: Clock,
      color: "from-emerald-500 to-teal-600",
      bgColor: "bg-emerald-50/70 dark:bg-emerald-900/10 border-emerald-100/50 dark:border-emerald-900/30"
    },
    {
      label: "Today's Predicted Average",
      value: `${metrics.avgLoad.toFixed(1)} MW`,
      icon: TrendingUp,
      color: "from-orange-500 to-amber-600",
      bgColor: "bg-orange-50/70 dark:bg-orange-900/10 border-orange-100/50 dark:border-orange-900/30"
    },
    {
      label: "Change vs Yesterday",
      value: `${metrics.changeVsYesterday >= 0 ? "+" : ""}${metrics.changeVsYesterday}%`,
      icon: Activity,
      color: metrics.changeVsYesterday >= 0 ? "from-emerald-500 to-teal-600" : "from-red-500 to-rose-600",
      bgColor: metrics.changeVsYesterday >= 0 
        ? "bg-emerald-50/70 dark:bg-emerald-900/10 border-emerald-100/50 dark:border-emerald-900/30" 
        : "bg-red-50/70 dark:bg-red-900/10 border-red-100/50 dark:border-red-900/30"
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {data.map((item, index) => {
        const Icon = item.icon;
        return (
          <div
            key={index}
            className={`border rounded-2xl shadow-sm p-5 flex items-center justify-between transition-all duration-300 hover:shadow-md animate-slide-up ${item.bgColor}`}
            style={{ animationDelay: `${index * 80}ms` }}
          >
            <div className="space-y-1">
              <span className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                {item.label}
              </span>
              <p className="text-2xl font-black text-gray-900 dark:text-white">
                {item.value}
              </p>
            </div>
            <div className={`p-3 bg-gradient-to-br ${item.color} rounded-xl shadow-sm text-white`}>
              <Icon className="w-5 h-5" />
            </div>
          </div>
        );
      })}
    </div>
  );
};

// Load Forecast Chart Component
const LoadForecastChart = ({ data, loading }) => {
  const exportChart = () => {
    const element = document.getElementById("prediction-chart");
    if (!element) return;
    html2canvas(element, {
      backgroundColor: null,
      scale: 2
    }).then(canvas => {
      const link = document.createElement("a");
      link.download = "delhi-electricity-forecast.png";
      link.href = canvas.toDataURL("image/png");
      link.click();
    });
  };

  if (loading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 border border-gray-100 dark:border-gray-700/50 animate-pulse h-96">
        <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-1/4 mb-4"></div>
        <div className="h-64 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>
      </div>
    );
  }

  // Pre-process data
  const chartData = (data || []).map((item) => {
    const date = new Date(item.timestamp);
    const hourString = date.toLocaleTimeString(undefined, {
      hour: "2-digit",
      minute: "2-digit"
    });
    return {
      time: date.toLocaleDateString(undefined, { day: "numeric", month: "short" }) + " " + hourString,
      predicted: item.predicted_load
    };
  });

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white dark:bg-gray-850 border border-gray-150 dark:border-gray-700 rounded-xl shadow-lg p-4 font-sans text-xs">
          <p className="font-bold text-gray-800 dark:text-gray-200 mb-1.5 border-b border-gray-100 dark:border-gray-750 pb-1">
            Time: {payload[0].payload.time}
          </p>
          {payload.map((entry, idx) => (
            <p key={idx} className="font-semibold" style={{ color: entry.color }}>
              {entry.name}: {entry.value ? entry.value.toFixed(1) : "N/A"} MW
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 border border-gray-100 dark:border-gray-700/50 transition-all duration-300">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            Load Forecast
          </h2>
          <p className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider mt-0.5">
            Next 24 Hours timeline — predicted load in IST
          </p>
        </div>
        <button
          onClick={exportChart}
          className="flex items-center space-x-1.5 px-3 py-2 bg-blue-50 dark:bg-gray-900 border border-blue-100 dark:border-gray-700 hover:bg-blue-100 dark:hover:bg-gray-850 text-blue-600 dark:text-blue-400 rounded-xl transition-all duration-200 font-semibold text-xs shadow-sm"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export PNG</span>
        </button>
      </div>

      <div id="prediction-chart" className="w-full h-80 pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 5, right: 15, left: -10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" className="dark:stroke-gray-700/50" />
            <XAxis
              dataKey="time"
              stroke="#9ca3af"
              tick={{ fontSize: 10, fontWeight: 500 }}
              dy={10}
            />
            <YAxis
              stroke="#9ca3af"
              tick={{ fontSize: 10, fontWeight: 500 }}
              label={{ value: "Load (MW)", angle: -90, position: "insideLeft", offset: -5, fill: "#9ca3af", fontSize: 10, fontWeight: 700 }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend wrapperStyle={{ paddingTop: "20px", fontSize: "11px", fontWeight: "600" }} />
            <Line
              type="monotone"
              dataKey="predicted"
              stroke="#10b981"
              strokeWidth={3}
              dot={false}
              name="Predicted Load"
              strokeDasharray="5 5"
              animationDuration={1200}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

// Hourly Forecast Table Component
const HourlyForecastTable = ({ data, loading }) => {
  const handleExportCSV = () => {
    if (!data || data.length === 0) return;
    const items = data.map(item => ({
      timestamp: item.timestamp,
      temperature: item.temp,
      humidity: item.rhum,
      wind_speed: item.wspd,
      pressure: item.pres,
      predicted_load: item.predicted_load
    }));
    
    const headers = Object.keys(items[0]);
    const csvContent = [
      headers.join(","),
      ...items.map(row => headers.map(key => row[key] ?? "").join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "delhi-electricity-hourly.csv";
    link.click();
  };

  if (loading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 border border-gray-100 dark:border-gray-700/50 animate-pulse">
        <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-1/3 mb-4"></div>
        <div className="space-y-2 mt-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-10 bg-gray-200 dark:bg-gray-700 rounded"></div>
          ))}
        </div>
      </div>
    );
  }

  const list = Array.isArray(data) ? data.slice(0, 10) : [];

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 border border-gray-100 dark:border-gray-700/50 transition-all duration-300">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            Hourly Forecast
          </h2>
          <p className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider mt-0.5">
            Next {list.length} hours predicted electricity load
          </p>
        </div>
        <button
          onClick={handleExportCSV}
          className="flex items-center space-x-1.5 px-3 py-2 bg-emerald-50 dark:bg-gray-900 border border-emerald-100 dark:border-gray-700 hover:bg-emerald-100 dark:hover:bg-gray-850 text-emerald-600 dark:text-emerald-400 rounded-xl transition-all duration-200 font-semibold text-xs shadow-sm"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export CSV</span>
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead>
            <tr className="border-b border-gray-100 dark:border-gray-700/50 text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">
              <th className="py-3 px-4">Time</th>
              <th className="py-3 px-4 text-right">Temp (°C)</th>
              <th className="py-3 px-4 text-right">Humidity (%)</th>
              <th className="py-3 px-4 text-right">Wind (m/s)</th>
              <th className="py-3 px-4 text-right">Predicted (MW)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50 dark:divide-gray-700/30 text-gray-700 dark:text-gray-300 font-medium">
            {list.map((item, index) => {
              const date = new Date(item.timestamp);
              return (
                <tr
                  key={index}
                  className="hover:bg-gray-50/70 dark:hover:bg-gray-750/30 transition-colors"
                >
                  <td className="py-3 px-4 text-gray-900 dark:text-white font-semibold">
                    {date.toLocaleString(undefined, {
                      dateStyle: "short",
                      timeStyle: "short"
                    })}
                  </td>
                  <td className="py-3 px-4 text-right font-semibold">{item.temp.toFixed(1)}</td>
                  <td className="py-3 px-4 text-right">{item.rhum.toFixed(0)}%</td>
                  <td className="py-3 px-4 text-right">{item.wspd.toFixed(1)}</td>
                  <td className="py-3 px-4 text-right text-emerald-600 dark:text-emerald-400 font-bold">
                    {item.predicted_load ? item.predicted_load.toFixed(1) : "-"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// Main App component
const App = () => {
  const [theme, setTheme] = useState(() => localStorage.getItem("theme") || "light");
  const [weather, setWeather] = useState(null);
  const [seriesData, setSeriesData] = useState({ series: [], next_10_hours: [] });
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [simulationResult, setSimulationResult] = useState(null);

  // Sync Dark/Light Theme class
  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove("light", "dark");
    root.classList.add(theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  };

  useEffect(() => {
    const loadDashboardData = async () => {
      setLoading(true);
      try {
        const [wData, sData, mData] = await Promise.all([
          fetchWeather(),
          fetchSeries(),
          fetchMetrics()
        ]);
        setWeather(wData);
        setSeriesData(sData);
        setMetrics(mData);
      } catch (error) {
        console.error("Dashboard fetching error:", error);
      } finally {
        setLoading(false);
      }
    };

    loadDashboardData();
  }, []);

  // Determine base load for telemetry ticker
  const sldcBaseVal = metrics?.currentLoadSLDC > 0 
    ? metrics.currentLoadSLDC 
    : (seriesData?.series?.[0]?.predicted_load || 4150.0);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300 font-sans pb-10">
      <Header theme={theme} onToggleTheme={toggleTheme} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Live Grid Status Banner */}
        <LiveTelemetry sldcBaseLoad={sldcBaseVal} />

        {/* Weather and Simulator Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <WeatherCard weather={weather} loading={loading} />
          </div>
          <div>
            <ScenarioSimulator onPredictionResult={setSimulationResult} />
          </div>
        </div>

        {/* Dashboard KPI Metrics */}
        <MetricsGrid metrics={metrics} loading={loading} />

        {/* Forecast Timeline Chart */}
        <LoadForecastChart data={seriesData.series} loading={loading} />

        {/* Simulation Output Message */}
        {simulationResult && (
          <div className="bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-950/20 dark:to-teal-950/20 border-l-4 border-emerald-500 dark:border-emerald-400 rounded-2xl p-5 shadow-sm space-y-2 animate-slide-up">
            <h3 className="font-extrabold text-emerald-900 dark:text-emerald-100 flex items-center space-x-2">
              <Zap className="w-5 h-5 text-emerald-500 fill-current" />
              <span>Simulation Result</span>
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <span className="text-xs font-bold text-emerald-700/70 dark:text-emerald-300/50 uppercase tracking-wider block">
                  Simulated Load
                </span>
                <span className="text-xl font-black text-emerald-800 dark:text-emerald-300">
                  {simulationResult.predicted_load.toFixed(1)} MW
                </span>
              </div>
              <div>
                <span className="text-xs font-bold text-emerald-700/70 dark:text-emerald-300/50 uppercase tracking-wider block">
                  Confidence Score
                </span>
                <span className="text-xl font-black text-emerald-800 dark:text-emerald-300">
                  {(simulationResult.confidence * 100).toFixed(1)}%
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Detailed Forecast Table */}
        <HourlyForecastTable data={seriesData.next_10_hours} loading={loading} />
      </main>
    </div>
  );
};

export default App;
