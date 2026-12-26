-- run on its own: new enum values can't be used in the transaction that adds them
alter type public.staff_role add value if not exists 'committee';
alter type public.staff_role add value if not exists 'events';
alter type public.staff_role add value if not exists 'membership';
