import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Wind, Droplets, MapPin, Thermometer } from 'lucide-react';
import { fetchWeather, getLocation, type WeatherData } from '../../services/weatherService';

interface WeatherWidgetProps {
  settings?: {
    unit?: 'celsius' | 'fahrenheit';
    showForecast?: boolean;
  };
}

export default function WeatherWidget({ settings = {} }: WeatherWidgetProps) {
  const { unit = 'celsius', showForecast = true } = settings;
  const [data, setData] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getLocation()
      .then((loc) => fetchWeather(loc.lat, loc.lon, unit))
      .then((d) => { if (!cancelled) { setData(d); setLoading(false); } })
      .catch((e) => { if (!cancelled) { setError(e.message); setLoading(false); } });
    return () => { cancelled = true; };
  }, [unit]);

  if (loading) {
    return (
      <div className="flex flex-col gap-3 h-full">
        <div className="skeleton h-12 w-32" />
        <div className="skeleton h-4 w-24" />
        <div className="skeleton h-4 w-20" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-2 text-white/40">
        <span className="text-3xl">🌡️</span>
        <p className="text-xs text-center">Unable to fetch weather. Grant location permission.</p>
      </div>
    );
  }

  const tempUnit = unit === 'celsius' ? '°C' : '°F';

  return (
    <div className="flex flex-col h-full gap-3">
      {/* Main */}
      <div className="flex items-start justify-between">
        <div>
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-5xl leading-none mb-1"
          >
            {data.icon}
          </motion.div>
          <p className="text-3xl font-bold text-white/95 font-display">
            {data.temperature}{tempUnit}
          </p>
          <p className="text-sm text-white/55 mt-0.5">{data.description}</p>
        </div>
        <div className="text-right">
          <div className="flex items-center gap-1 text-xs text-white/50 justify-end">
            <MapPin size={10} />
            <span>{data.location}</span>
          </div>
          <p className="text-xs text-white/35 mt-1">Feels {data.feelsLike}{tempUnit}</p>
        </div>
      </div>

      {/* Stats */}
      <div className="flex gap-3">
        <div className="flex items-center gap-1 text-xs text-white/45">
          <Droplets size={11} className="text-blue-400" />
          <span>{data.humidity}%</span>
        </div>
        <div className="flex items-center gap-1 text-xs text-white/45">
          <Wind size={11} className="text-cyan-400" />
          <span>{data.windSpeed} km/h</span>
        </div>
      </div>

      {/* Forecast */}
      {showForecast && data.forecast.length > 0 && (
        <div className="grid grid-cols-3 gap-1.5 mt-auto pt-2 border-t border-white/8">
          {data.forecast.map((day, i) => (
            <motion.div
              key={day.date}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
              className="flex flex-col items-center gap-0.5 p-1.5 rounded-xl bg-white/4"
            >
              <span className="text-[10px] text-white/35">
                {new Date(day.date + 'T00:00:00').toLocaleDateString('en', { weekday: 'short' })}
              </span>
              <span className="text-lg">{day.icon}</span>
              <span className="text-xs font-semibold text-white/80">{day.maxTemp}°</span>
              <span className="text-[10px] text-white/35">{day.minTemp}°</span>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
