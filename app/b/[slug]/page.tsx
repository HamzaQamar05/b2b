'use client';

import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';
import { postJSON } from '@/lib/api';
import type { Business } from '@/lib/types';

export default function CustomerPage() {
  const params = useParams();
  const routeSlug = params?.slug;
  const slug = routeSlug && routeSlug !== 'undefined'
    ? String(routeSlug)
    : 'the-local-spot';
  const [business, setBusiness] = useState<Business | null>(null);
  const [tab, setTab] = useState<'waitlist'|'booking'|'review'|'menu'>('waitlist');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [party, setParty] = useState(2);
  const [message, setMessage] = useState('');
  const [rating, setRating] = useState(5);
  const [done, setDone] = useState<string | null>(null);
  const [queueCount, setQueueCount] = useState(0);
  const [avgWait, setAvgWait] = useState(18);

  useEffect(() => {
    
    async function load() {
      const { data } = await supabase.from('businesses').select('*').eq('slug', slug).single();
      setBusiness(data as Business);
      if (data) {
        await postJSON('/api/scan', { businessSlug: slug }).catch(() => null);
        const { count } = await supabase.from('queue_entries').select('*', { count: 'exact', head: true }).eq('business_id', data.id).in('status', ['waiting','ready']);
        setQueueCount(count || 0);
      }
    }
    load();
  }, [slug]);

  useEffect(() => {
    if (!business) return;
    const channel = supabase.channel('customer-queue')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'queue_entries', filter: `business_id=eq.${business.id}` }, async () => {
        const { count } = await supabase.from('queue_entries').select('*', { count: 'exact', head: true }).eq('business_id', business.id).in('status', ['waiting','ready']);
        setQueueCount(count || 0);
      }).subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [business]);

  const serviceTime = useMemo(() => new Date(Date.now() + 24*60*60*1000).toISOString(), []);

  async function joinWaitlist() {
  console.log('joining with slug:', slug);

  await postJSON('/api/queue', {
    businessSlug: slug,
    customerName: name,
    phone,
    partySize: party,
    notes: message
  });

  setDone('You joined the waitlist. Watch the dashboard update live.');
}
  async function book() {
    await postJSON('/api/queue', {
  businessSlug: slug === 'undefined' ? 'the-local-spot' : slug,
  customerName: name,
  phone,
  partySize: party,
  notes: message
});
    setDone('Booking request sent. It appears live on the dashboard.');
  }
  async function submitReview(reviewType: 'google'|'private') {
    await postJSON('/api/reviews', { businessSlug: slug, customerName: name, rating, reviewType, message });
    if (reviewType === 'private') await postJSON('/api/feedback', { businessSlug: slug, tag: rating >= 4 ? 'positive' : 'concern', message: message || 'Private feedback submitted.' });
    setDone('Feedback submitted. The dashboard updates live.');
  }

  return <main className="mobile-shell">
    <div className="row"><div><strong style={{fontSize:18}}>{business?.name || 'Taplr Demo'}</strong><div className="muted">{business?.address || 'Live customer page'}</div></div><span className="pill live">● LIVE</span></div>
    <div className="mobile-card" style={{marginTop:18}}><div className="grid" style={{gridTemplateColumns:'repeat(3,1fr)',textAlign:'center'}}><div><div className="kpi" style={{color:'#c8f135'}}>{queueCount}</div><div className="muted">In Queue</div></div><div><div className="kpi" style={{color:'#ff8c42'}}>~{avgWait}</div><div className="muted">Min Wait</div></div><div><div className="kpi" style={{fontSize:28}}>{business?.rating || '4.8'} ⭐</div><div className="muted">Rating</div></div></div></div>
    <div className="mobile-card" style={{marginTop:14,background:'rgba(77,143,255,.12)',borderColor:'rgba(77,143,255,.2)'}}><strong>{business?.promo_title || 'Happy Hour — 4pm to 7pm'}</strong><div className="muted">{business?.promo_subtitle || '20% off all services today. No code needed.'}</div></div>
    <div className="tabs" style={{marginTop:14}}>{(['waitlist','booking','review','menu'] as const).map(t => <button key={t} onClick={() => {setTab(t);setDone(null);}} className={`tab ${tab===t?'active':''}`}>{t}</button>)}</div>
    {done && <div className="mobile-card" style={{marginTop:14,textAlign:'center'}}><h2>✅ Done</h2><p>{done}</p><button className="btn btn-primary" onClick={()=>setDone(null)}>Do another action</button></div>}
    {!done && <div style={{marginTop:16}}>
      {tab !== 'menu' && <><div className="label">Your name</div><input className="mobile-input" value={name} onChange={e=>setName(e.target.value)} placeholder="Alex Johnson"/><div className="label">Phone</div><input className="mobile-input" value={phone} onChange={e=>setPhone(e.target.value)} placeholder="+1 555 000 0000"/></>}
      {tab==='waitlist' && <div className="grid"><div className="label">Party size</div><select className="mobile-select" value={party} onChange={e=>setParty(Number(e.target.value))}>{[1,2,3,4,5,6].map(n=><option key={n}>{n}</option>)}</select><div className="label">Notes</div><input className="mobile-input" value={message} onChange={e=>setMessage(e.target.value)} placeholder="Window seat, accessibility needs..."/><button className="btn btn-primary" onClick={joinWaitlist}>Join Waitlist →</button></div>}
      {tab==='booking' && <div className="grid"><div className="mobile-card"><strong>Standard Service</strong><div className="muted">Tomorrow · 10:00 AM · 45 min · $35</div></div><button className="btn btn-primary" onClick={book}>Confirm Booking →</button></div>}
      {tab==='review' && <div className="grid"><div className="label">Rating</div><select className="mobile-select" value={rating} onChange={e=>setRating(Number(e.target.value))}>{[5,4,3,2,1].map(n=><option key={n} value={n}>{'⭐'.repeat(n)}</option>)}</select><div className="label">Message</div><textarea className="mobile-textarea" value={message} onChange={e=>setMessage(e.target.value)} placeholder="Tell us about your visit..."/><button className="btn btn-primary" onClick={()=>submitReview('google')}>Submit Google-style Review →</button><button className="btn btn-ghost" onClick={()=>submitReview('private')}>Send Private Feedback</button></div>}
      {tab==='menu' && <div className="grid">{['Signature Experience — $55','Express Option — $20','Premium Package — $95','Treatment Add-On — $12'].map(item => <div className="mobile-card" key={item}>{item}</div>)}</div>}
    </div>}
    <p className="muted" style={{textAlign:'center',marginTop:24}}>Powered by <strong style={{color:'#c8f135'}}>Taplr</strong></p>
  </main>;
}
