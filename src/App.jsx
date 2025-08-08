import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { MapContainer, TileLayer, Marker, Polyline, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Menu, MapPin, Scissors, User, Camera, DollarSign, Phone, LocateFixed, Clock, Instagram } from "lucide-react";

const INSTAGRAM_HANDLE = "leone_lineups";
const INSTAGRAM_URL = `https://instagram.com/${INSTAGRAM_HANDLE}`;

const Button = ({ className = "", children, ...props }) => (
  <button className={`px-4 py-2 rounded-2xl shadow hover:shadow-md transition ${className}`} {...props}>{children}</button>
);
const Card = ({ className = "", children }) => (
  <div className={`rounded-2xl shadow p-5 bg-white ${className}`}>{children}</div>
);

const DefaultIcon = new L.Icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

function FitToPath({ path }) {
  const map = useMap();
  useEffect(() => {
    if (path.length > 0) {
      const bounds = L.latLngBounds(path);
      map.fitBounds(bounds.pad(0.2));
    }
  }, [path, map]);
  return null;
}

function LiveTracker() {
  const [isTracking, setIsTracking] = useState(false);
  const [coords, setCoords] = useState({ lat: 40.7608, lng: -111.8910 });
  const [path, setPath] = useState([]);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);
  const watchIdRef = useRef(null);
  const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${coords.lat},${coords.lng}`;

  const start = () => {
    setError("");
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by this browser.");
      return;
    }
    setIsTracking(true);
    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        const next = { lat: latitude, lng: longitude };
        setCoords(next);
        setPath((p) => [...p, next]);
        setLastUpdated(new Date());
      },
      (err) => {
        setError(err.message || "Failed to get location");
        setIsTracking(false);
      },
      { enableHighAccuracy: true, maximumAge: 1000, timeout: 10000 }
    );
  };

  const stop = () => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setIsTracking(false);
  };

  useEffect(() => () => stop(), []);

  return (
    <Card className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-red-700">
          <MapPin />
          <h3 className="text-xl font-semibold">Live Trailer Location</h3>
        </div>
        <div className="flex gap-2">
          {!isTracking ? (
            <Button className="bg-red-700 text-white" onClick={start}><LocateFixed className="inline mr-2" size={18}/>Start</Button>
          ) : (
            <Button className="bg-gray-200" onClick={stop}><Clock className="inline mr-2" size={18}/>Stop</Button>
          )}
        </div>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      {lastUpdated && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3 bg-red-50 border-red-200">
          <span className="text-sm">Now parked near: {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}</span>
          <a href={mapsUrl} target="_blank" rel="noopener noreferrer">
            <Button className="bg-red-700 text-white">Open in Google Maps</Button>
          </a>
        </div>
      )}
      <div className="h-[380px] w-full overflow-hidden rounded-2xl">
        <MapContainer center={[coords.lat, coords.lng]} zoom={13} className="h-full w-full">
          <TileLayer
            attribution='&copy; <a href="http://osm.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <Marker position={[coords.lat, coords.lng]}>
            <Popup>
              College Cuts Trailer<br/>
              {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}
            </Popup>
          </Marker>
          {path.length > 1 && <Polyline positions={path} />}
          <FitToPath path={path.length ? path : [coords]} />
        </MapContainer>
      </div>
      <p className="text-xs text-gray-600">{lastUpdated ? `Last updated: ${lastUpdated.toLocaleString()}` : "Click ‘Start’ on the trailer phone to broadcast movement."}</p>
    </Card>
  );
}

const barberTeam = [
  { name: "TBD Barber #1", role: "Fade Specialist", bio: "Crisp tapers, skin fades, and fast hands.", img: "" },
  { name: "TBD Barber #2", role: "Texture & Shears", bio: "Scissor work for flow cuts, mullets, and more.", img: "" }
];

const gallery = [
  "https://images.unsplash.com/photo-1593702275309-7b2c6f0a19a6?q=80&w=1200&auto=format&fit=crop"
];

export default function App() {
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen bg-white text-gray-900">
      <nav className="sticky top-0 z-50 backdrop-blur bg-white/90 border-b border-red-700">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <a href="#home" className="flex items-center gap-2 font-bold text-xl text-red-700">
            <Scissors /> College Cuts
          </a>
          <button className="md:hidden" onClick={() => setOpen(!open)}><Menu /></button>
          <div className={`md:flex gap-6 items-center ${open ? 'block' : 'hidden'} md:block`}>
            <a className="hover:text-red-700" href="#map">Live GPS</a>
            <a className="hover:text-red-700" href="#team">Barbers</a>
            <a className="hover:text-red-700" href="#gallery">Cuts</a>
            <a className="hover:text-red-700" href="#pricing">Pricing</a>
            <a className="hover:text-red-700" href="#about">About</a>
            <a className="hover:text-red-700 flex items-center gap-1" href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer"><Instagram size={16}/> IG</a>
            <a className="hover:text-red-700" href="#contact">Contact</a>
          </div>
        </div>
      </nav>

      <header id="home" className="max-w-6xl mx-auto px-4 pt-10 pb-6">
        <div className="grid md:grid-cols-2 gap-8 items-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="text-4xl md:text-5xl font-extrabold leading-tight text-red-700">
              Mobile Barbershop for the College Crowd
            </h1>
            <p className="mt-4 text-lg text-gray-600">
              Fresh, fast, and on your campus. Walk in and get your cut.
            </p>
            <div className="mt-6 flex gap-3">
              <a href="#pricing">
                <Button className="bg-red-700 text-white">$35 Student Cut</Button>
              </a>
              <a href="#map">
                <Button className="bg-white border border-red-700 text-red-700">See Where We Are</Button>
              </a>
            </div>
          </motion.div>
          <div className="hidden md:block">
            <iframe
              src={`https://www.instagram.com/${INSTAGRAM_HANDLE}/embed`}
              width="100%"
              height="400"
              frameBorder="0"
              scrolling="no"
              allowTransparency={true}
              title="Instagram Feed"
            ></iframe>
          </div>
        </div>
      </header>

      <section id="map" className="max-w-6xl mx-auto px-4 pb-12">
        <LiveTracker />
      </section>

      <section id="team" className="bg-white">
        <div className="max-w-6xl mx-auto px-4 py-12">
          <div className="flex items-center gap-2 mb-6 text-red-700">
            <User /><h2 className="text-2xl font-bold">Meet the Barbers</h2>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            {barberTeam.map((b, i) => (
              <Card key={i}>
                <div className="flex gap-4 items-center">
                  {b.img ? <img src={b.img} alt={b.name} className="w-24 h-24 object-cover rounded-2xl"/> : <div className="w-24 h-24 bg-gray-200 rounded-2xl flex items-center justify-center text-gray-500">Photo</div>}
                  <div>
                    <h3 className="text-xl font-semibold">{b.name}</h3>
                    <p className="text-sm text-red-700 font-medium">{b.role}</p>
                    <p className="text-sm text-gray-600 mt-1">{b.bio}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section id="gallery" className="max-w-6xl mx-auto px-4 py-12">
        <div className="flex items-center gap-2 mb-6 text-red-700">
          <Camera /><h2 className="text-2xl font-bold">Recent Cuts</h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {gallery.map((src, i) => (
            <img key={i} src={src} alt={`cut-${i}`} className="rounded-2xl h-44 w-full object-cover"/>
          ))}
        </div>
      </section>

      <section id="pricing" className="bg-red-700 text-white">
        <div className="max-w-6xl mx-auto px-4 py-12">
          <div className="flex items-center gap-2 mb-3">
            <DollarSign /><h2 className="text-2xl font-bold">Pricing</h2>
          </div>
          <Card className="bg-white/95 text-gray-900">
            <h3 className="text-3xl font-extrabold">$35</h3>
            <p className="text-gray-600">Student Cut • ~25–30 min • Walk-in only</p>
            <ul className="mt-4 text-sm text-gray-700 list-disc pl-5">
              <li>Beard trim +$10</li>
              <li>Line-up/neck clean +$10</li>
              <li>Cash, card, or Venmo accepted</li>
            </ul>
          </Card>
        </div>
      </section>

      <section id="about" className="max-w-6xl mx-auto px-4 py-12">
        <div className="flex items-center gap-2 mb-4 text-red-700">
          <Scissors /><h2 className="text-2xl font-bold">Aiden's Story</h2>
        </div>
        <Card>
          <p className="leading-relaxed text-gray-800">
            My name is Aiden and I got into the barber industry in 2020 during COVID... (story as provided)
          </p>
        </Card>
      </section>

      <section id="contact" className="bg-white">
        <div className="max-w-6xl mx-auto px-4 py-12">
          <div className="flex items-center gap-2 mb-6 text-red-700">
            <Phone /><h2 className="text-2xl font-bold">Contact</h2>
          </div>
          <Card>
            <p className="text-lg">Walk in when the trailer is on campus! Call <a href="tel:+14082035686" className="text-red-700 font-bold">(408) 203-5686</a> for info. Follow us on <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="underline">@{INSTAGRAM_HANDLE}</a></p>
          </Card>
        </div>
      </section>

      <footer className="border-t border-red-700">
        <div className="max-w-6xl mx-auto px-4 py-8 text-sm text-gray-600 flex flex-col md:flex-row gap-3 items-center justify-between">
          <p>© {new Date().getFullYear()} College Cuts — Mobile Barbershop</p>
          <p className="text-red-700">Built for students. Powered by good fades. • <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="underline">@{INSTAGRAM_HANDLE}</a></p>
        </div>
      </footer>
    </div>
  );
}
