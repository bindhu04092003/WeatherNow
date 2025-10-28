import React, { useState } from 'react'
import './App.css'


// Simple mapping for weather codes to human-readable text
const weatherCodeMap = {
  0: 'Clear sky',
  1: 'Mainly clear',
  2: 'Partly cloudy',
  3: 'Overcast',
  45: 'Fog',
  48: 'Depositing rime fog',
  51: 'Drizzle: Light',
  53: 'Drizzle: Moderate',
  55: 'Drizzle: Dense',
  56: 'Freezing drizzle: Light',
  57: 'Freezing drizzle: Dense',
  61: 'Rain: Slight',
  63: 'Rain: Moderate',
  65: 'Rain: Heavy',
  66: 'Freezing Rain: Light',
  67: 'Freezing Rain: Heavy',
  71: 'Snow fall: Slight',
  73: 'Snow fall: Moderate',
  75: 'Snow fall: Heavy',
  80: 'Rain showers: Slight',
  81: 'Rain showers: Moderate',
  82: 'Rain showers: Violent',
}

export default function App() {
  const [city, setCity] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [result, setResult] = useState(null)

  // Fetch weather when user submits
  async function handleSearch(e) {
    e.preventDefault()
    if (!city.trim()) return

    setLoading(true)
    setError(null)
    setResult(null)

    try {
      // 1️⃣ Get city coordinates using Open-Meteo geocoding API
      const geoRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
      )
      const geoData = await geoRes.json()
      if (!geoData.results || geoData.results.length === 0) {
        throw new Error('City not found')
      }

      const top = geoData.results[0]
      const { latitude, longitude } = top

      // 2️⃣ Fetch current weather
      const weatherRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&timezone=auto`
      )
      const weatherData = await weatherRes.json()
      if (!weatherData.current_weather) {
        throw new Error('No current weather available')
      }

      const cw = weatherData.current_weather
      setResult({
        place: `${top.name}${top.admin1 ? ', ' + top.admin1 : ''}${top.country ? ', ' + top.country : ''}`,
        latitude,
        longitude,
        temperature: cw.temperature,
        windspeed: cw.windspeed,
        winddirection: cw.winddirection,
        weathercode: cw.weathercode,
        time: cw.time,
      })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="app">
      <header className="card">
        <h1>WeatherNow</h1>
        <p className="muted">Quick current weather for any city (Open-Meteo)</p>
      </header>

      <main className="card">
        <form onSubmit={handleSearch} className="search">
          <input
            type="text"
            placeholder="Enter city (e.g. London, Tokyo, Mumbai)"
            value={city}
            onChange={(e) => setCity(e.target.value)}
          />
          <button type="submit" disabled={loading}>
            {loading ? 'Searching…' : 'Search'}
          </button>
        </form>

        {error && <div className="error">{error}</div>}

        {result && (
          <div className="weather">
            <h2>{result.place}</h2>
            <div className="grid">
              <div>
                <div className="label">Temperature</div>
                <div className="value">{result.temperature} °C</div>
              </div>

              <div>
                <div className="label">Condition</div>
                <div className="value">
                  {weatherCodeMap[result.weathercode] ?? `Code ${result.weathercode}`}
                </div>
              </div>

              <div>
                <div className="label">Wind</div>
                <div className="value">
                  {result.windspeed} m/s · {result.winddirection}°
                </div>
              </div>

              <div>
                <div className="label">Coordinates</div>
                <div className="value">
                  {result.latitude.toFixed(3)}, {result.longitude.toFixed(3)}
                </div>
              </div>
            </div>

            <div className="time">
              Updated: {new Date(result.time).toLocaleString()}
            </div>
          </div>
        )}

        <div className="note">
          Tip: If you want faster results for the same city, press Enter to search
          again. This app uses public Open-Meteo APIs with no key required.
        </div>
      </main>

      <footer className="muted small">
        Built for Jamie — the outdoor enthusiast 🌤️
      </footer>
    </div>
  )
}
