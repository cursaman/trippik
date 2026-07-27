import axios from "axios";

const WEATHER_API_KEY = import.meta.env.VITE_WEATHER_API_KEY;

export const hasWeatherApiKey = Boolean(
  WEATHER_API_KEY && WEATHER_API_KEY !== "YOUR_OPENWEATHER_API_KEY",
);

const weatherApi = axios.create({
  baseURL: "https://api.openweathermap.org/data/2.5",
  timeout: 12000,
});

function checkKey() {
  if (!hasWeatherApiKey) {
    throw new Error(".env에 VITE_WEATHER_API_KEY를 설정해 주세요.");
  }
}

function checkCoordinates(latitude, longitude) {
  if (!Number.isFinite(Number(latitude)) || !Number.isFinite(Number(longitude))) {
    throw new Error("날씨를 조회할 관광지 좌표가 없습니다.");
  }
}

async function request(path, latitude, longitude, signal) {
  checkKey();
  checkCoordinates(latitude, longitude);

  try {
    const response = await weatherApi.get(path, {
      params: {
        lat: latitude,
        lon: longitude,
        appid: WEATHER_API_KEY,
        units: "metric",
        lang: "kr",
      },
      signal,
    });
    return response.data;
  } catch (error) {
    if (error.name === "CanceledError") throw error;
    if (error.response?.status === 401) {
      throw new Error("날씨 API 키가 올바르지 않거나 아직 활성화되지 않았습니다.");
    }
    if (error.response?.status === 429) {
      throw new Error("날씨 API 호출 한도를 초과했습니다.");
    }
    if (error.code === "ECONNABORTED") {
      throw new Error("날씨 서버의 응답 시간이 초과되었습니다.");
    }
    throw new Error("날씨 정보를 불러오지 못했습니다.");
  }
}

export const getCurrentWeather = (latitude, longitude, signal) =>
  request("/weather", latitude, longitude, signal);

export const getWeatherForecast = (latitude, longitude, signal) =>
  request("/forecast", latitude, longitude, signal);
