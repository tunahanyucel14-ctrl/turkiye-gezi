"use client";

import { useEffect, useMemo, useState } from "react";
import { MapPin, Plus, Search, Compass, CalendarDays, Globe2, LockKeyhole, X, Trash2, Camera, ChevronDown, Map, Heart, Sparkles } from "lucide-react";

type Trip = { id: string; city: string; place: string; date: string; note: string; isPublic: boolean; region: string };
const destinations = [
  { city:"İstanbul",x:25,y:39,region:"Marmara" },{ city:"Edirne",x:13,y:29,region:"Marmara" },{ city:"Çanakkale",x:13,y:51,region:"Marmara" },
  { city:"Bursa",x:29,y:48,region:"Marmara" },{ city:"Eskişehir",x:39,y:48,region:"İç Anadolu" },{ city:"Ankara",x:51,y:43,region:"İç Anadolu" },
  { city:"Konya",x:48,y:62,region:"İç Anadolu" },{ city:"Antalya",x:39,y:78,region:"Akdeniz" },{ city:"Mersin",x:55,y:77,region:"Akdeniz" },
  { city:"Adana",x:64,y:69,region:"Akdeniz" },{ city:"Gaziantep",x:76,y:66,region:"Güneydoğu Anadolu" },{ city:"Şanlıurfa",x:84,y:62,region:"Güneydoğu Anadolu" },
  { city:"Diyarbakır",x:84,y:49,region:"Güneydoğu Anadolu" },{ city:"Van",x:96,y:40,region:"Doğu Anadolu" },{ city:"Erzurum",x:80,y:30,region:"Doğu Anadolu" },
  { city:"Kars",x:94,y:22,region:"Doğu Anadolu" },{ city:"Trabzon",x:71,y:24,region:"Karadeniz" },{ city:"Rize",x:77,y:22,region:"Karadeniz" },
  { city:"Samsun",x:59,y:28,region:"Karadeniz" },{ city:"Giresun",x:67,y:26,region:"Karadeniz" },{ city:"Sinop",x:53,y:22,region:"Karadeniz" },
  { city:"Bolu",x:41,y:36,region:"Karadeniz" },{ city:"İzmir",x:20,y:64,region:"Ege" },{ city:"Muğla",x:27,y:82,region:"Ege" },
  { city:"Denizli",x:31,y:69,region:"Ege" },{ city:"Aydın",x:22,y:72,region:"Ege" }
];
const regions = ["Tümü","Marmara","Ege","Akdeniz","İç Anadolu","Karadeniz","Doğu Anadolu","Güneydoğu Anadolu"];

