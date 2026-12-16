-- LinkedIn profiles, matched Dec 15 2026 via LinkedIn people search (title/org/school checked against each bio)
begin;
update profiles p set linkedin = v.u from (values
 ('christopher-smith','https://www.linkedin.com/in/christopher-smith-a43561138/'),
 ('brittany-holloman','https://www.linkedin.com/in/brittany-a-holloman-ph-d-9436b193/'),
 ('britton-smith','https://www.linkedin.com/in/britton-smith-29b405129/'),
 ('heavenly-kimes','https://www.linkedin.com/in/dr-heavenly-kimes-1b80397/'),
 ('keisha-mulfort','https://www.linkedin.com/in/keishamulfort/'),
 ('kevin-kelley','https://www.linkedin.com/in/kevin-kelley-966b69106/'),
 ('amaris-johnson','https://www.linkedin.com/in/msamarisj/'),
 ('meredith-lilly','https://www.linkedin.com/in/meredithlilly1/'),
 ('alan-williams','https://www.linkedin.com/in/alanwilliams1/'),
 ('hamilton-grant','https://www.linkedin.com/in/hamilton-grant-mba-1b5771a3/'),
 ('nathan-fluellen','https://www.linkedin.com/in/worldwidenate/'),
 ('terrance-woodbury','https://www.linkedin.com/in/terrance-woodbury-614b7bb4/'),
 ('jonathan-jackson','https://www.linkedin.com/in/jonathan-l-jackson-83537a236/'),
 ('tezlyn-figaro','https://www.linkedin.com/in/tezlyn-figaro-4518876/'),
 ('anthony-holloman','https://www.linkedin.com/in/anthony-holloman-ed-d-47354511/'),
 ('nina-packer','https://www.linkedin.com/in/ninapacker/'),
 ('toni-rose','https://www.linkedin.com/in/toni-rose-3a80b99/'),
 ('stefanie-brown-james','https://www.linkedin.com/in/stefaniebrownjames/'),
 ('rahsheim-wright','https://www.linkedin.com/in/rahsheim-wright-b132a662/'),
 ('inga-willis','https://www.linkedin.com/in/ingawillis/'),
 ('harold-love','https://www.linkedin.com/in/harold-love-048b2210/'),
 ('derrick-johnson','https://www.linkedin.com/in/derrick-johnson-5054a44/'),
 ('waikinya-clanton','https://www.linkedin.com/in/waikinyaclanton/'),
 ('andi-pringle','https://www.linkedin.com/in/andrea-andi-pringle-55b3536/'),
 ('keenan-austin-reed','https://www.linkedin.com/in/keenan-austin-reed-2842a815/'),
 ('chris-rey','https://www.linkedin.com/in/therealchrisrey/'),
 ('lanoral-thomas','https://www.linkedin.com/in/lanoral-thomas-617674b2/'),
 ('lemia-jenkins','https://www.linkedin.com/in/dr-lemia-jenkins-71848638/'),
 ('nicole-venable','https://www.linkedin.com/in/nicolevenable106/'),
 ('steven-reed','https://www.linkedin.com/in/steven-l-reed-18a253/')
) v(s,u) where p.slug = v.s;
commit;
select count(*) filter (where linkedin <> '') from profiles where status='published';
