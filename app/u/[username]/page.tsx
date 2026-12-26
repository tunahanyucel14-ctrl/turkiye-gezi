import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function PublicProfilePage({params}:{params:Promise<{username:string}>}) {
  const {username}=await params;
  const supabase=await createClient();
  const {data:profile}=await supabase.from("profiles").select("id,username,full_name,bio").eq("username",username).maybeSingle();
  if(!profile)notFound();
  const {data:trips}=await supabase.from("trips").select("id,province_name,title,visited_on,notes").eq("user_id",profile.id).eq("is_public",true).order("visited_on",{ascending:false});
  return <main style={{minHeight:"100vh",background:"#f8f7f2",padding:"38px 18px",fontFamily:"Arial,sans-serif",color:"#26352e"}}>
    <section style={{maxWidth:760,margin:"0 auto"}}>
      <Link href="/" style={{color:"#315e4b",textDecoration:"none",fontWeight:700}}>← TürkiyeGezi</Link>
      <header style={{background:"#fff",border:"1px solid #e9e9e1",borderRadius:18,padding:28,marginTop:22}}>
        <div style={{width:58,height:58,borderRadius:18,background:"#edf4ed",color:"#315e4b",display:"grid",placeItems:"center",fontSize:24,fontWeight:800}}>{(profile.full_name||profile.username||"T").slice(0,1).toLocaleUpperCase("tr")}</div>
        <h1 style={{fontSize:30,margin:"16px 0 5px"}}>{profile.full_name||profile.username}</h1>
        <p style={{color:"#8b958b",fontSize:13,margin:0}}>@{profile.username}</p>
        {profile.bio&&<p style={{fontSize:14,lineHeight:1.7,color:"#667369",marginTop:16}}>{profile.bio}</p>}
        <p style={{fontSize:12,color:"#8b958b",marginBottom:0}}>{trips?.length||0} herkese açık gezi anısı</p>
      </header>
      <h2 style={{fontSize:21,margin:"28px 0 14px"}}>Paylaşılan anılar</h2>
      {!trips?.length?<div style={{background:"#fff",padding:24,borderRadius:14,color:"#8b958b",fontSize:14}}>Henüz herkese açık gezi anısı paylaşılmamış.</div>:<div style={{display:"grid",gap:12}}>{trips.map(trip=><article key={trip.id} style={{background:"#fff",border:"1px solid #e9e9e1",borderRadius:14,padding:20}}>
        <p style={{fontSize:11,color:"#a77b4e",fontWeight:700,margin:"0 0 7px"}}>{trip.province_name} · {new Date(trip.visited_on+"T12:00:00").toLocaleDateString("tr-TR")}</p>
        <h3 style={{fontSize:18,margin:"0 0 8px"}}>{trip.title}</h3>
        {trip.notes&&<p style={{fontSize:13,color:"#667369",lineHeight:1.6,margin:0}}>{trip.notes}</p>}
      </article>)}</div>}
    </section>
  </main>;
}
