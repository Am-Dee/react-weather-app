import React, { useState, useEffect } from "react";
import "./App.css";

const API_KEY = "c3124da42370c0e9ca92b8ad6d005e61";

function App() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [unit, setUnit] = useState("metric");
  const [recentCities, setRecentCities] = useState(() => {
    return JSON.parse(localStorage.getItem("recentCities")) || [];
  });

  const fetchWeather = async (customCity = null) => {
    const searchCity = customCity || city.trim();
    if (!searchCity) {
      setError("Please enter a city name.");
      setWeather(null);
      return;
    }

    try {
      setLoading(true);
      setError("");
      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
          searchCity
        )}&appid=${API_KEY}&units=${unit}`
      );

      if (!response.ok) {
        if (response.status === 404) throw new Error("City not found. Try again.");
        if (response.status === 401) throw new Error("Invalid API key.");
        throw new Error("Failed to fetch weather.");
      }

      const data = await response.json();
      setWeather(data);
      if (!customCity) {
        setRecentCities((prev) => {
          const updated = [searchCity, ...prev.filter((c) => c !== searchCity)].slice(0, 5);
          localStorage.setItem("recentCities", JSON.stringify(updated));
          return updated;
        });
      }
    } catch (err) {
      setWeather(null);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") fetchWeather();
  };

  useEffect(() => {
    if (weather) fetchWeather(weather.name); // re-fetch on unit change
    // eslint-disable-next-line
  }, [unit]);

  return (
    <div className="weather-app">
      <h1>🌦 Weather App</h1>

      <div className="input-section">
        <input
          type="text"
          placeholder="Enter city name"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          onKeyPress={handleKeyPress}
        />
        <button onClick={() => fetchWeather()}>Search</button>
      </div>

      <div className="unit-toggle">
        <button
          onClick={() => setUnit("metric")}
          className={unit === "metric" ? "active" : ""}
        >
          °C
        </button>
        <button
          onClick={() => setUnit("imperial")}
          className={unit === "imperial" ? "active" : ""}
        >
          °F
        </button>
      </div>

      {error && <p className="error-msg">{error}</p>}
      {loading && <p className="loading-msg">Fetching weather...</p>}

      {weather && (
        <div className="weather-info">
          <h2>{weather.name}, {weather.sys.country}</h2>
          <p>🌡 Temp: {weather.main.temp}°{unit === "metric" ? "C" : "F"}</p>
          <p>☁️ Weather: {weather.weather[0].description}</p>
          <p>💨 Wind: {weather.wind.speed} {unit === "metric" ? "m/s" : "mph"}</p>
          <p>🌅 Sunrise: {new Date(weather.sys.sunrise * 1000).toLocaleTimeString()}</p>
          <p>🌇 Sunset: {new Date(weather.sys.sunset * 1000).toLocaleTimeString()}</p>
        </div>
      )}

      {recentCities.length > 0 && (
        <div className="recent-cities">
          <h3>Recent Searches</h3>
          <ul>
            {recentCities.map((c, i) => (
              <li key={i} onClick={() => { setCity(c); fetchWeather(c); }}>
                {c}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default App;
