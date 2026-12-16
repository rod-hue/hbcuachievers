-- Makeda McLune, co-founder (Dec 15 2026). Sources: Vote Influencers founder bio (voteinfluencers.com/about),
-- South Florida Caribbean News, May 23 2023 (MDDBC presidency), LinkedIn (The McLune Group, FIU).
begin;

-- founders hold the first two member numbers: Makeda takes No. 0002, Amaris Johnson (unclaimed) takes Makeda's old 12
update profiles set member_no = 99999 where slug = 'makeda-mclune';
update profiles set member_no = 12 where slug = 'amaris-johnson' and member_no = 2;

update profiles set
  headline = 'Co-Founder, HBCU Achievers & Vote Influencers · Principal, The McLune Group',
  about = $$Makeda McLune came to politics through culture. She started in the entertainment industry with Luther "Uncle Luke" Campbell and Luke Records, working on films about local government in Black and brown communities, on racial profiling, and on the Rock the Vote tour across Florida. That work put her in the room where music, community and the ballot meet, and she never left it.

She went on to build The McLune Group LLC, a South Florida firm focused on strategy, community advocacy, fundraising training and workforce development, and to co-found Vote Influencers with Christopher Smith, a minority-owned, majority female-owned firm that brings artists, creators and cultural leaders to campaigns, colleges and nonprofits. Together they launched the HBCU Achiever Awards and HBCU Achievers. In 2023 she was elected President of the Miami-Dade Democratic Black Caucus under the banner "Taking Our Seat," pushing for Black and Caribbean communities to be at the table in boardrooms and at commission meetings, not just on the sidelines.

A two-time breast cancer survivor, Makeda speaks about health disparities in African American and Caribbean communities and fights for pay equity, wealth building, small business and affordable housing. She is a first-generation Jamaican American, a proud "Jamerican," a member of Alpha Kappa Alpha Sorority, Inc., and a graduate of Florida International University, where she studied International Relations with a minor in Political Science.$$,
  school = '', affiliation = 'Founder', class_year = '',
  organization = 'Alpha Kappa Alpha Sorority, Inc.',
  category = 'Politics & Public Service', career_level = 'Executive',
  city = 'Miami', state = 'FL',
  business = 'The McLune Group LLC',
  linkedin = 'https://www.linkedin.com/in/makedamclune/',
  socials = '{"linkedin": "https://www.linkedin.com/in/makedamclune/"}'::jsonb,
  skills = '{"Campaign strategy","Community advocacy","Fundraising","Workforce development","Coalition building","Celebrity surrogates"}',
  verified = true, membership_status = 'comped', member_no = 2,
  card_theme = 'emerald', card_pos = '50% 20%',
  status = 'published', published_at = coalesce(published_at, now())
where slug = 'makeda-mclune';

delete from legacy_entries where profile_id = (select id from profiles where slug = 'makeda-mclune');
insert into legacy_entries (profile_id, kind, title, detail, year, position)
select id, k, t, d, y, n from profiles, (values
  ('Campus', 'Florida International University', 'International Relations, minor in Political Science.', '', 0),
  ('Start', 'Luke Records', 'Worked with Luther "Uncle Luke" Campbell on films about local government in Black and brown communities, racial profiling and the Rock the Vote tour in Florida.', '', 1),
  ('Organizing', 'Florida grassroots movements', 'Led organizing with the Florida Grassroots Coalition, Women''s March and RiseUp!.', '', 2),
  ('Founder', 'The McLune Group LLC', 'Strategy, community advocacy, fundraising training and workforce development for South Florida.', '', 3),
  ('Founder', 'Vote Influencers', 'Co-founded with Christopher Smith: artists, creators and cultural leaders brought into campaigns, colleges and nonprofits.', '', 4),
  ('2023', 'President, Miami-Dade Democratic Black Caucus', 'Elected for the 2023-2025 term under the theme "Taking Our Seat."', '2023', 5),
  ('Founder', 'HBCU Achiever Awards', 'Co-founded the annual Washington, DC ceremony honoring HBCU excellence.', '', 6),
  ('Now', 'HBCU Achievers', 'Co-founder of the living yearbook of the HBCU family.', '', 7)
) as v(k, t, d, y, n) where slug = 'makeda-mclune';

delete from honors where profile_id = (select id from profiles where slug = 'makeda-mclune');
insert into honors (profile_id, title, year)
select id, t, y from profiles, (values
  ('Co-Founder, HBCU Achiever Awards', ''),
  ('President, Miami-Dade Democratic Black Caucus (2023-2025)', '2023')
) as v(t, y) where slug = 'makeda-mclune';

delete from profile_media where profile_id = (select id from profiles where slug = 'makeda-mclune');
insert into profile_media (profile_id, url, caption, year, w, h, position)
select id, u, c, y, w, h, n from profiles, (values
  ('https://hbcuachievers.com/assets/img/makeda-mic.jpg', 'On the mic at the 3rd Annual HBCU Achiever Awards, Washington, DC', '2026', 720, 670, 0),
  ('https://hbcuachievers.com/assets/img/makeda-mclune.jpg', 'On the Vote Influencers step and repeat', '2026', 733, 1100, 1)
) as v(u, c, y, w, h, n) where slug = 'makeda-mclune';

commit;
select slug, member_no, headline, city, verified from profiles where slug in ('makeda-mclune', 'amaris-johnson', 'christopher-smith') order by member_no;
