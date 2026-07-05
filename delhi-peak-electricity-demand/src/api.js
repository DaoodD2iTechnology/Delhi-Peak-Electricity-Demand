const API_KEY = "4f9aa978f035de553b64413fe3fe4a75";
const BACKEND_URL = "https://delhi-electricity-demand-backend.onrender.com";

// Mock weather data
export const mockWeather = {
  temp: 33.4,
  dwpt: 22.1,
  rhum: 48,
  wdir: 210,
  wspd: 3.5,
  pres: 1008,
  year: 2025,
  month: 11,
  day: 19,
  hour: 15,
  minute: 30,
  description: "Clear sky",
  icon: "01d"
};

// Mock metrics data
export const mockMetrics = {
  peakLoad: 4856.2,
  peakHour: "14:00",
  changeVsYesterday: 5.3,
  avgLoad: 4234.5,
  currentLoadSLDC: 4120.5
};

export const generateMockSeries = () => {
  const series = [];
  const now = new Date();
  for (let t = -24; t < 24; t++) {
    const timestamp = new Date(now.getTime() + t * 60 * 60 * 1000);
    const hour = timestamp.getHours();
    const baseLoad = 4000 + Math.sin(t / 3) * 800 + Math.random() * 200;
    series.push({
      timestamp: timestamp.toISOString(),
      hour,
      temp: 30 + Math.random() * 8,
      dwpt: 20 + Math.random() * 5,
      rhum: 40 + Math.random() * 20,
      wdir: 180 + Math.random() * 60,
      wspd: 2 + Math.random() * 4,
      pres: 1005 + Math.random() * 10,
      actual_load: t < 0 ? baseLoad : null,
      predicted_load: t >= 0 ? baseLoad + (Math.random() * 100 - 50) : null
    });
  }
  return series;
};

export const generateMockNext10Hours = () => {
  const next10 = [];
  const now = new Date();
  for (let t = 0; t < 10; t++) {
    const timestamp = new Date(now.getTime() + t * 60 * 60 * 1000);
    const hour = timestamp.getHours();
    const load = 4000 + Math.sin(t / 2) * 400 + Math.random() * 100;
    next10.push({
      timestamp: timestamp.toISOString(),
      hour,
      temp: 30 + Math.random() * 6,
      dwpt: 20 + Math.random() * 4,
      rhum: 45 + Math.random() * 15,
      wdir: 180,
      wspd: 2.5,
      pres: 1008,
      actual_load: null,
      predicted_load: load
    });
  }
  return next10;
};

export const fetchWeather = async () => {
  try {
    const res = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=Delhi,IN&appid=${API_KEY}&units=metric`);
    if (!res.ok) throw new Error("Weather API failed");
    const data = await res.json();
    const now = new Date();
    return {
      temp: data.main.temp,
      dwpt: data.main.temp - (100 - data.main.humidity) / 5,
      rhum: data.main.humidity,
      wdir: data.wind.deg,
      wspd: data.wind.speed,
      pres: data.main.pressure,
      year: now.getFullYear(),
      month: now.getMonth() + 1,
      day: now.getDate(),
      hour: now.getHours(),
      minute: now.getMinutes(),
      description: data.weather[0].description,
      icon: data.weather[0].icon
    };
  } catch (error) {
    console.error("Failed to fetch weather:", error);
    return mockWeather;
  }
};

export const fetchSeries = async (date, scenario) => {
  const getFallback = () => ({
    series: generateMockSeries(),
    next_10_hours: generateMockNext10Hours()
  });

  try {
    const params = new URLSearchParams();
    if (date) params.append("date", date);
    if (scenario) params.append("scenario", scenario);
    const queryString = params.toString() ? `?${params.toString()}` : "";
    
    const res = await fetch(`${BACKEND_URL}/api/series${queryString}`, {
      headers: { "Content-Type": "application/json" }
    });
    if (!res.ok) throw new Error("Series failed");
    const data = await res.json();
    return {
      series: Array.isArray(data.series) ? data.series : data.series || [],
      next_10_hours: Array.isArray(data.next_10_hours) ? data.next_10_hours : data.next_10_hours || []
    };
  } catch (error) {
    console.warn("Backend series failed, using mock:", error.message);
    return getFallback();
  }
};

export const runPrediction = async (payload) => {
  try {
    const res = await fetch(`${BACKEND_URL}/api/predict`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error(res.statusText || "Prediction failed");
    return await res.json();
  } catch (error) {
    console.error("Prediction failed, simulating response:", error);
    // Simulate prediction based on inputs
    const tempMultiplier = payload.temp ? (payload.temp - 30) * 50 : 0;
    const humidityMultiplier = payload.humidity ? (payload.humidity - 50) * 10 : 0;
    const baseLoad = 4200 + tempMultiplier + humidityMultiplier;
    
    return new Promise((resolve) => setTimeout(() => {
      resolve({
        predicted_load: baseLoad + Math.random() * 200,
        confidence: 0.85 + Math.random() * 0.1
      });
    }, 800));
  }
};

export const fetchMetrics = async () => {
  try {
    const res = await fetch(`${BACKEND_URL}/api/metrics`);
    if (!res.ok) throw new Error("Metrics failed");
    const data = await res.json();
    return {
      peakLoad: data.peakLoad || mockMetrics.peakLoad,
      peakHour: data.peakHour || mockMetrics.peakHour,
      avgLoad: data.avgLoad || mockMetrics.avgLoad,
      changeVsYesterday: data.changeVsYesterday !== undefined ? data.changeVsYesterday : mockMetrics.changeVsYesterday,
      currentLoadSLDC: data.currentLoadSLDC || 0
    };
  } catch (error) {
    console.warn("Backend metrics failed, using mock:", error.message);
    return mockMetrics;
  }
};
