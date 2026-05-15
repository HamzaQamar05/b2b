-- Taplr sample business + demo data
insert into businesses (name, slug, address, rating, promo_title, promo_subtitle)
values ('The Local Spot', 'the-local-spot', '123 Main St · Open now', 4.8, 'Happy Hour — 4pm to 7pm', '20% off all services today. No code needed.')
on conflict (slug) do update set name = excluded.name
returning id;

with b as (select id from businesses where slug = 'the-local-spot')
insert into resources (business_id, label, kind, status)
select b.id, x.label, 'table', x.status::resource_status from b, (values
  ('Table 1','occupied'),('Table 2','available'),('Table 3','occupied'),('Table 4','reserved'),
  ('Table 5','available'),('Table 6','available'),('Table 7','occupied'),('Table 8','available')
) as x(label,status)
on conflict do nothing;

with b as (select id from businesses where slug = 'the-local-spot')
insert into queue_entries (business_id, customer_name, phone, party_size, notes, status, created_at)
select b.id, x.name, x.phone, x.party, null, x.status::queue_status, now() - (x.minutes || ' minutes')::interval from b, (values
  ('Marcus T.','647-***-4821',2,'waiting',28),('Priya K.','416-***-9034',1,'waiting',21),
  ('James L.','905-***-1127',4,'waiting',18),('Sofia R.','647-***-3309',2,'ready',14),
  ('Ahmed M.','416-***-6612',1,'waiting',9)
) as x(name,phone,party,status,minutes);

with b as (select id from businesses where slug = 'the-local-spot')
insert into bookings (business_id, customer_name, phone, service_name, booking_time, status)
select b.id, x.name, x.phone, x.service, now() + (x.hours || ' hours')::interval, x.status::booking_status from b, (values
  ('Rachel P.','647-***-1111','Premium Package',2,'confirmed'),('James R.','416-***-2222','Standard Service',4,'pending'),
  ('Aisha K.','905-***-3333','Express Option',6,'confirmed')
) as x(name,phone,service,hours,status);

with b as (select id from businesses where slug = 'the-local-spot')
insert into reviews (business_id, customer_name, rating, review_type, message)
select b.id, x.name, x.rating, x.type::review_type, x.message from b, (values
  ('Sarah M.',5,'google','Absolutely loved the experience. The QR check-in was easy.'),
  ('Tom H.',5,'google','Wait time was accurate and staff notified me right on time.'),
  ('Anonymous',4,'private','Great service, small wait but understandable on a busy day.')
) as x(name,rating,type,message);

with b as (select id from businesses where slug = 'the-local-spot')
insert into feedback (business_id, tag, message)
select b.id, x.tag::feedback_tag, x.message from b, (values
  ('concern','Wait time felt longer than shown. Maybe update the estimate more often?'),
  ('positive','Really smooth experience from scan to being served.')
) as x(tag,message);

with b as (select id from businesses where slug = 'the-local-spot')
insert into scan_events (business_id)
select b.id from b, generate_series(1, 24);
