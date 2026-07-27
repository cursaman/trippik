import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { hasTourApiKey } from "../api/tourApi";
import { hasWeatherApiKey } from "../api/weatherApi";
import useTrip from "../hooks/useTrip";
import { hasKakaoMapKey } from "../utils/kakaoMap";

const links = [
  ["/", "홈"], ["/places", "관광지"], ["/festivals", "축제"],
  ["/recommend", "여행 추천"], ["/planner", "여행 일정"], ["/wishlist", "보관함"], ["/search", "검색"],
];

export default function Layout() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const { wishlist } = useTrip();
  useEffect(() => {
    setOpen(false);
    window.scrollTo({ top: 0 });
  }, [pathname]);

  return (
    <div className="app">
      <a className="skip" href="#main-content">본문 바로가기</a>
      <header className="header">
        <div className="container header-inner">
          <NavLink className="logo" to="/"><b>T</b> TRIPPIK</NavLink>
          <button className={`menu ${open ? "open" : ""}`} onClick={() => setOpen(!open)} aria-expanded={open} aria-label="메뉴 열기"><span/><span/><span/></button>
          <nav className={`nav ${open ? "open" : ""}`}>
            {links.map(([to, label]) => (
              <NavLink key={to} to={to} end={to === "/"} className={({ isActive }) => isActive ? "active" : ""}>
                {label}{to === "/wishlist" && wishlist.length > 0 && <em>{wishlist.length}</em>}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      {!hasTourApiKey && <div className="api-notice">프로젝트 최상위 <code>.env</code>에 <b>VITE_TOUR_API_KEY</b>를 설정한 후 서버를 다시 실행해 주세요.</div>}
      {hasTourApiKey && (!hasWeatherApiKey || !hasKakaoMapKey) && <div className="api-notice">날씨와 지도를 사용하려면 <b>VITE_WEATHER_API_KEY</b>와 <b>VITE_KAKAO_MAP_KEY</b>를 설정해 주세요.</div>}
      <main id="main-content"><Outlet /></main>
      <footer className="footer"><div className="container"><strong>TRIPPIK</strong><p>날씨를 확인하고, 장소를 고르고, 나만의 부산 여행을 설계하세요.</p><small>한국관광공사 TourAPI · OpenWeather · Kakao Map 데이터를 활용합니다.</small></div></footer>
    </div>
  );
}
