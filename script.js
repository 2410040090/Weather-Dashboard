const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const weatherDisplay = document.getElementById('weatherDisplay');
const errorMessage = document.getElementById('errorMessage');
const statusDot = document.getElementById('statusDot');
function getWeatherIcon(weatherCode) {
    const iconMap = {
        0: 'fa-sun',          
        1: 'fa-cloud-sun',   
        2: 'fa-cloud-sun',   
        3: 'fa-cloud',       
        45: 'fa-smog',       
        48: 'fa-smog',       
        51: 'fa-cloud-rain', 
        53: 'fa-cloud-rain', 
        55: 'fa-cloud-rain', 
        56: 'fa-cloud-rain', 
        57: 'fa-cloud-rain', 
        61: 'fa-cloud-rain', 
        63: 'fa-cloud-rain', 
        65: 'fa-cloud-rain', 
        66: 'fa-cloud-rain', 
        67: 'fa-cloud-rain', 
        71: 'fa-snowflake',  
        73: 'fa-snowflake', 
        75: 'fa-snowflake', 
        77: 'fa-snowflake',  
        80: 'fa-cloud-rain', 
        81: 'fa-cloud-rain', 
        82: 'fa-cloud-rain', 
        85: 'fa-snowflake',  
        86: 'fa-snowflake',  
        95: 'fa-bolt',       
        96: 'fa-bolt',      
        99: 'fa-bolt',       
        
    };
    return iconMap[weatherCode] || 'fa-cloud';
}

function getWeatherDescription(code) {
    const descMap = {
        0: 'Clear sky',
        1: 'Mainly clear',
        2: 'Partly cloudy',
        3: 'Overcast',
        45: 'Foggy',
        48: 'Foggy',
        51: 'Light drizzle',
        53: 'Moderate drizzle',
        55: 'Dense drizzle',
        56: 'Freezing drizzle',
        57: 'Dense freezing drizzle',
        61: 'Light rain',
        63: 'Moderate rain',
        65: 'Heavy rain',
        66: 'Light freezing rain',
        67: 'Heavy freezing rain',
        71: 'Light snow',
        73: 'Moderate snow',
        75: 'Heavy snow',
        77: 'Snow grains',
        80: 'Rain showers',
        81: 'Moderate rain showers',
        82: 'Violent rain showers',
        85: 'Light snow showers',
        86: 'Heavy snow showers',
        95: 'Thunderstorm',
        96: 'Thunderstorm with hail',
        99: 'Thunderstorm with heavy hail',
    };
    return descMap[code] || 'Unknown';
}

function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.add('visible');
    statusDot.style.background = '#ef4444';
    statusDot.style.boxShadow = '0 0 12px rgba(239, 68, 68, 0.5)';
}

function hideError() {
    errorMessage.classList.remove('visible');
    statusDot.style.background = '#4ade80';
    statusDot.style.boxShadow = '0 0 12px rgba(74, 222, 128, 0.5)';
}

function renderWeather(data, cityName) {
    const { temperature, windspeed, weathercode, humidity } = data;

    const iconClass = getWeatherIcon(weathercode);
    const description = getWeatherDescription(weathercode);

    weatherDisplay.innerHTML = `
        <div class="weather-card">
            <div class="weather-icon-big">
                <i class="fas ${iconClass}"></i>
            </div>
            <div class="weather-temp">
                ${Math.round(temperature)}<sup>°C</sup>
            </div>
            <div class="weather-city">${cityName}</div>
            <p style="color: rgba(255,255,255,0.5); font-size: 16px; text-transform: capitalize; margin-top: 4px;">
                ${description}
            </p>
            <div class="weather-details">
                <div class="detail-item">
                    <i class="fas fa-droplet"></i>
                    <span>${humidity !== undefined ? humidity : '--'}%</span>
                    <small>Humidity</small>
                </div>
                <div class="detail-item">
                    <i class="fas fa-wind"></i>
                    <span>${windspeed.toFixed(1)} km/h</span>
                    <small>Wind</small>
                </div>
            </div>
        </div>
    `;
    hideError();
}

async function fetchWeather(city) {
    if (!city || city.trim() === '') {
        showError('Please enter a city name.');
        return;
    }

    weatherDisplay.innerHTML = `<div style="color: rgba(255,255,255,0.4); padding: 20px;">
        <i class="fas fa-spinner fa-spin fa-2x"></i>
        <p style="margin-top: 12px;">Searching...</p>
    </div>`;
    hideError();

    try {

        const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city.trim())}&count=1&language=en&format=json`;
        const geoResponse = await fetch(geoUrl);

        if (!geoResponse.ok) {
            throw new Error('Failed to find city. Please check the name.');
        }

        const geoData = await geoResponse.json();
        if (!geoData.results || geoData.results.length === 0) {
            throw new Error(`City "${city}" not found. Please check the spelling.`);
        }

        const { latitude, longitude, name } = geoData.results[0];

        const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&hourly=relative_humidity_2m&timezone=auto`;
        const weatherResponse = await fetch(weatherUrl);

        if (!weatherResponse.ok) {
            throw new Error('Failed to fetch weather data. Please try again.');
        }

        const weatherData = await weatherResponse.json();

        const current = weatherData.current_weather;
        if (!current) {
            throw new Error('Weather data not available for this location.');
        }

        let humidity = '--';
        if (weatherData.hourly && weatherData.hourly.relative_humidity_2m && weatherData.hourly.relative_humidity_2m.length > 0) {
            humidity = weatherData.hourly.relative_humidity_2m[0];
        }

        const weatherInfo = {
            temperature: current.temperature,
            windspeed: current.windspeed,
            weathercode: current.weathercode,
            humidity: humidity,
        };

        renderWeather(weatherInfo, name);

    } catch (error) {
        console.error('Fetch error:', error);
        showError(error.message || 'Failed to fetch weather. Please check your network.');
        weatherDisplay.innerHTML = `
            <div class="weather-placeholder">
                <i class="fas fa-map-pin" style="font-size: 32px; color: rgba(255,255,255,0.2);"></i>
                <p style="color: rgba(255,255,255,0.3); margin-top: 10px;">Search for a city</p>
            </div>
        `;
    }
}

searchBtn.addEventListener('click', () => fetchWeather(cityInput.value));
cityInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') fetchWeather(cityInput.value);
});

window.addEventListener('load', () => {
    cityInput.value = 'London';
    fetchWeather('London');
});