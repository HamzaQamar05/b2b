'use client';

import { useEffect, useMemo, useState, use } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { patchJSON } from '@/lib/api';
import type { Booking, Business, Feedback, QueueEntry, Resource, Review } from '@/lib/types';

type Tab = 'dashboard' | 'queue' | 'bookings' | 'availability' | 'reviews' | 'feedback';

export default function DashboardPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);

  const [business, setBusiness] = useState<Business | null>(null);
  const [tab, setTab] = useState<Tab>('dashboard');
  const [queue, setQueue] = useState<QueueEntry[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [feedback, setFeedback] = useState<Feedback[]>([]);
  const [resources, setResources] = useState<Resource[]>([]);
  const [scans, setScans] = useState(0);

  async function loadAll(businessId?: string) {
    const id = businessId || business?.id;
    if (!id) return;

    const [q, b, r, f, res, s] = await Promise.all([
      supabase.from('queue_entries').select('*').eq('business_id', id).order('created_at', { ascending: true }),
      supabase.from('bookings').select('*').eq('business_id', id).order('booking_time', { ascending: true }),
      supabase.from('reviews').select('*').eq('business_id', id).order('created_at', { ascending: false }),
      supabase.from('feedback').select('*').eq('business_id', id).order('created_at', { ascending: false }),
      supabase.from('resources').select('*').eq('business_id', id).order('label', { ascending: true }),
      supabase.from('scan_events').select('*', { count: 'exact', head: true }).eq('business_id', id),
    ]);

    setQueue((q.data || []) as QueueEntry[]);
    setBookings((b.data || []) as Booking[]);
    setReviews((r.data || []) as Review[]);
    setFeedback((f.data || []) as Feedback[]);
    setResources((res.data || []) as Resource[]);
    setScans(s.count || 0);
  }
  async function deleteBooking(id: string) {
  const { error } = await supabase.from('bookings').delete().eq('id', id);

  if (error) {
    alert(error.message);
    return;
  }

  setBookings(prev => prev.filter(item => item.id !== id));

  if (business) {
    await loadAll(business.id);
  }
}

  async function deleteQueueEntry(id: string) {
  const res = await fetch('/api/queue', {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ id })
  });

  const json = await res.json();

  if (!res.ok) {
    alert(json.error || 'Failed to delete queue entry');
    return;
  }

  setQueue(prev => prev.filter(item => item.id !== id));

  if (business) {
    await loadAll(business.id);
  }
}

 

  useEffect(() => {
    async function init() {
      const { data } = await supabase
        .from('businesses')
        .select('*')
        .eq('slug', slug)
        .single();

      setBusiness(data as Business);

      if (data) {
        await loadAll(data.id);
      }
    }

    init();
  }, [slug]);

  useEffect(() => {
    if (!business) return;

    const tables = ['queue_entries', 'bookings', 'reviews', 'feedback', 'resources', 'scan_events'];
    const channel = supabase.channel('dashboard-live');

    tables.forEach((table) =>
      channel.on(
        'postgres_changes',
        { event: '*', schema: 'public', table, filter: `business_id=eq.${business.id}` },
        () => loadAll(business.id)
      )
    );

    channel.subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [business]);

  useEffect(() => {
    if (!business) return;

    const interval = setInterval(() => {
      loadAll(business.id);
    }, 3000);

    return () => clearInterval(interval);
  }, [business]);

  const activeQueue = queue.filter(q => ['waiting', 'ready'].includes(q.status));

  const avgWait = useMemo(
    () => activeQueue.length ? Math.max(5, activeQueue.length * 3) : 0,
    [activeQueue.length]
  );

  async function updateQueue(id: string, status: QueueEntry['status']) {
    await patchJSON('/api/queue', { id, status });
    if (business) await loadAll(business.id);
  }

  async function updateBooking(id: string, status: Booking['status']) {
    await patchJSON('/api/bookings', { id, status });
    if (business) await loadAll(business.id);
  }

  async function toggleResource(r: Resource) {
    const next = r.status === 'available'
      ? 'occupied'
      : r.status === 'occupied'
        ? 'reserved'
        : 'available';

    await patchJSON('/api/resources', { id: r.id, status: next });

    if (business) await loadAll(business.id);
  }

  return (
    <main className="dashboard">
      <aside className="sidebar">
        <h2>
          Tapl<span style={{ color: '#c8f135' }}>r</span>
        </h2>

        <p style={{ color: '#888' }}>{business?.name || 'Loading...'}</p>

        {(['dashboard', 'queue', 'bookings', 'availability', 'reviews', 'feedback'] as Tab[]).map(x => (
          <a
            key={x}
            onClick={() => setTab(x)}
            style={{
              background: tab === x ? 'rgba(255,255,255,.1)' : 'transparent',
              color: tab === x ? 'white' : '#aaa',
              cursor: 'pointer'
            }}
          >
            {x[0].toUpperCase() + x.slice(1)}
          </a>
        ))}

        <div className="pill live" style={{ marginTop: 20 }}>
          ● Realtime active
        </div>
      </aside>

      <section className="main">
        <div className="row">
          <div>
            <h1 style={{ margin: 0 }}>{tab[0].toUpperCase() + tab.slice(1)}</h1>
            <p className="muted">Live demo dashboard. Customer actions update this screen automatically.</p>
          </div>

          <div className="row" style={{ gap: 10 }}>
            <button className="btn btn-ghost" onClick={() => business && loadAll(business.id)}>
              Refresh
            </button>

            <a className="btn btn-dark" href={`/b/${slug}`} target="_blank">
              Open Customer Page
            </a>
          </div>
        </div>

        {(tab === 'dashboard' || tab === 'queue') && (
          <div className="grid" style={{ gridTemplateColumns: 'repeat(4,1fr)', margin: '18px 0' }}>
            <KPI label="In Queue" value={activeQueue.length} />
            <KPI label="QR Scans" value={scans} />
            <KPI label="Reviews" value={reviews.length} />
            <KPI label="Avg Wait" value={`${avgWait}m`} />
          </div>
        )}

        {tab === 'dashboard' && (
          <div className="grid" style={{ gridTemplateColumns: '1.5fr 1fr' }}>
            <QueueCard
              queue={queue.slice(0, 5)}
              updateQueue={updateQueue}
              deleteQueueEntry={deleteQueueEntry}
            />

            <div className="grid">
              <BookingsCard
                bookings={bookings.slice(0, 5)}
                updateBooking={updateBooking}
                deleteBooking={deleteBooking}
              />

              <ResourcesCard resources={resources.slice(0, 8)} toggleResource={toggleResource} />
              <ReviewsCard reviews={reviews.slice(0, 3)} />
            </div>
          </div>
        )}

        {tab === 'queue' && (
          <QueueCard
            queue={queue}
            updateQueue={updateQueue}
            deleteQueueEntry={deleteQueueEntry}
          />
        )}

        {tab === 'bookings' && (
          <BookingsCard
            bookings={bookings}
            updateBooking={updateBooking}
            deleteBooking={deleteBooking}
          />
        )}

        {tab === 'availability' && (
          <ResourcesCard resources={resources} toggleResource={toggleResource} />
        )}

        {tab === 'reviews' && <ReviewsCard reviews={reviews} />}
        {tab === 'feedback' && <FeedbackCard feedback={feedback} />}
      </section>
    </main>
  );
}

