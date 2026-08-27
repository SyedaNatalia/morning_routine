-- CMS tables for the marketing website: "How it works" steps, FAQs, and blog posts.
-- Run this once against your Postgres database. Safe to re-run.

-- 1. How it works steps ---------------------------------------------------
CREATE TABLE IF NOT EXISTS how_it_works_steps (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  order_index INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

INSERT INTO how_it_works_steps (title, description, order_index)
SELECT * FROM (VALUES
  ('Pick your routine', 'Choose from starter templates or build your own from a library of habits hydration, movement, journaling, and more.', 0),
  ('Follow the arc', 'Each morning becomes one guided sequence. Check off steps as you go and watch the arc fill in real time.', 1),
  ('Track your streak', 'See your consistency build day over day, with an honest, encouraging view of your progress not guilt.', 2)
) AS seed(title, description, order_index)
WHERE NOT EXISTS (SELECT 1 FROM how_it_works_steps);

-- 2. FAQs -------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS faqs (
  id SERIAL PRIMARY KEY,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  order_index INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

INSERT INTO faqs (question, answer, order_index)
SELECT * FROM (VALUES
  ('Do I need to wake up early to use this?', 'No. Morning Routine Builder adapts to your actual wake time, whether that''s 5:30am or 9am. What matters is the sequence and consistency of your first hour, not the specific clock time.', 0),
  ('Can I build a completely custom routine?', 'Yes. Start from a template or build entirely from scratch, choosing from a full library of habits and setting your own durations and order.', 1),
  ('What happens if I miss a day?', 'Nothing punishing. Your streak has a built-in grace window, and every routine has a shorter "minimum viable" version designed for your busiest or hardest mornings.', 2),
  ('Is there a free version?', 'Yes the core routine builder, reminders, and tracking are free. A premium plan unlocks advanced analytics, unlimited routines, and deeper personalisation.', 3),
  ('Which platforms is it available on?', 'Morning Routine Builder is available on iOS and Android, with your data syncing automatically across both.', 4)
) AS seed(question, answer, order_index)
WHERE NOT EXISTS (SELECT 1 FROM faqs);

-- 3. Blog posts ---------------------------------------------------------------
CREATE TABLE IF NOT EXISTS blog_posts (
  id SERIAL PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  excerpt TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT '',
  image TEXT NOT NULL DEFAULT '',
  author TEXT NOT NULL DEFAULT '',
  author_role TEXT NOT NULL DEFAULT '',
  read_time TEXT NOT NULL DEFAULT '',
  content JSONB NOT NULL DEFAULT '[]',
  is_published BOOLEAN NOT NULL DEFAULT true,
  published_at TIMESTAMP NOT NULL DEFAULT NOW(),
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

INSERT INTO blog_posts (slug, title, excerpt, category, image, author, author_role, read_time, content, is_published, published_at)
VALUES
(
  'science-of-morning-routines',
  'The Science of Morning Routines: Why the First Hour Matters Most',
  'Your cortisol levels, decision-making capacity, and willpower all peak differently throughout the day. Here is what the research actually says about structuring your first hour awake.',
  'Research',
  'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSrigoa6khwKZZH8s3Glg3ti2yCF3FUoRGYeT8wboFID5fC7_KY16vVJHw&s=10',
  'Dr. Amara Chen',
  'Behavioral Scientist',
  '6 min read',
  '[
    {"type":"p","text":"Most advice about morning routines is repackaged folklore wake up at 5am, drink a glass of water, journal for ten minutes. Some of it is useful. Very little of it is explained. So we went looking for the actual research behind why mornings carry so much weight, and what it means for how you should structure yours."},
    {"type":"h2","text":"Cortisol is not the enemy"},
    {"type":"p","text":"Cortisol gets a bad reputation because of its association with chronic stress, but the hormone follows a natural daily rhythm called the cortisol awakening response. Levels rise sharply in the thirty to forty-five minutes after you wake, giving you a natural surge of alertness before gradually declining through the day. Fighting this rhythm  by reaching for your phone and a wall of notifications the moment you open your eyes spikes cortisol further and can leave you feeling wired but scattered by mid-morning."},
    {"type":"p","text":"The practical takeaway is not complicated: give your nervous system a runway. A few minutes of low-stimulation activity, whether that is stretching, sitting with coffee, or simply not looking at a screen, lets that natural cortisol rise do its job instead of compounding with digital stress."},
    {"type":"h2","text":"Willpower is a finite resource spend it early"},
    {"type":"p","text":"Decision fatigue is well documented: every choice you make draws down a shared pool of mental energy, and that pool is fullest earlier in the day. This is why judges have been shown to grant parole more often in the morning than in the afternoon, and why choices left undecided the night before can quietly drain you before 9am."},
    {"type":"p","text":"This is the entire argument for a fixed routine rather than a daily improvisation. When your morning sequence is decided in advance, you are not spending willpower on deciding you are spending it on doing."},
    {"type":"h2","text":"The first hour sets your baseline, not your ceiling"},
    {"type":"p","text":"It is worth being honest about what a good morning routine can and cannot do. It will not fix a bad night of sleep, and it will not make a genuinely difficult day easy. What it reliably does is set a baseline: a floor below which your focus, mood, and energy are less likely to fall, even when the day goes sideways later."},
    {"type":"p","text":"That is a modest claim, but it is the honest one and it is why small, repeatable morning habits tend to outperform ambitious ones that collapse under their own weight after a week."}
  ]'::jsonb,
  true,
  '2026-06-02'
),
(
  'five-minute-habits-that-compound',
  '5-Minute Habits That Compound Into Real Change',
  'You do not need a two-hour morning ritual. These five small habits take almost no time individually but compound dramatically over a month of consistency.',
  'Habits',
  'https://static.wixstatic.com/media/861526_4c729167584945c0b3d06cf997f0ac8b~mv2.jpg/v1/fill/w_528,h_302,al_c,q_80,usm_0.66_1.00_0.01,enc_avif,quality_auto/861526_4c729167584945c0b3d06cf997f0ac8b~mv2.jpg',
  'Jordan Reyes',
  'Product & Habit Coach',
  '5 min read',
  '[
    {"type":"p","text":"One of the most common reasons morning routines fail is scale. People design a 90-minute ideal morning on a Sunday afternoon, feel great about it, and abandon it by Wednesday because real mornings do not have 90 spare minutes. The fix is not more discipline it is a smaller routine."},
    {"type":"h2","text":"1. Make your bed"},
    {"type":"p","text":"It sounds trivial, but making your bed is a completed task before you have even left your bedroom. That tiny win has a measurable effect on momentum you start the day having already finished something, rather than owing the day a first accomplishment."},
    {"type":"h2","text":"2. Drink a full glass of water before coffee"},
    {"type":"p","text":"You lose water overnight through breathing and sweat, and mild dehydration alone can affect concentration and mood before you have consciously noticed being thirsty. A glass of water first thing is one of the highest-leverage, lowest-effort habits available."},
    {"type":"h2","text":"3. Two minutes of natural light"},
    {"type":"p","text":"Morning light exposure helps anchor your circadian rhythm, which in turn affects when you naturally feel tired at night. Standing near a window or stepping outside for even two minutes can measurably shift how alert you feel an hour later."},
    {"type":"h2","text":"4. Write down the one thing that matters today"},
    {"type":"p","text":"Not a to-do list one sentence. Research on implementation intentions shows that simply naming your single most important task in writing meaningfully increases the odds you actually do it, compared to holding the intention only in your head."},
    {"type":"h2","text":"5. Sixty seconds of stretching"},
    {"type":"p","text":"You do not need a yoga practice. Rolling your shoulders, reaching overhead, and stretching your hamstrings for sixty seconds is enough to signal to your body that the day has started, and it costs less time than scrolling past three notifications."},
    {"type":"p","text":"None of these habits are impressive on their own. Stacked daily over a month, they are the difference between a morning that happens to you and one you actually shaped."}
  ]'::jsonb,
  true,
  '2026-06-10'
),
(
  'why-most-morning-routines-fail',
  'Why Most Morning Routines Fail (and How to Design One That Sticks)',
  'The problem is rarely motivation. It is routine design. Here are the three most common failure points and how to fix each one.',
  'Habits',
  'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSWHNa69CCZuT8WpR0eoebki460NONd_KGAqwnjagmWFN0NW1oBPfXptVP4&s=10',
  'Priya Nandakumar',
  'Head of Content, Morning Routine Builder',
  '7 min read',
  '[
    {"type":"p","text":"If you have ever started a morning routine with real enthusiasm and quietly dropped it two weeks later, you are not undisciplined you are in the majority. Most routines are not abandoned because people stop caring. They are abandoned because the routine itself was built to fail."},
    {"type":"h2","text":"Failure point 1: Too many habits, all at once"},
    {"type":"p","text":"It is tempting to redesign your entire morning overnight meditation, journaling, exercise, cold shower, reading, and a home-cooked breakfast, all starting Monday. Each individual habit might be reasonable, but stacking six new behaviors at once means you are relying on willpower to carry all of them simultaneously, and willpower is not that abundant. Start with one or two habits and only add more once the first ones are automatic."},
    {"type":"h2","text":"Failure point 2: No buffer for bad days"},
    {"type":"p","text":"A routine that only works when everything goes right is not really a routine it is a best-case scenario. Real mornings involve late alarms, sick kids, and bad sleep. The routines that survive have a minimum viable version: if the full routine is thirty minutes, what is the five-minute version you can still do on the worst days?"},
    {"type":"h2","text":"Failure point 3: No visible feedback"},
    {"type":"p","text":"Habits that produce no visible signal of progress are much easier to abandon, because there is nothing reinforcing the behavior day to day. This is why streaks, checklists, and simple progress tracking work not because the number itself matters, but because visible progress makes the habit feel real before the long-term benefits are noticeable on their own."},
    {"type":"h2","text":"Building a routine that actually survives contact with a real week"},
    {"type":"p","text":"The routines that last share three traits: they start small, they have a fallback version for bad days, and they are tracked somewhere visible. None of that requires more motivation than you already have it requires a better-designed system for the motivation you already have to work inside of."}
  ]'::jsonb,
  true,
  '2026-06-17'
),
(
  'morning-routines-for-different-chronotypes',
  'Not a Morning Person? Your Chronotype Might Be Why',
  'The "5am club" does not work for everyone, and the science backs that up. Here is how to build a morning routine around your actual chronotype instead of someone else''s.',
  'Wellness',
  'https://media.phillyvoice.com/media/images/111623_Chronotype_Early_Riser_Nigh.2e16d0ba.fill-735x490.jpg',
  'Dr. Amara Chen',
  'Behavioral Scientist',
  '6 min read',
  '[
    {"type":"p","text":"Chronotype is the scientific term for your natural tendency toward earlier or later sleep and wake times, and it is substantially influenced by genetics not just habit or discipline. If you have ever felt like a 5am morning routine content creator was describing a different species, your chronotype may be part of the reason."},
    {"type":"h2","text":"The three broad chronotypes"},
    {"type":"p","text":"Researchers generally describe chronotypes on a spectrum from strongly morning-oriented (larks) to strongly evening-oriented (owls), with most people falling somewhere in between. Larks wake naturally early and feel sharp soon after. Owls hit their functional peak later in the day and can feel genuinely foggy for the first hour or two after waking, regardless of how much sleep they got."},
    {"type":"h2","text":"Why forcing a 5am routine backfires for owls"},
    {"type":"p","text":"If you are evening-oriented and force yourself into a 5am routine designed for larks, you are not just fighting tiredness you are working against your body''s actual hormonal timing, including a later natural cortisol rise and melatonin decline. The result is often a routine that feels like a daily uphill battle, which is exactly the kind of routine that gets abandoned."},
    {"type":"h2","text":"Designing around your chronotype instead of against it"},
    {"type":"p","text":"The fix is not to give up on structure it is to move the structure to match your biology. An owl''s morning routine might reasonably start at 8am rather than 6am, and that is not a lesser routine, it is simply anchored correctly. What matters is not the specific clock time, but that your first hour awake has the same low-stimulation, intentional structure."},
    {"type":"p","text":"The goal was never to become a morning person in some universal sense. It is to build a first hour that works with the body you actually have."}
  ]'::jsonb,
  true,
  '2026-06-24'
),
(
  'how-streaks-actually-change-behavior',
  'How Streaks Actually Change Behavior (and When They Backfire)',
  'Streaks are one of the most effective habit-tracking mechanics we have and one of the easiest to misuse. Here is the psychology behind why they work and how to avoid the trap.',
  'Product',
  'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTrGhTIpZI7kte-KuG-7FklKLu5rF8ILvgi7LN2fYsxyg&s=10',
  'Jordan Reyes',
  'Product & Habit Coach',
  '5 min read',
  '[
    {"type":"p","text":"Streaks show up everywhere from language apps to fitness trackers because they tap into a well-documented psychological effect: people are more motivated to avoid losing progress than they are to gain new progress. A ten-day streak is not just a record of what you did it is something you now do not want to lose, and that shift in framing is powerful."},
    {"type":"h2","text":"Why streaks work"},
    {"type":"p","text":"A streak converts an abstract goal into a concrete, visible number that updates daily. That immediate feedback loop is exactly what most habits lack on their own the real benefits of a good morning routine are diffuse and slow to notice, while a streak counter is instant and unambiguous."},
    {"type":"h2","text":"Where they backfire"},
    {"type":"p","text":"The failure mode is well known: a single missed day feels like the whole streak has been wasted, which can trigger people to quit entirely rather than simply restart. This is sometimes called the what-the-hell effect, where one lapse gives permission for a much bigger one."},
    {"type":"h2","text":"Designing streaks that forgive"},
    {"type":"p","text":"The healthier version of a streak includes some tolerance for real life a small grace window, or tracking consistency over a rolling period rather than an unbroken chain. The goal of a streak was never to punish a missed day. It is to make the good days visible enough that you want to keep having them."},
    {"type":"p","text":"Used well, a streak is just a mirror that shows you your own consistency. Used poorly, it becomes a stick you beat yourself with. The difference is almost entirely in how forgiving the system is designed to be."}
  ]'::jsonb,
  true,
  '2026-07-01'
)
ON CONFLICT (slug) DO NOTHING;
