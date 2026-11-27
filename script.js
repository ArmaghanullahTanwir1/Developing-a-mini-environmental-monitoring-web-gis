// make the map
var map = new maplibregl.Map({
  container: "map",
  style: "https://tiles.openfreemap.org/styles/liberty",
  center: [73.05, 33.50], // longitude, latitude
  zoom: 9
});

// zoom buttons
map.addControl(new maplibregl.NavigationControl());

// three places: name, longitude, latitude
var places = [
  { name: "Saddar, Rawalpindi", lon: 73.0479, lat: 33.5973 },
  { name: "Taxila", lon: 72.8397, lat: 33.7463 },
  { name: "Gujar Khan", lon: 73.3040, lat: 33.2547 }
];

// API request URL (Open-Meteo)
var apiUrl = "https://api.open-meteo.com/v1/forecast?latitude=33.5973,33.7463,33.2547&longitude=73.0479,72.8397,73.3040&current=temperature_2m,relative_humidity_2m,wind_speed_10m&timezone=Asia%2FKarachi";

// temperature colours: a colour is used when temperature is below "max"
var colors = [
  { max: 10, color: "#1d4ed8", text: "Below 10" },
  { max: 14, color: "#0891b2", text: "10 to below 14" },
  { max: 16, color: "#7c3aed", text: "14 to below 16" },
  { max: 18, color: "#16a34a", text: "16 to below 18" },
  { max: 20, color: "#ca8a04", text: "18 to below 20" },
  { max: 25, color: "#ea580c", text: "20 to below 25" },
  { max: 35, color: "#dc2626", text: "25 to below 35" },
  { max: 100, color: "#7f1d1d", text: "35 and above" }
];

// pick colour from temperature
function getColor(temp) {
  for (var i = 0; i < colors.length; i++) {
    if (temp < colors[i].max) return colors[i].color;
  }
  return colors[colors.length - 1].color;
}

// make the colour key
for (var i = 0; i < colors.length; i++) {
  document.getElementById("legend").innerHTML +=
    '<br><span class="dot" style="background:' + colors[i].color + '"></span>' + colors[i].text;
}

// add marker, popup and side card for one place
function addPlace(place, weather) {
  var temp = weather.temperature_2m;
  var humidity = weather.relative_humidity_2m;
  var wind = weather.wind_speed_10m;
  var color = getColor(temp);

  // popup
  var popupText =
    '<div class="popup-title" style="background:' + color + '">' + place.name + '</div>' +
    '<div class="row"><span>Temperature</span><b>' + temp + ' °C</b></div>' +
    '<div class="row"><span>Relative Humidity</span><b>' + humidity + ' %</b></div>' +
    '<div class="row"><span>Wind Speed</span><b>' + wind + ' km/h</b></div>' +
    '<div class="time">Time: ' + weather.time.replace("T", " ") + '</div>';

  var popup = new maplibregl.Popup({ offset: 45 }).setHTML(popupText);

  // coloured marker that shows the temperature
  var pin = document.createElement("div");
  pin.className = "marker";
  pin.innerHTML = '<div class="label" style="background:' + color + '">' + temp + ' °C</div><div class="arrow"></div>';

  var marker = new maplibregl.Marker({ element: pin, anchor: "bottom" })
    .setLngLat([place.lon, place.lat])
    .setPopup(popup)
    .addTo(map);

  // side card: click to fly to the place
  var card = document.createElement("button");
  card.className = "card";
  card.style.borderLeftColor = color;
  card.innerHTML =
    '<div class="top"><span>' + place.name + '</span><span class="big">' + temp + '°</span></div>' +
    '<div class="small">Humidity ' + humidity + '% &nbsp;|&nbsp; Wind ' + wind + ' km/h</div>';

  card.onclick = function () {
    // close other popups
    document.querySelectorAll(".maplibregl-popup").forEach(function (p) { p.remove(); });
    map.flyTo({ center: [place.lon, place.lat], zoom: 12 });
    popup.setLngLat([place.lon, place.lat]).addTo(map);
  };
  document.getElementById("cards").appendChild(card);
}

// show all three places on the screen
function showAll() {
  var area = new maplibregl.LngLatBounds();
  for (var i = 0; i < places.length; i++) {
    area.extend([places[i].lon, places[i].lat]);
  }
  var space = { top: 90, bottom: 60, left: 360, right: 200 };
  if (window.innerWidth <= 800) space = { top: 280, bottom: 60, left: 50, right: 50 };
  map.fitBounds(area, { padding: space });
}
showAll();

// get weather from the API
fetch(apiUrl)
  .then(function (response) {
    if (!response.ok) throw new Error("API error");
    return response.json();
  })
  .then(function (data) {
    for (var i = 0; i < places.length; i++) {
      addPlace(places[i], data[i].current);
    }
    document.getElementById("status").textContent = "Live data from Open-Meteo. Click a place.";
  })
  .catch(function () {
    document.getElementById("status").textContent = "Weather not loaded. Check internet and refresh.";
  });