function KPI({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="card">
      <div className="label">{label}</div>
      <div className="kpi">{value}</div>
    </div>
  );
}

function Status({ s }: { s: string }) {
  return <span className={`status ${s}`}>{s}</span>;
}

function QueueCard({
  queue,
  updateQueue,
  deleteQueueEntry
}: {
  queue: QueueEntry[];
  updateQueue: (id: string, s: QueueEntry['status']) => void;
  deleteQueueEntry: (id: string) => void;
}) {
  return (
    <div className="card">
      <div className="row">
        <h3>Live Queue</h3>
        <span className="muted">{queue.length} entries</span>
      </div>

      <table className="table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Party</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {queue.map(q => (
            <tr key={q.id}>
              <td>
                <strong>{q.customer_name}</strong>
                <div className="muted">{q.phone}</div>
              </td>

              <td>{q.party_size}</td>

              <td>
                <Status s={q.status} />
              </td>

              <td className="row" style={{ justifyContent: 'flex-start' }}>
                <button className="btn btn-ghost" onClick={() => updateQueue(q.id, 'ready')}>
                  Ready
                </button>

                <button className="btn btn-ghost" onClick={() => updateQueue(q.id, 'seated')}>
                  Seat
                </button>

                <button className="btn btn-ghost" onClick={() => updateQueue(q.id, 'cancelled')}>
                  Cancel
                </button>

                <button className="btn btn-ghost" onClick={() => deleteQueueEntry(q.id)}>
                  Delete
                </button>
              </td>
            </tr>
          ))}

          {queue.length === 0 && (
            <tr>
              <td colSpan={4} className="muted">
                No queue entries yet.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

function BookingsCard({
  bookings,
  updateBooking,
  deleteBooking
}: {
  bookings: Booking[];
  updateBooking: (id: string, s: Booking['status']) => void;
  deleteBooking: (id: string) => void;
}) {
  return (
    <div className="card">
      <div className="row">
        <h3>Bookings</h3>
        <span className="muted">{bookings.length} bookings</span>
      </div>

      <table className="table">
        <thead>
          <tr>
            <th>Customer</th>
            <th>Service</th>
            <th>Time</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {bookings.map(b => (
            <tr key={b.id}>
              <td>
                <strong>{b.customer_name}</strong>
                <div className="muted">{b.phone}</div>
              </td>

              <td>{b.service_name}</td>
              <td>{new Date(b.booking_time).toLocaleString()}</td>

              <td>
                <Status s={b.status} />
              </td>

              <td className="row" style={{ justifyContent: 'flex-start' }}>
                <button className="btn btn-ghost" onClick={() => updateBooking(b.id, 'confirmed')}>
                  Confirm
                </button>

                <button className="btn btn-ghost" onClick={() => updateBooking(b.id, 'cancelled')}>
                  Cancel
                </button>

                <button className="btn btn-ghost" onClick={() => deleteBooking(b.id)}>
                  Delete
                </button>
              </td>
            </tr>
          ))}

          {bookings.length === 0 && (
            <tr>
              <td colSpan={5} className="muted">
                No bookings yet.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

function ResourcesCard({
  resources,
  toggleResource
}: {
  resources: Resource[];
  toggleResource: (r: Resource) => void;
}) {
  return (
    <div className="card">
      <h3>Availability</h3>

      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(120px,1fr))' }}>
        {resources.map(r => (
          <button
            key={r.id}
            className="card"
            style={{ cursor: 'pointer', textAlign: 'left' }}
            onClick={() => toggleResource(r)}
          >
            <strong>{r.label}</strong>
            <div className="muted">{r.kind}</div>
            <Status s={r.status} />
          </button>
        ))}
      </div>
    </div>
  );
}

function ReviewsCard({ reviews }: { reviews: Review[] }) {
  return (
    <div className="card">
      <h3>Reviews</h3>

      {reviews.map(r => (
        <div key={r.id} style={{ borderBottom: '1px solid rgba(0,0,0,.08)', padding: '10px 0' }}>
          <strong>{'⭐'.repeat(r.rating)}</strong>
          <span className="muted"> {r.review_type}</span>
          <p>{r.message || 'No message'}</p>
        </div>
      ))}

      {reviews.length === 0 && <p className="muted">No reviews yet.</p>}
    </div>
  );
}

function FeedbackCard({ feedback }: { feedback: Feedback[] }) {
  return (
    <div className="card">
      <h3>Private Feedback</h3>

      {feedback.map(f => (
        <div key={f.id} style={{ borderBottom: '1px solid rgba(0,0,0,.08)', padding: '10px 0' }}>
          <Status s={f.tag} />
          <p>{f.message}</p>
        </div>
      ))}

      {feedback.length === 0 && <p className="muted">No feedback yet.</p>}
    </div>
  );
}