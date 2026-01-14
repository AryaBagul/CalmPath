import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet-routing-machine/dist/leaflet-routing-machine.css";
import "leaflet-routing-machine";

/* Fix Leaflet marker icons */
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl:
        "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
    iconUrl:
        "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
    shadowUrl:
        "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// Routing Component
function RoutingControl({ userLocation, destination, onRouteFound, onStopSpeaking }) {
    const map = useMap();

    useEffect(() => {
        if (!userLocation || !destination) return;

        const routingControl = L.Routing.control({
            waypoints: [
                L.latLng(userLocation.lat, userLocation.lng),
                L.latLng(destination.lat, destination.lon),
            ],
            routeWhileDragging: true,
            showAlternatives: false,
            fitSelectedRoutes: true,
            lineOptions: {
                styles: [{ color: "#6b4b32", weight: 5 }],
            },
        })
            .on("routesfound", (e) => {
                const route = e.routes[0];
                const summary = route.summary;
                const firstStep = route.instructions[0]?.text || "Head towards destination";

                // Calculate readable distance and time
                const distanceKm = (summary.totalDistance / 1000).toFixed(1);
                const timeMin = Math.round(summary.totalTime / 60);

                // Create a concise voice message
                const speechText = `Route found. It is ${distanceKm} kilometers away. Travel time is about ${timeMin} minutes. ${firstStep}`;

                // Voice Logic
                window.speechSynthesis.cancel();
                const utterance = new SpeechSynthesisUtterance(speechText);
                utterance.rate = 0.9;
                utterance.pitch = 1.1; // Slightly friendly pitch
                utterance.onend = () => onStopSpeaking();

                onRouteFound(); // Notify parent that speaking started
                window.speechSynthesis.speak(utterance);
            })
            .addTo(map);

        return () => {
            map.removeControl(routingControl);
            window.speechSynthesis.cancel();
            onStopSpeaking();
        };
    }, [map, userLocation, destination]);

    return null;
}

// User Location Component to center map
function LocationMarker({ location }) {
    const map = useMap();
    useEffect(() => {
        if (location) {
            map.flyTo([location.lat, location.lng], 13);
        }
    }, [location, map]);

    return location === null ? null : (
        <Marker position={[location.lat, location.lng]}>
            <Popup>You are here</Popup>
        </Marker>
    );
}

