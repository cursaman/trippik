import { currentWeatherView, dailyForecast, weatherRecommendation } from "../utils/weather";

export default function WeatherPanel({ current, forecast, loading, error }) {
  if (loading) {
    return <section className="weather-panel weather-state">관광지 주변 날씨를 불러오는 중입니다.</section>;
  }
  if (error) {
    return <section className="weather-panel weather-state error"><b>날씨를 표시하지 못했습니다.</b><span>{error}</span></section>;
  }
  if (!current) return null;

  const view = currentWeatherView(current);
  const recommendation = weatherRecommendation(current);
  const days = dailyForecast(forecast);

  return (
    <section className="weather-panel">
      <div className="weather-current">
        <div>
          <span className="eyebrow">LOCAL WEATHER</span>
          <h2>지금, 이곳의 날씨</h2>
          <p>{current.name || "관광지 주변"} · {view.description}</p>
        </div>
        <div className="weather-temperature">
          {view.icon && <img src={view.icon} alt={view.description}/>}
          <strong>{view.temperature}℃</strong>
        </div>
      </div>
      <div className="weather-metrics">
        <div><span>체감온도</span><b>{view.feelsLike}℃</b></div>
        <div><span>습도</span><b>{view.humidity}%</b></div>
        <div><span>풍속</span><b>{view.windSpeed}m/s</b></div>
      </div>
      <div className={`weather-advice ${recommendation.level}`}>
        <i>{recommendation.icon}</i>
        <div><b>{recommendation.title}</b><p>{recommendation.text}</p></div>
      </div>
      {days.length > 0 && (
        <div className="forecast-list">
          {days.map((day) => (
            <article key={day.date}>
              <time>{day.label}</time>
              {day.icon && <img src={day.icon} alt={day.description}/>}
              <b>{day.maximum}℃ <small>{day.minimum}℃</small></b>
              <span>강수 {day.rain}%</span>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
