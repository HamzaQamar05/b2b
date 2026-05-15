export default function Home() {
  const slug = process.env.NEXT_PUBLIC_DEMO_BUSINESS_SLUG || 'the-local-spot';
  return <main className="landing">
    <nav className="row"><strong style={{fontSize:24}}>Tapl<span style={{color:'#ff4d1c'}}>r</span></strong><div className="row"><a href={`/b/${slug}`}>Customer Demo</a><a className="btn btn-dark" href={`/dashboard/${slug}`}>Dashboard</a></div></nav>
    <section className="hero">
      <span className="pill" style={{background:'#ff4d1c',color:'#fff'}}>QR & NFC Ready</span>
      <h1>Your business,<br/><em>running itself</em><br/>one tap at a time.</h1>
      <p className="muted" style={{fontSize:20,maxWidth:640,lineHeight:1.6}}>A live QR customer flow demo for waitlists, bookings, reviews, private feedback, menus, and business dashboards.</p>
      <div className="row" style={{justifyContent:'flex-start',marginTop:28}}><a className="btn btn-dark" href={`/b/${slug}`}>Open Customer Page</a><a className="btn btn-ghost" href={`/dashboard/${slug}`}>Open Dashboard</a></div>
      <div className="pricing">
        {['Starter $39/mo','Growth $99/mo','Pro $199/mo'].map((p,i)=><div className="card" key={p}><h3>{p}</h3><p className="muted">{i===0?'Reviews, feedback, links, basic analytics.':i===1?'Live queue, bookings, notifications, availability, analytics.':'Multi-location, permissions, AI summaries, API access.'}</p></div>)}
      </div>
    </section>
  </main>
}