export default function Home() {
  const [trips,setTrips] = useState<Trip[]>([]);
  const [ready,setReady] = useState(false);
  const [region,setRegion] = useState("Tümü");
  const [query,setQuery] = useState("");
  const [modal,setModal] = useState(false);
  const [city,setCity] = useState("Giresun");
  const [place,setPlace] = useState("");
  const [date,setDate] = useState(new Date().toISOString().slice(0,10));
  const [note,setNote] = useState("");
  const [isPublic,setIsPublic] = useState(false);

  useEffect(() => { try { const saved=localStorage.getItem("turkiye-gezi-trips"); if(saved) setTrips(JSON.parse(saved)); } catch {} setReady(true); }, []);
  useEffect(() => { if(ready) localStorage.setItem("turkiye-gezi-trips",JSON.stringify(trips)); },[trips,ready]);
  const filtered = useMemo(()=>trips.filter(t=>(region==="Tümü"||t.region===region)&&[t.city,t.place,t.note].join(" ").toLocaleLowerCase("tr").includes(query.toLocaleLowerCase("tr"))),[trips,region,query]);
  const addTrip = () => { if(!place.trim()) return; const found=destinations.find(d=>d.city===city); setTrips([{id:crypto.randomUUID(),city,place:place.trim(),date,note:note.trim(),isPublic,region:found?.region||"Diğer"},...trips]); setPlace("");setNote("");setModal(false); };
  const removeTrip = (id:string) => setTrips(trips.filter(t=>t.id!==id));
  const cityCount = new Set(trips.map(t=>t.city)).size;

  return <main className="shell">
    <header className="topbar"><a className="brand" href="#"><span className="brand-mark"><Compass size={22}/></span><span>Türkiye<span className="brand-light">Gezi</span></span></a><nav><a className="nav-active" href="#kesfet">Keşfet</a><a href="#gezilerim">Gezilerim</a><a href="#hakkinda">Hakkında</a></nav><button className="top-add" onClick={()=>setModal(true)}><Plus size={17}/> Gezi ekle</button></header>
    <section className="hero"><div className="hero-copy"><div className="eyebrow"><Sparkles size={14}/> HER YOL BİR HİKÂYE</div><h1>Türkiye’yi keşfet.<br/><em>Anılarını biriktir.</em></h1><p>Gittiğin şehirleri haritanda işaretle, gezilerini kaydet ve kendi Türkiye hikâyeni oluştur.</p><button className="primary" onClick={()=>setModal(true)}><Plus size={18}/> İlk gezini ekle</button><div className="hero-stats"><div><strong>{trips.length}</strong><span>Gezi kaydı</span></div><div><strong>{cityCount}</strong><span>Keşfedilen şehir</span></div><div><strong>81</strong><span>Keşfedilecek şehir</span></div></div></div>
      <div className="hero-art"><div className="map-label"><span className="pulse"/> TÜRKİYE GEZİ HARİTASI</div><svg className="turkey-map" viewBox="0 0 600 360" role="img" aria-label="Türkiye haritası üzerinde gezi şehirleri"><defs><linearGradient id="land" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#f3d7a7"/><stop offset="100%" stopColor="#e9b978"/></linearGradient><filter id="shadow"><feDropShadow dx="0" dy="8" stdDeviation="7" floodOpacity=".13"/></filter></defs><path d="M48 119 L73 91 111 98 133 76 174 89 204 74 238 88 268 72 304 88 341 73 371 91 411 77 442 94 477 81 510 103 548 98 568 122 552 148 565 174 540 191 520 218 488 226 464 247 426 236 400 260 369 248 344 270 309 254 276 268 247 250 216 261 184 238 154 246 131 223 101 225 87 200 61 193 69 165 47 145Z" fill="url(#land)" stroke="#d7a969" strokeWidth="2" filter="url(#shadow)"/><path d="M72 151 Q180 111 274 150 T540 143 M110 211 Q240 172 350 208 T510 202 M205 91 Q225 160 204 242 M365 90 Q350 170 382 250" fill="none" stroke="#fff8eb" strokeWidth="2" strokeDasharray="5 8" opacity=".8"/>{destinations.map(d=><g key={d.city} transform={`translate(${48+d.x*5.2},${54+d.y*2.45})`}><circle r={trips.some(t=>t.city===d.city)?8:4.5} fill={trips.some(t=>t.city===d.city)?"#e36b4f":"#fff"} stroke="#c98249" strokeWidth="2"/>{trips.some(t=>t.city===d.city)&&<circle r="13" fill="none" stroke="#e36b4f" opacity=".35" strokeWidth="2"/>}</g>)}</svg><div className="map-note"><MapPin size={15}/> Her şehir yeni bir hikâye</div><div className="floating-card"><span className="float-icon"><Map size={17}/></span><div><b>Türkiye senin rotan</b><small>Keşfettikçe haritan renklensin</small></div></div></div>
    </section>
    <section className="map-section" id="kesfet"><div className="section-heading"><div><div className="eyebrow">KEŞFETMEYE BAŞLA</div><h2>Türkiye haritan</h2><p>Bir bölge seç, yeni rotalar keşfet.</p></div><span className="free-pill"><Heart size={14}/> Her zaman ücretsiz</span></div>
      <div className="region-tabs">{regions.map(r=><button key={r} className={region===r?"selected":""} onClick={()=>setRegion(r)}>{r}</button>)}</div>
      <div className="explore-grid"><div className="map-panel"><div className="panel-top"><b><MapPin size={16}/> Şehirleri keşfet</b><span>Türkiye · 81 il</span></div><div className="city-grid">{destinations.filter(d=>region==="Tümü"||d.region===region).map(d=><button key={d.city} onClick={()=>{setCity(d.city);setModal(true)}} className={trips.some(t=>t.city===d.city)?"visited":""}><span className="city-dot"/>{d.city}{trips.some(t=>t.city===d.city)&&<span className="visited-check">✓</span>}</button>)}</div><div className="map-legend"><span><i className="dot-visited"/> Gezdiğin şehir</span><span><i className="dot-new"/> Yeni rota</span></div></div>
      <div className="side-panel"><div className="side-title"><div><b>Gezi defterin</b><small>Yolculuklarından kalanlar</small></div><span className="count">{filtered.length}</span></div><div className="searchbox"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Gezilerinde ara..."/></div><div className="trip-list">{filtered.length===0?<div className="empty"><span className="empty-icon"><Camera size={22}/></span><b>Henüz anı yok</b><p>İlk gezini ekle, hikâyen başlasın.</p><button onClick={()=>setModal(true)}>Gezi ekle <Plus size={14}/></button></div>:filtered.map(t=><article className="trip-card" key={t.id}><div className="trip-thumb"><MapPin size={20}/></div><div className="trip-info"><b>{t.place}</b><span>{t.city} · {new Date(t.date+"T12:00:00").toLocaleDateString("tr-TR")}</span>{t.note&&<p>{t.note}</p>}<small>{t.isPublic?<><Globe2 size={11}/> Herkese açık</>:<><LockKeyhole size={11}/> Sadece sen</>}</small></div><button className="delete" aria-label="Geziyi sil" onClick={()=>removeTrip(t.id)}><Trash2 size={15}/></button></article>)}</div></div></div>
    </section>
    <footer id="hakkinda"><a className="brand" href="#"><span className="brand-mark"><Compass size={18}/></span>Türkiye<span className="brand-light">Gezi</span></a><span>Gezdikçe güzelleşen bir Türkiye hikâyesi. <b>♥</b></span><span>Ücretsiz · Herkes için</span></footer>
    {modal&&<div className="overlay" onMouseDown={e=>{if(e.target===e.currentTarget)setModal(false)}}><div className="modal"><div className="modal-head"><div><div className="eyebrow">YENİ BİR ANI</div><h3>Gezini kaydet</h3></div><button className="close" onClick={()=>setModal(false)}><X size={20}/></button></div><label>Şehir<select value={city} onChange={e=>setCity(e.target.value)}>{[...new Set(destinations.map(d=>d.city))].sort((a,b)=>a.localeCompare(b,"tr")).map(c=><option key={c}>{c}</option>)}</select></label><label>Gezinin adı / ziyaret ettiğin yer<input value={place} onChange={e=>setPlace(e.target.value)} placeholder="Örn. Uzungöl gezisi"/></label><label>Tarih<input type="date" value={date} onChange={e=>setDate(e.target.value)}/></label><label>Anıların<textarea value={note} onChange={e=>setNote(e.target.value)} placeholder="Bu gezide neler yaşadın? (İsteğe bağlı)"/></label><button className={`privacy ${isPublic?"public":""}`} onClick={()=>setIsPublic(!isPublic)}>{isPublic?<Globe2 size={17}/>:<LockKeyhole size={17}/>}<span><b>{isPublic?"Herkese açık":"Sadece sen görebilirsin"}</b><small>{isPublic?"Bu anı profilinde herkese görünür.":"Anıların varsayılan olarak gizlidir."}</small></span><span className="toggle">{isPublic?"Açık":"Gizli"}</span></button><button className="primary save" disabled={!place.trim()} onClick={addTrip}>Gezimi kaydet <Plus size={17}/></button></div></div>}
  </main>;
}
