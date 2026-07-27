import { useEffect, useRef, useState } from "react";
import { loadKakaoMap } from "../utils/kakaoMap";

export default function KakaoMap({ places = [], title = "관광지 지도", compact = false }) {
  const containerRef = useRef(null);
  const [error, setError] = useState("");
  const validPlaces = places.filter(
    (place) => Number.isFinite(Number(place.mapX)) && Number.isFinite(Number(place.mapY)),
  );
  const placeSignature = validPlaces
    .map((place) => `${place.contentId}:${place.mapX}:${place.mapY}`)
    .join("|");

  useEffect(() => {
    if (!validPlaces.length) {
      setError("지도에 표시할 위치정보가 없습니다.");
      return undefined;
    }

    let active = true;
    loadKakaoMap()
      .then((kakao) => {
        if (!active || !containerRef.current) return;
        setError("");
        const positions = validPlaces.map(
          (place) => new kakao.maps.LatLng(Number(place.mapY), Number(place.mapX)),
        );
        const map = new kakao.maps.Map(containerRef.current, {
          center: positions[0],
          level: validPlaces.length === 1 ? 4 : 7,
        });
        const bounds = new kakao.maps.LatLngBounds();

        positions.forEach((position, index) => {
          bounds.extend(position);
          const marker = document.createElement("button");
          marker.type = "button";
          marker.className = "kakao-number-marker";
          marker.textContent = String(index + 1);
          marker.title = validPlaces[index].title;
          new kakao.maps.CustomOverlay({
            map,
            position,
            content: marker,
            yAnchor: 1,
          });

          const info = document.createElement("div");
          info.className = "kakao-place-info";
          const name = document.createElement("b");
          name.textContent = `${index + 1}. ${validPlaces[index].title}`;
          const address = document.createElement("span");
          address.textContent = validPlaces[index].address || "주소 정보 없음";
          info.append(name, address);
          const infoOverlay = new kakao.maps.CustomOverlay({
            position,
            content: info,
            yAnchor: 1.75,
          });
          marker.addEventListener("click", () => {
            infoOverlay.setMap(infoOverlay.getMap() ? null : map);
            map.panTo(position);
          });
        });

        if (positions.length > 1) {
          new kakao.maps.Polyline({
            map,
            path: positions,
            strokeWeight: 4,
            strokeColor: "#f97316",
            strokeOpacity: 0.8,
            strokeStyle: "solid",
          });
          map.setBounds(bounds, 45, 45, 45, 45);
        }
      })
      .catch((mapError) => active && setError(mapError.message));

    return () => {
      active = false;
    };
  }, [placeSignature]);

  return (
    <section className={`map-panel ${compact ? "compact" : ""}`}>
      <div className="map-panel-head"><span className="eyebrow">KAKAO MAP</span><h2>{title}</h2></div>
      {error ? <div className="map-error">{error}</div> : <div ref={containerRef} className="kakao-map"/>}
    </section>
  );
}
