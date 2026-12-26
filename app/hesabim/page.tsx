"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

type Profile = { username:string; full_name:string; bio:string };
type LocalTrip = { city:string; place:string; date:string; note:string; isPublic:boolean };

export default function AccountPage() {
  const [email,setEmail]=useState("");
  const [profile,setProfile]=useState<Profile>({username:"",full_name:"",bio:""});
  const [busy,setBusy]=useState(true);
  const [saving,setSaving]=useState(false);
  const [importing,setImporting]=useState(false);
  const [notice,setNotice]=useState("");
  const [error,setError]=useState("");
  const [tripCount,setTripCount]=useState(0);
  useEffect(()=>{let alive=true;const supabase=createClient();(async()=>{
    const {data:{user}}=await supabase.auth.getUser();
    if(!user){window.location.href="/giris";return;}
    if(!alive)return;
    setEmail(user.email||"");
    const {data}=await supabase.from("profiles").select("username,full_name,bio").eq("id",user.id).maybeSingle();
    if(data)setProfile({username:data.username||"",full_name:data.full_name||"",bio:data.bio||""});
    const {count}=await supabase.from("trips").select("*",{count:"exact",head:true}).eq("user_id",user.id);
    setTripCount(count||0);setBusy(false);
  })();return()=>{alive=false;};},[]);

  async function saveProfile(event:FormEvent<HTMLFormElement>){
    event.preventDefault();const supabase=createClient();setSaving(true);setError("");setNotice("");
    const {data:{user}}=await supabase.auth.getUser();
    if(!user){setError("Oturumun sona ermiş. Yeniden giriş yap.");setSaving(false);return;}
    const username=profile.username.trim().toLowerCase().replace(/[^a-z0-9_]/g,"");
    if(username.length<3){setError("Kullanıcı adı en az 3 karakter olmalı.");setSaving(false);return;}
    const {error:saveError}=await supabase.from("profiles").upsert({id:user.id,username,full_name:profile.full_name.trim(),bio:profile.bio,updated_at:new Date().toISOString()});
    if(saveError)setError(saveError.message);else{setProfile(p=>({...p,username}));setNotice("Profilin kaydedildi.");}
    setSaving(false);
  }

  async function importTrips(){
    const supabase=createClient();setImporting(true);setError("");setNotice("");
    try{
      const {data:{user}}=await supabase.auth.getUser();
      if(!user)throw new Error("Oturum bulunamadı.");
      const raw=localStorage.getItem("turkiye-gezi-trips");
      const local:LocalTrip[]=raw?JSON.parse(raw):[];
      if(!Array.isArray(local)||!local.length)throw new Error("Bu cihazda aktarılacak gezi kaydı bulunamadı.");
      const {data:existing,error:readError}=await supabase.from("trips").select("title,province_name,visited_on").eq("user_id",user.id);
      if(readError)throw readError;
      const seen=new Set((existing||[]).map(t=>[t.title,t.province_name,t.visited_on].join("|")));
      const rows=local.filter(t=>!seen.has([t.place,t.city,t.date].join("|"))).map(t=>({
        user_id:user.id,
        province_code:t.city.toLowerCase().replace(/[^a-z0-9]+/g,"-"),
        province_name:t.city,title:t.place,visited_on:t.date,notes:t.note,is_public:Boolean(t.isPublic)
      }));
      if(rows.length){const {error:insertError}=await supabase.from("trips").insert(rows);if(insertError)throw insertError;}
      setTripCount((existing||[]).length+rows.length);
      setNotice(rows.length?rows.length+" gezi kaydı hesabına aktarıldı.":"Yeni kayıt yok; gezilerin zaten hesabında.");
    }catch(cause){setError(cause instanceof Error?cause.message:"Aktarım tamamlanamadı.");}
    finally{setImporting(false);}
  }

  async function signOut(){const supabase=createClient();await supabase.auth.signOut();window.location.href="/";}
  if(busy)return <main style={{padding:40,fontFamily:"Arial"}}>Hesabın yükleniyor…</main>;
  return <main style={{minHeight:"100vh",background:"#f8f7f2",padding:"34px 18px",fontFamily:"Arial,sans-serif",color:"#26352e"}}>
    <section style={{maxWidth:720,margin:"0 auto"}}>
      <Link href="/" style={{color:"#315e4b",textDecoration:"none",fontWeight:700}}>← TürkiyeGezi</Link>
      <h1 style={{fontSize:32,margin:"28px 0 6px"}}>Hesabım</h1>
      <p style={{color:"#7e8981",fontSize:14}}>Profilini düzenle, gezilerini hesabına taşı.</p>
      <div style={{background:"#fff",border:"1px solid #e9e9e1",borderRadius:16,padding:24,marginTop:22}}>
        <p style={{fontSize:12,color:"#8b958b"}}>Giriş yapılan e-posta</p><b>{email}</b>
        <form onSubmit={saveProfile}>
          <label style={{display:"block",fontSize:13,fontWeight:700,marginTop:22}}>Kullanıcı adı</label>
          <input required minLength={3} value={profile.username} onChange={e=>setProfile(p=>({...p,username:e.target.value}))} placeholder="ornek_kullanici" style={{width:"100%",padding:12,border:"1px solid #e1e6dc",borderRadius:9,marginTop:7}}/>
          <label style={{display:"block",fontSize:13,fontWeight:700,marginTop:16}}>Görünen ad</label>
          <input value={profile.full_name} onChange={e=>setProfile(p=>({...p,full_name:e.target.value}))} placeholder="Adın veya takma adın" style={{width:"100%",padding:12,border:"1px solid #e1e6dc",borderRadius:9,marginTop:7}}/>
          <label style={{display:"block",fontSize:13,fontWeight:700,marginTop:16}}>Hakkımda</label>
          <textarea value={profile.bio} onChange={e=>setProfile(p=>({...p,bio:e.target.value}))} rows={3} maxLength={240} placeholder="Kısaca kendinden ve seyahatlerinden bahset…" style={{width:"100%",padding:12,border:"1px solid #e1e6dc",borderRadius:9,marginTop:7,resize:"vertical"}}/>
          <button disabled={saving} style={{marginTop:16,padding:"12px 18px",background:"#315e4b",color:"#fff",border:0,borderRadius:9,fontWeight:700}}>{saving?"Kaydediliyor…":"Profili kaydet"}</button>
        </form>
        {profile.username&&<p style={{fontSize:13,marginTop:18}}>Herkese açık profilin: <Link href={"/u/"+profile.username} style={{color:"#315e4b"}}>/u/{profile.username}</Link></p>}
      </div>
      <div style={{background:"#fff",border:"1px solid #e9e9e1",borderRadius:16,padding:24,marginTop:16}}>
        <h2 style={{fontSize:19,marginTop:0}}>Gezi kayıtların</h2>
        <p style={{fontSize:13,color:"#7e8981"}}>Hesabında şu anda {tripCount} kayıt var. Bu cihazda tuttuğun eski kayıtları hesabına aktarabilirsin. Özel anıların gizli kalır.</p>
        <button onClick={importTrips} disabled={importing} style={{padding:"12px 16px",background:"#edf4ed",color:"#315e4b",border:0,borderRadius:9,fontWeight:700}}>{importing?"Aktarılıyor…":"Bu cihazdaki gezileri hesabıma aktar"}</button>
      </div>
      {notice&&<p role="status" style={{background:"#edf4ed",padding:12,borderRadius:9,color:"#315e4b",fontSize:13}}>{notice}</p>}
      {error&&<p role="alert" style={{background:"#fff0ed",padding:12,borderRadius:9,color:"#a43e2e",fontSize:13}}>{error}</p>}
      <button onClick={signOut} style={{marginTop:16,background:"transparent",border:0,color:"#9b5146",padding:8}}>Çıkış yap</button>
    </section>
  </main>;
}
