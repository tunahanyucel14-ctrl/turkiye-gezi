"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    setError("");
    try {
      const supabase = createClient();
      const { error: authError } = await supabase.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: `${window.location.origin}/auth/callback?next=/` },
      });
      if (authError) throw authError;
      setMessage("Giriş bağlantısını e-posta adresine gönderdik. Gelen kutunu ve spam klasörünü kontrol et.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Giriş bağlantısı gönderilemedi.");
    } finally {
      setBusy(false);
    }
  }

  return <main style={{minHeight:"100vh",display:"grid",placeItems:"center",padding:24,background:"#f8f7f2",fontFamily:"Arial,sans-serif",color:"#26352e"}}>
    <section style={{width:"min(100%,440px)",background:"#fff",border:"1px solid #e9e9e1",borderRadius:20,padding:32,boxShadow:"0 18px 55px #26352e12"}}>
      <Link href="/" style={{color:"#315e4b",textDecoration:"none",fontWeight:700}}>← TürkiyeGezi</Link>
      <p style={{marginTop:30,color:"#a77b4e",fontSize:11,fontWeight:700,letterSpacing:2}}>YOLCULUĞUN SANA AİT</p>
      <h1 style={{fontSize:30,margin:"8px 0"}}>Hesabına giriş yap</h1>
      <p style={{color:"#7e8981",lineHeight:1.6,fontSize:14}}>E-posta adresini yaz. Sana güvenli bir giriş bağlantısı gönderelim.</p>
      <form onSubmit={submit}>
        <label htmlFor="email" style={{display:"block",fontSize:13,fontWeight:700,margin:"24px 0 8px"}}>E-posta adresi</label>
        <input id="email" type="email" required autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="ornek@mail.com" style={{width:"100%",padding:14,border:"1px solid #e1e6dc",borderRadius:10,fontSize:15}}/>
        <button disabled={busy} style={{width:"100%",marginTop:14,padding:14,border:0,borderRadius:10,background:"#315e4b",color:"#fff",fontWeight:700,fontSize:14,cursor:"pointer",opacity:busy?.7:1}}>{busy?"Gönderiliyor…":"E-posta ile giriş bağlantısı gönder"}</button>
      </form>
      {message&&<p role="status" style={{background:"#edf4ed",color:"#315e4b",padding:12,borderRadius:9,fontSize:13,lineHeight:1.5}}>{message}</p>}
      {error&&<p role="alert" style={{background:"#fff0ed",color:"#a43e2e",padding:12,borderRadius:9,fontSize:13}}>{error}</p>}
      <p style={{fontSize:11,color:"#929a91",lineHeight:1.6,marginTop:24}}>Hesap oluşturmak ücretsizdir. Profilin görüntülenebilir; gezi anıların ise sen paylaşmayı seçmedikçe gizli kalır.</p>
    </section>
  </main>;
}
