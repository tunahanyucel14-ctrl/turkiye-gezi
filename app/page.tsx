"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { createClient } from "@/lib/supabase/client";
const TravelMap = dynamic(() => import("./components/TravelMap"), { ssr: false });
import { MapPin, Plus, Search, Compass, Globe2, LockKeyhole, X, Trash2, Camera, Map, Heart, Sparkles } from "lucide-react";
import cityData from "./cities.json";

type Trip = { id: string; city: string; place: string; date: string; note: string; isPublic: boolean; region: string };
type Destination = { city: string; region: string; lat: number; lon: number; x: number; y: number };
const destinations: Destination[] = cityData.map((city) => ({
  ...city,
  x: ((city.lon - 26) / 18.5) * 100,
  y: ((42.3 - city.lat) / 6.7) * 100,
}));
const regions = ["Tümü","Marmara","Ege","Akdeniz","İç Anadolu","Karadeniz","Doğu Anadolu","Güneydoğu Anadolu"];

export default function Home() {
  const [trips,setTrips] = useState<Trip[]>([]);
  const [ready,setReady] = useState(false);
  const [userId,setUserId] = useState<string|null>(null);
  const [region,setRegion] = useState("Tümü");
  const [query,setQuery] = useState("");
  const [modal,setModal] = useState(false);
  const [city,setCity] = useState("Giresun");
  const [place,setPlace] = useState("");
  const [date,setDate] = useState(()=>new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10));
  const [note,setNote] = useState("");
  const [isPublic,setIsPublic] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      let localTrips: Trip[] = [];
      try {
        const saved = localStorage.getItem("turkiye-gezi-trips");
        if (saved) {
          const parsed: unknown = JSON.parse(saved);
          if (Array.isArray(parsed)) localTrips = parsed.filter((item): item is Trip => {
            if (!item || typeof item !== "object") return false;
            const trip = item as Partial<Trip>;
            return typeof trip.id === "string" && typeof trip.city === "string" && typeof trip.place === "string" && typeof trip.date === "string" && typeof trip.note === "string" && typeof trip.isPublic === "boolean" && typeof trip.region === "string";
          });
        }
      } catch { localStorage.removeItem("turkiye-gezi-trips"); }
      try {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const { data, error } = await supabase.from("trips").select("id,province_name,title,visited_on,notes,is_public").eq("user_id", user.id).order("visited_on", { ascending: false });
          if (error) throw error;
          if (!active) return;
          setUserId(user.id);
          const cloudTrips: Trip[] = (data || []).map(item => ({
            id: item.id, city: item.province_name, place: item.title, date: item.visited_on,
            note: item.notes, isPublic: item.is_public,
            region: destinations.find(d => d.city === item.province_name)?.region || "Diğer"
          }));
          const cloudKeys = new Set(cloudTrips.map(t => [t.city, t.place, t.date].join("|")));
          const localOnly = localTrips.filter(t => !cloudKeys.has([t.city, t.place, t.date].join("|")));
          setTrips([...cloudTrips, ...localOnly]);
        } else if (active) setTrips(localTrips);
      } catch { if (active) setTrips(localTrips); }
      if (active) setReady(true);
    };
    void load();
    return () => { active = false; };
  }, []);
  useEffect(() => { if(ready) { try { localStorage.setItem("turkiye-gezi-trips",JSON.stringify(trips)); } catch {} } },[trips,ready]);
  const filtered = useMemo(()=>trips.filter(t=>(region==="Tümü"||t.region===region)&&[t.city,t.place,t.note].join(" ").toLocaleLowerCase("tr").includes(query.toLocaleLowerCase("tr"))),[trips,region,query]);
  const addTrip = async () => {
    if (!place.trim()) return;
    const found = destinations.find(d => d.city === city);
    const trip: Trip = { id: crypto.randomUUID(), city, place: place.trim(), date, note: note.trim(), isPublic, region: found?.region || "Diğer" };
    if (userId) {
      try {
        const supabase = createClient();
        const { data, error } = await supabase.from("trips").insert({
          user_id: userId,
          province_code: city.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
          province_name: city,
          title: trip.place,
          visited_on: date,
          notes: trip.note,
          is_public: isPublic
        }).select("id").single();
        if (error) throw error;
        if (data?.id) trip.id = data.id;
      } catch {
        window.alert("Gezi cihazına kaydedildi ancak hesabına eşitlenemedi. Hesabım bölümünden tekrar aktarabilirsin.");
      }
    }
    setTrips([trip, ...trips]);
    setPlace(""); setNote(""); setModal(false);
  };
  const removeTrip = (id:string) => {
    setTrips(trips.filter(t=>t.id!==id));
    if (userId && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
      void createClient().from("trips").delete().eq("id", id).eq("user_id", userId);
    }
  };
  const cityCount = new Set(trips.map(t=>t.city)).size;

  return <main className="shell">
    <header className="topbar"><a className="brand" href="#"><span className="brand-mark"><Compass size={22}/></span><span>Türkiye<span className="brand-light">Gezi</span></span></a><nav><a className="nav-active" href="#kesfet">Keşfet</a><a href="#gezilerim">Gezilerim</a><a href="#hakkinda">Hakkında</a></nav><a href="/hesabim" style={{fontSize:12,color:"#315e4b",textDecoration:"none",fontWeight:700}}>Hesabım / Giriş</a><button className="top-add" onClick={()=>setModal(true)}><Plus size={17}/> Gezi ekle</button></header>
    <section className="hero"><div className="hero-copy"><div className="eyebrow"><Sparkles size={14}/> HER YOL BİR HİKÂYE</div><h1>Türkiye’yi keşfet.<br/><em>Anılarını biriktir.</em></h1><p>Gittiğin şehirleri haritanda işaretle, gezilerini kaydet ve kendi Türkiye hikâyeni oluştur.</p><button className="primary" onClick={()=>setModal(true)}><Plus size={18}/> İlk gezini ekle</button><div className="hero-stats"><div><strong>{trips.length}</strong><span>Gezi kaydı</span></div><div><strong>{cityCount}</strong><span>Keşfedilen şehir</span></div><div><strong>81</strong><span>Türkiye ili</span></div></div></div>
      <div className="hero-art"><div className="map-label"><span className="pulse"/> 81 İL · GEZİ NOKTALARI</div><div className="real-map"><TravelMap visitedCities={[...new Set(trips.map((trip) => trip.city))]} /></div><div className="map-note"><MapPin size={15}/> Her şehir yeni bir hikâye</div><div className="floating-card"><span className="float-icon"><Map size={17}/></span><div><b>Türkiye senin rotan</b><small>Keşfettikçe haritan renklensin</small></div></div></div>
    </section>
    <section className="map-section" id="kesfet"><div className="section-heading"><div><div className="eyebrow">KEŞFETMEYE BAŞLA</div><h2>Türkiye haritan</h2><p>Bir bölge seç, yeni rotalar keşfet.</p></div><span className="free-pill"><Heart size={14}/> Her zaman ücretsiz</span></div>
      <div className="region-tabs">{regions.map(r=><button key={r} className={region===r?"selected":""} onClick={()=>setRegion(r)}>{r}</button>)}</div>
      <div className="explore-grid"><div className="map-panel"><div className="panel-top"><b><MapPin size={16}/> Şehirleri keşfet</b><span>Türkiye · 81 il</span></div><div className="city-grid">{destinations.filter(d=>region==="Tümü"||d.region===region).map(d=><button key={d.city} onClick={()=>{setCity(d.city);setModal(true)}} className={trips.some(t=>t.city===d.city)?"visited":""}><span className="city-dot"/>{d.city}{trips.some(t=>t.city===d.city)&&<span className="visited-check">✓</span>}</button>)}</div><div className="map-legend"><span><i className="dot-visited"/> Gezdiğin şehir</span><span><i className="dot-new"/> Yeni rota</span></div></div>
      <div className="side-panel" id="gezilerim"><div className="side-title"><div><b>Gezi defterin</b><small>Yolculuklarından kalanlar</small></div><span className="count">{filtered.length}</span></div><div className="searchbox"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Gezilerinde ara..."/></div><div className="trip-list">{filtered.length===0?<div className="empty"><span className="empty-icon"><Camera size={22}/></span><b>Henüz anı yok</b><p>İlk gezini ekle, hikâyen başlasın.</p><button onClick={()=>setModal(true)}>Gezi ekle <Plus size={14}/></button></div>:filtered.map(t=><article className="trip-card" key={t.id}><div className="trip-thumb"><MapPin size={20}/></div><div className="trip-info"><b>{t.place}</b><span>{t.city} · {new Date(t.date+"T12:00:00").toLocaleDateString("tr-TR")}</span>{t.note&&<p>{t.note}</p>}<small>{t.isPublic?<><Globe2 size={11}/> Paylaşım tercihi açık</>:<><LockKeyhole size={11}/> Özel kayıt</>}</small></div><button className="delete" aria-label="Geziyi sil" onClick={()=>removeTrip(t.id)}><Trash2 size={15}/></button></article>)}</div></div></div>
    </section>
    <footer id="hakkinda"><a className="brand" href="#"><span className="brand-mark"><Compass size={18}/></span>Türkiye<span className="brand-light">Gezi</span></a><span>Gezdikçe güzelleşen bir Türkiye hikâyesi. <b>♥</b></span><span>Ücretsiz · Herkes için</span></footer>
    {modal&&<div className="overlay" onMouseDown={e=>{if(e.target===e.currentTarget)setModal(false)}}><div className="modal"><div className="modal-head"><div><div className="eyebrow">YENİ BİR ANI</div><h3>Gezini kaydet</h3></div><button className="close" onClick={()=>setModal(false)}><X size={20}/></button></div><label>Şehir<select value={city} onChange={e=>setCity(e.target.value)}>{[...new Set(destinations.map(d=>d.city))].sort((a,b)=>a.localeCompare(b,"tr")).map(c=><option key={c}>{c}</option>)}</select></label><label>Gezinin adı / ziyaret ettiğin yer<input value={place} onChange={e=>setPlace(e.target.value)} placeholder="Örn. Uzungöl gezisi"/></label><label>Tarih<input type="date" value={date} onChange={e=>setDate(e.target.value)}/></label><label>Anıların<textarea value={note} onChange={e=>setNote(e.target.value)} placeholder="Bu gezide neler yaşadın? (İsteğe bağlı)"/></label><button className={`privacy ${isPublic?"public":""}`} onClick={()=>setIsPublic(!isPublic)}>{isPublic?<Globe2 size={17}/>:<LockKeyhole size={17}/>}<span><b>{isPublic?"Paylaşım tercihi açık":"Sadece sen görebilirsin"}</b><small>{isPublic?"Profil paylaşımı açıldığında herkese görünür.":"Anıların varsayılan olarak gizlidir."}</small></span><span className="toggle">{isPublic?"Açık":"Gizli"}</span></button><button className="primary save" disabled={!place.trim()} onClick={addTrip}>Gezimi kaydet <Plus size={17}/></button></div></div>}
  </main>;
}
