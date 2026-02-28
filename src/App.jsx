import React, { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

import {
  Chart as ChartJS,
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
} from "chart.js";
import { Line } from "react-chartjs-2";

import { MapContainer, TileLayer, Marker } from "react-leaflet";
import "leaflet/dist/leaflet.css";

ChartJS.register(LineElement, CategoryScale, LinearScale, PointElement);

const API_KEY = "cb03340574335c2f1266fe7437c2e952";

const App = () => {
  const [city, setCity] = useState("London");
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);

  // 🌤️ CURRENT WEATHER
  const getWeather = async (cityName) => {
    const res = await axios.get(
      `https://api.openweathermap.org/data/2.5/weather?q=${cityName}&appid=${API_KEY}&units=metric`
    );
    setWeather(res.data);
  };

  // 📊 FORECAST (3-hour interval data)
  const getForecast = async (cityName) => {
    const res = await axios.get(
      `https://api.openweathermap.org/data/2.5/forecast?q=${cityName}&appid=${API_KEY}&units=metric`
    );
    setForecast(res.data.list);
  };

  const handleSearch = () => {
    if (!city) return;
    getWeather(city);
    getForecast(city);
  };

  useEffect(() => {
    handleSearch(); // default demo city
  }, []);

  // 📈 HOURLY (first 8 → 24hrs)
  const hourlyData = forecast.slice(0, 8);

  const chartData = {
    labels: hourlyData.map(
      (item) => new Date(item.dt_txt).getHours() + ":00"
    ),
    datasets: [
      {
        label: "Temperature °C",
        data: hourlyData.map((item) => item.main.temp),
        borderColor: "#ff9800",
        tension: 0.4,
      },
    ],
  };

  // 🗓️ WEEK (Today → Sun)
  const weekData = forecast
    .filter((item, index) => index % 8 === 0)
    .slice(0, 7);

  return (
    <div className="app">
      <h1 className="title">🌤️ Weather Dashboard</h1>

      {/* SEARCH */}
      <div className="search">
        <input
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder="Search city..."
        />
        <button onClick={handleSearch}>Search</button>
      </div>

      <p className="demo">
        Demo:{" "}
        <span onClick={() => setCity("London")}>London</span> |{" "}
        <span onClick={() => setCity("Hyderabad")}>Hyderabad</span>
      </p>

      {/* MAIN GRID */}
      {weather && (
        <div className="container">
          {/* LEFT CARD */}
          <div className="card">
            <h2>{weather.name}</h2>
            <img
              src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png`}
              alt=""
            />
            <h1>{Math.round(weather.main.temp)}°C</h1>
            <p>{weather.weather[0].main}</p>

            <div className="details">
              <p>Humidity: {weather.main.humidity}%</p>
              <p>Wind: {weather.wind.speed} km/h</p>
            </div>
          </div>

          {/* RIGHT CARD */}
          <div className="card">
            <h3>Hourly Forecast</h3>
            <Line data={chartData} />
          </div>
        </div>
      )}

      {/* WEEK FORECAST */}
      <div className="week">
        {weekData.map((day, i) => (
          <div key={i} className="day-card">
            <p>
              {new Date(day.dt_txt).toLocaleDateString("en-US", {
                weekday: "short",
              })}
            </p>

            <img
              src={`https://openweathermap.org/img/wn/${day.weather[0].icon}.png`}
              alt=""
            />

            <h4>{Math.round(day.main.temp)}°C</h4>
          </div>
        ))}
      </div>

      {/* MAP */}
      {weather && (
        <div className="map">
          <MapContainer
            center={[weather.coord.lat, weather.coord.lon]}
            zoom={10}
            style={{ height: "300px", width: "80%", borderRadius: "20px" }}
          >
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            <Marker position={[weather.coord.lat, weather.coord.lon]} />
          </MapContainer>

          <p className="map-text">
            OpenStreetMap © OpenMapTiles | Data from OpenStreetMap
          </p>
        </div>
      )}
    </div>
  );
};

export default App;