export default function Places() {
    const navigate = useNavigate();

    const [locality, setLocality] = useState("");
    const [area, setArea] = useState("");
    const [placeType, setPlaceType] = useState("park");
    const [places, setPlaces] = useState([]);
    const [userLocation, setUserLocation] = useState(null);
    const [destination, setDestination] = useState(null);
    const [isSpeaking, setIsSpeaking] = useState(false);

    // Manual Location Trigger
    const handleUseMyLocation = () => {
        if (!navigator.geolocation) {
            alert("Geolocation is not supported by your browser");
            return;
        }

        navigator.geolocation.getCurrentPosition(
            (position) => {
                const loc = {
                    lat: position.coords.latitude,
                    lng: position.coords.longitude,
                };
                setUserLocation(loc);
                // Also search for places near users location automatically if they haven't typed anything
                if (!locality) {
                    setLocality("My Location"); // Just for UI feedback
                    setArea("");
                    // In a real app we might reverse geocode here, but for now just setting user location works for the map center
                }
            },
            (error) => {
                console.error("Error getting location", error);
                alert("Unable to retrieve your location");
            }
        );
    };

    const fetchPlaces = async () => {
        if (!locality) {
            alert("Please select a city");
            return;
        }

        const locationQuery = area ? `${area}, ${locality}` : locality;
        const query = `${placeType} in ${locationQuery}`;
        const url = `https://nominatim.openstreetmap.org/search?format=json&q=${query}&limit=10`;

        try {
            const res = await fetch(url);
            const data = await res.json();
            setPlaces(data);
            setDestination(null); // Reset destination on new search
        } catch (error) {
            console.error("Error fetching places:", error);
        }
    };

    const handleStopSpeaking = () => {
        window.speechSynthesis.cancel();
        setIsSpeaking(false);
    };

    return (
        <>
            {/* HEADER */}
            <header className="calm-header">
                <div className="header-left">
                    <div className="logo-block">
                        <h1 className="logo">CalmPath</h1>
                        <p className="tagline">Where puzzle finds calm</p>
                    </div>

                    <button className="back-btn" onClick={() => navigate("/dashboard")}>
                        ← Back to Dashboard
                    </button>
                </div>

                <div className="header-center">
                    <h2 className="page-title">Safe Places</h2>
                </div>

                <div className="header-right">
                    <div className="avatar">U</div>
                    <button className="logout-btn">Logout</button>
                </div>
            </header>

            {/* PAGE */}
            <main className="places-page">
                {/* CONTROLS */}
                <div className="places-controls">
                    <button
                        className="search-btn"
                        style={{ background: "#8b6b4d" }}
                        onClick={handleUseMyLocation}
                    >
                        Use My Location
                    </button>

                    <select
                        value={locality}
                        onChange={(e) => setLocality(e.target.value)}
                    >
                        <option value="">Select City</option>
                        <option value="Mumbai">Mumbai</option>
                        <option value="Pune">Pune</option>
                        <option value="Delhi">Delhi</option>
                        <option value="Bangalore">Bangalore</option>
                    </select>

                    <input
                        type="text"
                        placeholder="Enter Area (e.g. Andheri)"
                        value={area}
                        onChange={(e) => setArea(e.target.value)}
                        className="places-input"
                    />

                    <select
                        value={placeType}
                        onChange={(e) => setPlaceType(e.target.value)}
                    >
                        <option value="park">Parks</option>
                        <option value="library">Libraries</option>
                        <option value="temple">Temples</option>
                        <option value="cafe">Quiet Cafes</option>
                        <option value="museum">Museums</option>
                    </select>

                    <button className="search-btn" onClick={fetchPlaces}>
                        Search Places
                    </button>

                    {isSpeaking && (
                        <button
                            className="search-btn"
                            style={{ background: "#d9534f" }}
                            onClick={handleStopSpeaking}
                        >
                            Stop Voice
                        </button>
                    )}
                </div>

                {/* MAP */}
                <div className="map-wrapper">
                    <MapContainer
                        center={userLocation ? [userLocation.lat, userLocation.lng] : [19.076, 72.8777]}
                        zoom={13}
                        className="map-container"
                    >
                        <TileLayer
                            attribution="© OpenStreetMap contributors"
                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        />

                        {userLocation && <LocationMarker location={userLocation} />}

                        {places.map((place, index) => (
                            <Marker
                                key={index}
                                position={[place.lat, place.lon]}
                                eventHandlers={{
                                    click: () => {
                                        setDestination(place);
                                    },
                                }}
                            >
                                <Popup>
                                    <strong>{place.display_name.split(",")[0]}</strong>
                                    <br />
                                    <button
                                        style={{
                                            marginTop: "8px",
                                            cursor: "pointer",
                                            background: "#6b4f3a",
                                            color: "white",
                                            border: "none",
                                            padding: "6px 12px",
                                            borderRadius: "12px",
                                            fontSize: "0.85rem"
                                        }}
                                        onClick={() => {
                                            if (!userLocation) {
                                                // Fallback to Mumbai if location not set, so routing works
                                                setUserLocation({ lat: 19.076, lng: 72.8777 });
                                                alert("Using default location (Mumbai) since your location was not detected.");
                                            }
                                            setDestination(place);
                                        }}
                                    >
                                        Select Directions 📍
                                    </button>
                                </Popup>
                            </Marker>
                        ))}

                        <RoutingControl
                            userLocation={userLocation}
                            destination={destination}
                            onRouteFound={() => setIsSpeaking(true)}
                            onStopSpeaking={() => setIsSpeaking(false)}
                        />
                    </MapContainer>
                </div>
            </main>
        </>
    );
}
