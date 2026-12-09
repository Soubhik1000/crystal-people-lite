create table if not exists employees (
  id text primary key,
  name text not null,
  title text not null
);

create table if not exists reviews (
  id uuid primary key default gen_random_uuid(),
  employee_id text not null references employees(id),
  month text not null,                       -- 'YYYY-MM'
  output_quality int not null check (output_quality between 1 and 5),
  attendance int not null check (attendance between 1 and 5),
  teamwork int not null check (teamwork between 1 and 5),
  comment text not null,
  reviewed_by text not null default 'm1',
  created_at timestamptz not null default now(),
  unique (employee_id, month)
);

-- Prototype only: open policies. Replace with real auth + RLS for production.
alter table employees enable row level security;
alter table reviews enable row level security;
create policy "proto_all_employees" on employees for all using (true) with check (true);
create policy "proto_all_reviews" on reviews for all using (true) with check (true);

insert into employees (id, name, title) values
 ('e1','Aarav Sharma','Frontend Developer'),('e2','Diya Patel','Backend Developer'),
 ('e3','Rohan Mehta','QA Engineer'),('e4','Ananya Iyer','UI/UX Designer'),
 ('e5','Kabir Singh','DevOps Engineer'),('e6','Meera Nair','Product Analyst'),
 ('e7','Vikram Rao','Backend Developer'),('e8','Ishita Gupta','Frontend Developer'),
 ('e9','Arjun Das','Data Engineer'),('e10','Sneha Reddy','HR Executive'),
 ('e11','Nikhil Joshi','Support Lead'),('e12','Pooja Verma','QA Engineer'),
 ('e13','Rahul Bose','Mobile Developer'),('e14','Tanvi Kulkarni','Content Strategist'),
 ('e15','Siddharth Roy','Sales Associate'),('e16','Kavya Menon','Marketing Executive'),
 ('e17','Aditya Khanna','Full Stack Developer'),('e18','Riya Chatterjee','Accounts Executive'),
 ('e19','Manish Yadav','Operations Associate'),('e20','Neha Kapoor','Project Coordinator')
on conflict (id) do nothing;

-- Sample history (Sep-Nov for everyone, a few December reviews done)
with s as (
  select e.id, m.month,
    2 + floor(random()*4)::int q, 2 + floor(random()*4)::int a, 2 + floor(random()*4)::int t
  from employees e
  cross join (values ('2026-09'),('2026-10'),('2026-11'),('2026-12')) m(month)
  where m.month <> '2026-12' or random() < 0.2
)
insert into reviews (employee_id, month, output_quality, attendance, teamwork, comment)
select id, month, q, a, t,
  case
    when (q+a+t)/3.0 >= 4 then 'Delivered high-quality work on time and supported teammates during the sprint.'
    when (q+a+t)/3.0 >= 3 then 'Solid month overall, though a couple of deadlines slipped and updates came late.'
    else 'Output quality and attendance both fell short this month; we agreed on a support plan.'
  end
from s
on conflict (employee_id, month) do nothing;

create table if not exists ai_summaries (
  employee_id text primary key references employees(id),
  signature text not null,
  trend text not null,
  summary text not null,
  actions jsonb not null default '[]',
  created_at timestamptz not null default now()
);
alter table ai_summaries enable row level security;
create policy "proto_all_ai_summaries" on ai_summaries for all using (true) with check (true);
grant select, insert, update, delete on public.ai_summaries to anon, authenticated;

grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.employees to anon, authenticated;
grant select, insert, update, delete on public.reviews to anon, authenticated;