const weatherIconUrl = (icon) =>
  icon ? `https://openweathermap.org/img/wn/${icon}@2x.png` : "";

export function currentWeatherView(data) {
  const weather = data?.weather?.[0] || {};
  return {
    description: weather.description || "날씨 정보 없음",
    icon: weatherIconUrl(weather.icon),
    temperature: Math.round(data?.main?.temp ?? 0),
    feelsLike: Math.round(data?.main?.feels_like ?? 0),
    humidity: data?.main?.humidity ?? 0,
    windSpeed: data?.wind?.speed ?? 0,
  };
}

export function weatherRecommendation(data) {
  const id = data?.weather?.[0]?.id || 0;
  const feelsLike = data?.main?.feels_like ?? 0;
  const windSpeed = data?.wind?.speed ?? 0;

  if (id >= 200 && id < 300) {
    return { level: "danger", icon: "⛈️", title: "야외 활동 주의", text: "천둥·번개가 예상됩니다. 실내 관광지를 우선 확인하세요." };
  }
  if (id >= 300 && id < 600) {
    return { level: "warning", icon: "☔", title: "우산을 준비하세요", text: "비가 내릴 수 있습니다. 박물관과 전시관 같은 실내 코스를 추천합니다." };
  }
  if (windSpeed >= 10) {
    return { level: "danger", icon: "💨", title: "강풍 주의", text: "해변과 전망대 방문 시 안전에 주의하세요." };
  }
  if (feelsLike >= 32) {
    return { level: "warning", icon: "🔥", title: "더위에 대비하세요", text: "물과 모자를 준비하고 한낮에는 충분히 쉬어가세요." };
  }
  if (feelsLike <= 5) {
    return { level: "warning", icon: "🧣", title: "방한용품을 준비하세요", text: "해변과 야외 관광지는 체감온도가 더 낮을 수 있습니다." };
  }
  return { level: "good", icon: "🌿", title: "여행하기 좋은 날씨", text: "현재 날씨를 확인하고 부산 여행을 즐겨보세요." };
}

export function dailyForecast(data) {
  const groups = (data?.list || []).reduce((result, item) => {
    const key = item.dt_txt?.slice(0, 10);
    if (!key) return result;
    if (!result[key]) result[key] = [];
    result[key].push(item);
    return result;
  }, {});

  return Object.entries(groups).slice(0, 5).map(([date, items]) => {
    const representative =
      items.find((item) => item.dt_txt?.includes("12:00:00")) ||
      items[Math.floor(items.length / 2)];
    const temperatures = items.map((item) => item.main.temp);
    const rain = Math.max(...items.map((item) => item.pop || 0));
    const weather = representative.weather?.[0] || {};

    return {
      date,
      label: new Intl.DateTimeFormat("ko-KR", {
        month: "numeric",
        day: "numeric",
        weekday: "short",
        timeZone: "Asia/Seoul",
      }).format(new Date(`${date}T12:00:00+09:00`)),
      minimum: Math.round(Math.min(...temperatures)),
      maximum: Math.round(Math.max(...temperatures)),
      rain: Math.round(rain * 100),
      description: weather.description || "",
      icon: weatherIconUrl(weather.icon),
    };
  });
}
