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

  <div className="card">
    <h3>Basic $49.99/mo</h3>

    <p className="muted">
      QR customer page, waitlist management, bookings,
      reviews, feedback collection, and analytics dashboard.
    </p>
  </div>

  <div className="card">
    <h3>Premium $99.99/mo</h3>

    <p className="muted">
      Everything in Basic plus advanced analytics,
      live availability tracking, staff management,
      custom branding, and priority support.
    </p>
  </div>

</div>
    </section>
  </main>
}
