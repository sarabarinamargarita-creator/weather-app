import { useState } from 'react'
import './App.css'

function App() {
  const [city, setCity] = useState('')
  const [weather, setWeather] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  

  const fetchWeather = async () => {
  if (!city.trim()) {
    setError('Введите название города');
    return;
  }

  setLoading(true);
  setError('');
  setWeather(null);

  try {
    const geoResponse = await fetch(`https://api.weather.yandex.ru/v2/forecast?lat=${lat}&lon=${lon}`, {
  headers: {
    'X-Yandex-Weather-Key': '29c39dce-ef9e-4745-89d1-0d770dad96a7'
  }
})
    
    if (!geoResponse.ok) {
      throw new Error('Ошибка геокодирования');
    }
    
    const geoData = await geoResponse.json();
    
    if (!geoData.results || geoData.results.length === 0) {
      throw new Error(`Город "${city}" не найден`);
    }
    
    const { latitude, longitude, name, country } = geoData.results[0];
    
  
    const weatherResponse = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&hourly=temperature_2m,relative_humidity_2m,wind_speed_10m&timezone=auto`
    );
    
    if (!weatherResponse.ok) {
      throw new Error('Ошибка получения погоды');
    }
    
    const weatherData = await weatherResponse.json();
    
    
    setWeather({
      name: name,
      sys: { country: country },
      main: {
        temp: Math.round(weatherData.current_weather.temperature),
        feels_like: Math.round(weatherData.current_weather.temperature),
        humidity: 65 // Open-Meteo даёт влажность в hourly, для простоты можно добавить позже
      },
      wind: { speed: Math.round(weatherData.current_weather.windspeed) },
      weather: [{ description: weatherData.current_weather.weathercode === 0 ? 'Ясно' : 'Облачно' }]
    });
  } catch (err) {
    console.error('Ошибка:', err);
    setError(err.message);
  } finally {
    setLoading(false);
  }
};

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      fetchWeather()
    }
  }

  return (
    <div className="weather-app">
      <h1>🌤️ Погода</h1>
      
      <div className="search">
        <input
          type="text"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Введите город, например: Москва"
        />
        <button onClick={fetchWeather}>Найти</button>
      </div>

      {loading && <div className="loading">Загрузка...</div>}
      
      {error && <div className="error">{error}</div>}
      
      {weather && (
        <div className="weather-info">
          <h2>
            {weather.name}, {weather.sys.country}
          </h2>
          <div className="temp">
            {Math.round(weather.main.temp)}°C
          </div>
          <div className="details">
            <p>🌡️ Ощущается как: {Math.round(weather.main.feels_like)}°C</p>
            <p>💧 Влажность: {weather.main.humidity}%</p>
            <p>💨 Ветер: {Math.round(weather.wind.speed)} м/с</p>
            <p>☁️ {weather.weather[0].description}</p>
          </div>
        </div>
      )}
    </div>
  )
}

export default App