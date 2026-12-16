/* HBCU Achievers · platform data (static preview build)
   REAL  = founder + 2025 honorees (from the 2025 HBCU Achiever Awards program).
   SAMPLE = illustrative member records that show how the directory works. */

window.HA = window.HA || {};

HA.categories = [
  "Education & Academia", "Medicine & Healthcare", "Government & Public Policy",
  "Politics & Public Service", "Law & Legal Services", "Business & Entrepreneurship",
  "Technology & Engineering", "Banking & Finance", "Media & Entertainment",
  "Nonprofit & Community Service", "Military & Public Safety", "Sports & Athletics",
  "Real Estate", "Skilled Trades", "Arts & Culture", "Science & Research",
  "Faith & Ministry", "Transportation & Logistics"
];

HA.levels = ["Student", "Emerging (0-5 yrs)", "Mid-career", "Senior leader", "Executive", "Legacy"];

HA.schools = [
  ["Howard University","Washington","DC"],["University of the District of Columbia","Washington","DC"],
  ["Morehouse College","Atlanta","GA"],["Spelman College","Atlanta","GA"],["Clark Atlanta University","Atlanta","GA"],
  ["Morehouse School of Medicine","Atlanta","GA"],["Savannah State University","Savannah","GA"],
  ["Fort Valley State University","Fort Valley","GA"],["Albany State University","Albany","GA"],["Paine College","Augusta","GA"],
  ["Tennessee State University","Nashville","TN"],["Fisk University","Nashville","TN"],["Meharry Medical College","Nashville","TN"],
  ["LeMoyne-Owen College","Memphis","TN"],["Lane College","Jackson","TN"],
  ["Florida A&M University","Tallahassee","FL"],["Bethune-Cookman University","Daytona Beach","FL"],
  ["Edward Waters University","Jacksonville","FL"],["Florida Memorial University","Miami Gardens","FL"],
  ["North Carolina A&T State University","Greensboro","NC"],["North Carolina Central University","Durham","NC"],
  ["Winston-Salem State University","Winston-Salem","NC"],["Johnson C. Smith University","Charlotte","NC"],
  ["Fayetteville State University","Fayetteville","NC"],["Elizabeth City State University","Elizabeth City","NC"],
  ["Shaw University","Raleigh","NC"],["Saint Augustine's University","Raleigh","NC"],["Bennett College","Greensboro","NC"],
  ["Livingstone College","Salisbury","NC"],
  ["South Carolina State University","Orangeburg","SC"],["Claflin University","Orangeburg","SC"],
  ["Benedict College","Columbia","SC"],["Allen University","Columbia","SC"],["Voorhees University","Denmark","SC"],
  ["Morris College","Sumter","SC"],
  ["Hampton University","Hampton","VA"],["Norfolk State University","Norfolk","VA"],["Virginia State University","Petersburg","VA"],
  ["Virginia Union University","Richmond","VA"],
  ["Morgan State University","Baltimore","MD"],["Bowie State University","Bowie","MD"],["Coppin State University","Baltimore","MD"],
  ["University of Maryland Eastern Shore","Princess Anne","MD"],["Delaware State University","Dover","DE"],
  ["Lincoln University","Lincoln University","PA"],["Cheyney University","Cheyney","PA"],
  ["Jackson State University","Jackson","MS"],["Alcorn State University","Lorman","MS"],["Tougaloo College","Tougaloo","MS"],
  ["Mississippi Valley State University","Itta Bena","MS"],
  ["Southern University","Baton Rouge","LA"],["Grambling State University","Grambling","LA"],
  ["Xavier University of Louisiana","New Orleans","LA"],["Dillard University","New Orleans","LA"],
  ["Prairie View A&M University","Prairie View","TX"],["Texas Southern University","Houston","TX"],
  ["Huston-Tillotson University","Austin","TX"],["Paul Quinn College","Dallas","TX"],["Wiley University","Marshall","TX"],
  ["Alabama A&M University","Huntsville","AL"],["Alabama State University","Montgomery","AL"],["Tuskegee University","Tuskegee","AL"],
  ["Talladega College","Talladega","AL"],["Miles College","Fairfield","AL"],["Stillman College","Tuscaloosa","AL"],
  ["Kentucky State University","Frankfort","KY"],["Langston University","Langston","OK"],
  ["Lincoln University of Missouri","Jefferson City","MO"],["Harris-Stowe State University","St. Louis","MO"],
  ["Philander Smith University","Little Rock","AR"],["University of Arkansas at Pine Bluff","Pine Bluff","AR"],
  ["Wilberforce University","Wilberforce","OH"],["Central State University","Wilberforce","OH"],
  ["West Virginia State University","Institute","WV"],["Bluefield State University","Bluefield","WV"],
  ["Charles R. Drew University of Medicine and Science","Los Angeles","CA"]
].map(([name, city, st]) => ({ name, city, st }));

/* tone = accent hue pair for generated portraits/covers */
HA.people = [
  {
    slug: "christopher-smith", real: true, founder: true,
    name: "Christopher L. Smith", initials: "CS", photo: "assets/img/chris-portrait.jpg",
    headline: "Founder, HBCU Achievers · National Political Strategist",
    school: "Tennessee State University", affiliation: "Alumnus", cls: "",
    city: "Washington", st: "DC", cat: "Politics & Public Service", level: "Executive",
    business: "Vote Influencers", businessUrl: "https://voteinfluencers.com/", mentor: true, greek: "Kappa Alpha Psi Fraternity, Inc. · Alpha Theta",
    about: "Christopher Smith is a national political strategist and organizer who has spent his career turning communities into voting blocs and supporters into leaders. He co-founded Vote Influencers to bring artists, athletes and cultural voices into civic life, and he launched the HBCU Achiever Awards to put the excellence of the HBCU family where it belongs: in front of everyone.",
    legacy: [
      ["Campus", "Tennessee State University", "Where the work started. Initiated into Kappa Alpha Psi, Alpha Theta chapter."],
      ["Organizer", "Campaign field operations", "Years building volunteer programs and turnout operations across the country."],
      ["Founder", "Vote Influencers", "A civic engagement company connecting culture and the ballot box."],
      ["Founder", "HBCU Achiever Awards", "An annual Washington, DC ceremony honoring HBCU excellence. The 3rd annual awards were held September 17, 2026."],
      ["Now", "HBCU Achievers", "Building the living yearbook of the HBCU family."]
    ],
    honors: ["Founder & Host, HBCU Achiever Awards (2025, 2026)"],
    skills: [["Campaign strategy", 0], ["Organizing", 0], ["Coalition building", 0], ["Public speaking", 0], ["Voter engagement", 0]],
    stats: null, tone: [345, 42]
  },

  /* ---- 2026 HBCU Achiever Awards honorees (3rd annual, Sept 17, 2026). Names, titles, schools and bios from the official
         program booklet ("Distinguished Honoree" pages, designed by Morganne Norwood). Portraits for Wilson, Fluellen, Grant,
         Williams and Woodbury come from the booklet; the rest are Leo Operations event photos. ---- */
  { slug: "frederica-wilson", real: true, honoree: 2026, name: "Congresswoman Frederica S. Wilson", initials: "FW", photo: "assets/img/frederica-wilson.jpg",
    headline: "U.S. Representative, Florida's 24th Congressional District", school: "Fisk University", affiliation: "Alumna", city: "Miami", st: "FL",
    cat: "Politics & Public Service", level: "Legacy", tone: [220, 45],
    about: "Congresswoman Frederica S. Wilson represents Florida's 24th Congressional District and has served in the U.S. House since 2010, championing education, workforce development and economic opportunity. Before Congress she was a teacher, elementary school principal, school board member and Florida state legislator, and she founded the 5000 Role Models of Excellence Project, which has mentored thousands of young men. She earned her bachelor's degree in elementary education at Fisk University.",
    legacy: [["Campus", "Fisk University", "Bachelor of Science in Elementary Education."], ["Educator", "Teacher and principal", "Classroom teacher, then elementary school principal."], ["Founder", "5000 Role Models of Excellence Project", "A mentoring initiative for young men pursuing education and opportunity."], ["Public service", "School board and Florida Legislature", "Served on the school board and in the Florida Legislature."], ["Now", "U.S. House of Representatives", "Representing Florida's 24th District since 2010."]],
    honors: ["Distinguished Honoree, HBCU Achiever Awards (2026)"] },
  { slug: "amaris-johnson", real: true, honoree: 2026, name: "Amaris L. Johnson", initials: "AJ", photo: "assets/img/amaris-johnson.jpg",
    headline: "Immediate Past Southern Regional Director, Delta Sigma Theta Sorority, Inc.", school: "Tennessee State University", affiliation: "Alumna",
    greek: "Delta Sigma Theta Sorority, Inc.", city: "", st: "", cat: "Business & Entrepreneurship", level: "Executive", tone: [355, 30],
    about: "Amaris L. Johnson is an operations, sales and business development executive with more than two decades of experience driving growth for Fortune 100 companies, including Eaton Corporation and General Electric, where she rose to Southeast Vice President of Manufacturing Sales over eight states. A proud Tennessee State University alumna with a B.B.A. in Marketing and Management, she serves on the Advisory Board of Directors for the TSU College of Business and has led in Delta Sigma Theta Sorority, Inc. from the collegiate level through the Southern Region.",
    legacy: [["Campus", "Tennessee State University", "B.B.A. in Marketing and Management."], ["Career", "Eaton Corporation and General Electric", "Two decades growing Fortune 100 businesses."], ["Executive", "Southeast VP, Manufacturing Sales", "Led sales across eight states with portfolios over $200 million."], ["Service", "Delta Sigma Theta Sorority, Inc.", "Immediate Past Southern Regional Director."], ["Now", "TSU College of Business", "Advisory Board of Directors."]],
    honors: ["Distinguished Honoree, HBCU Achiever Awards (2026)"] },
  { slug: "brittany-holloman", real: true, honoree: 2026, name: "Brittany A. Holloman, Ph.D.", initials: "BH", photo: "assets/img/brittany-holloman.jpg",
    headline: "Executive Director & CEO, HBCU CARES", school: "Jackson State University", affiliation: "Alumna", city: "", st: "",
    cat: "Education & Academia", level: "Executive", tone: [30, 330],
    about: "Dr. Brittany A. Holloman is a higher education administrator, mentor and advocate for women and underserved communities. As Executive Director and CEO of HBCU CARES, she leads initiatives supporting HBCUs, community colleges and universities through workforce development, research and community engagement. Her HBCU journey spans three institutions: a bachelor's from Stillman College, a master's in Urban and Regional Planning from Alabama A&M University and a Ph.D. in Urban Higher Education from Jackson State University. She also founded The Holloman Foundation.",
    legacy: [["Campus", "Stillman College", "Bachelor of Science."], ["Graduate", "Alabama A&M University", "Master's in Urban and Regional Planning."], ["Doctorate", "Jackson State University", "Ph.D. in Urban Higher Education."], ["Founder", "The Holloman Foundation", "Mentorship and education pathways."], ["Now", "HBCU CARES", "Executive Director and CEO."]],
    honors: ["Distinguished Honoree, HBCU Achiever Awards (2026)"] },
  { slug: "nathan-fluellen", real: true, honoree: 2026, name: "Nathan “World Wide Nate” Fluellen", initials: "NF", photo: "assets/img/nathan-fluellen.jpg",
    headline: "Travel TV Host · Cultural Connector · Surf Advocate", school: "Tennessee State University", affiliation: "Alumnus", city: "", st: "",
    cat: "Media & Entertainment", level: "Executive", tone: [200, 40],
    about: "Nathan “World Wide Nate” Fluellen is an award-winning travel television host, executive producer and cultural influencer reshaping global narratives around Black adventure and surf culture. He founded A Great Day in the Stoke, a gathering dedicated to representation, wellness and joy in Black surfing. His passion for exploration took hold at Tennessee State University, and he has since visited more than 85 countries, all seven continents and all 50 states. He is also the founder of Kavata Swimwear and Kavata Kids.",
    legacy: [["Campus", "Tennessee State University", "Where a professor challenged him to see the world."], ["Television", "Travel TV host and executive producer", "Award-winning travel programming."], ["Founder", "A Great Day in the Stoke", "Celebrating representation and joy in Black surfing."], ["Founder", "Kavata Swimwear and Kavata Kids", "Expanding access to the water."], ["Now", "85+ countries, 7 continents, 50 states", "And counting."]],
    honors: ["Distinguished Honoree, HBCU Achiever Awards (2026)"] },
  { slug: "hamilton-grant", real: true, honoree: 2026, name: "Hamilton Grant", initials: "HG", photo: "assets/img/hamilton-grant.jpg",
    headline: "South Carolina State Representative, House District 79", school: "South Carolina State University", affiliation: "Alumnus", city: "", st: "SC",
    cat: "Politics & Public Service", level: "Senior leader", tone: [210, 35],
    about: "Hamilton Grant is a businessman, community leader and public servant committed to leadership, economic opportunity and community advancement. In November 2024 he was elected to the South Carolina House of Representatives for District 79. A graduate of South Carolina State University, he serves on its Board of Trustees, and his recognitions include SC State's inaugural 40 Under 40 class, SC Black Pages' 20 Under 40 and National Urban League Young Professionals honors.",
    legacy: [["Campus", "South Carolina State University", "Graduate, now a member of the Board of Trustees."], ["Business", "Businessman and community leader", "Business, civic engagement and public service."], ["Elected", "South Carolina House, District 79", "Elected November 2024."]],
    honors: ["Distinguished Honoree, HBCU Achiever Awards (2026)", "SC State University 40 Under 40 (inaugural class)", "SC Black Pages 20 Under 40", "National Urban League Young Professionals Honors"] },
  { slug: "keisha-mulfort", real: true, honoree: 2026, name: "Keisha Mulfort, J.D.", initials: "KM", photo: "assets/img/keisha-mulfort.jpg",
    headline: "Deputy Executive Director & Strategy Officer, ACLU of Florida", school: "Florida A&M University", affiliation: "Alumna", city: "", st: "FL",
    cat: "Law & Legal Services", level: "Executive", tone: [350, 200],
    about: "Keisha Mulfort is the inaugural Deputy Executive Director and Strategy Officer of the ACLU of Florida, where she translates the organization's commitments into coordinated strategy, governance and institutional action. Her career spans law, communications, advocacy and organizational leadership, including service as Deputy Director of Communications and Senior Communications Strategist, and as Chief of Staff and Director of Public Affairs to State Attorney Monique Worrell. A proud double HBCU alumna, she earned dual bachelor's degrees from Fayetteville State University and her Juris Doctor from the Florida A&M University College of Law.",
    legacy: [["Campus", "Fayetteville State University", "Dual bachelor's degrees in English and Political Science."], ["Law school", "Florida A&M University College of Law", "Juris Doctor."], ["Public affairs", "Office of State Attorney Monique Worrell", "Chief of Staff and Director of Public Affairs."], ["Now", "ACLU of Florida", "Inaugural Deputy Executive Director and Strategy Officer."]],
    honors: ["Distinguished Honoree, HBCU Achiever Awards (2026)"] },
  { slug: "alan-williams", real: true, honoree: 2026, name: "Alan B. Williams", initials: "AW", photo: "assets/img/alan-williams.jpg",
    headline: "Former Senior Advisor to Vice President Kamala Harris", school: "Florida A&M University", affiliation: "Alumnus", city: "", st: "FL",
    cat: "Government & Public Policy", level: "Legacy", tone: [215, 40],
    about: "Alan B. Williams is a strategic executive and trusted advisor with more than two decades in government, policy and corporate strategy. His federal service includes Senior Advisor for Public Engagement and Intergovernmental Affairs in the Office of the Vice President, and Deputy Assistant Secretary for Congressional and Intergovernmental Relations at the U.S. Department of Housing and Urban Development. He served four terms in the Florida House of Representatives, where his work included economic development, ethics, voting rights and Florida's Online Voter Registration Law. A third-generation FAMU graduate, he earned his B.S. and M.B.A. from FAMU's School of Business and Industry and is in its Hall of Fame.",
    legacy: [["Campus", "Florida A&M University", "B.S. and M.B.A., School of Business and Industry."], ["Legislature", "Florida House of Representatives", "Four terms; author of Florida's Online Voter Registration Law."], ["Federal", "U.S. Department of Housing and Urban Development", "Deputy Assistant Secretary, Congressional and Intergovernmental Relations."], ["White House", "Office of the Vice President", "Senior Advisor for Public Engagement and Intergovernmental Affairs."], ["Now", "Advisor to companies and campaigns", "Government affairs, stakeholder engagement and strategy."]],
    honors: ["Distinguished Honoree, HBCU Achiever Awards (2026)", "FAMU School of Business and Industry Hall of Fame"] },
  { slug: "terrance-woodbury", real: true, honoree: 2026, name: "Terrance Woodbury", initials: "TW", photo: "assets/img/terrance-woodbury.jpg",
    headline: "Co-Founder & CEO, HIT Strategies", school: "Morehouse College", affiliation: "Alumnus", city: "", st: "",
    cat: "Politics & Public Service", level: "Executive", tone: [230, 40],
    about: "Terrance Woodbury is a campaign strategist and polling expert whose approach centers on translating data into actionable strategy. His work has included national political committees such as the DNC and DSCC and major philanthropies including the Rockefeller and Gates Foundations. Under his leadership HIT Strategies grew from a small startup into a 30-plus-person firm and a resource for understanding and mobilizing key voting blocs. A Morehouse College graduate, he was named to POLITICO's Recast 2023 Power List and the American Association of Political Consultants' 40 Under 40 class of 2023.",
    legacy: [["Campus", "Morehouse College", "Graduate."], ["Founder", "HIT Strategies", "Co-founded; grew it into a 30-plus-person research and strategy firm."], ["Clients", "DNC, DSCC, Rockefeller and Gates Foundations", "Research and strategy for national committees and philanthropies."]],
    honors: ["Distinguished Honoree, HBCU Achiever Awards (2026)", "POLITICO Recast Power List (2023)", "AAPC 40 Under 40 (2023)"] },

  /* ---- 2025 HBCU Achiever Awards honorees (names + titles as printed in the program) ---- */
  { slug: "makeda-mclune", real: true, founder: true, team: true, name: "Makeda McLune", initials: "MM", photo: "assets/img/makeda-mclune.jpg",
    stage: "assets/img/makeda-mic.jpg", stageCap: "On the mic at the 3rd Annual HBCU Achiever Awards",
    headline: "Co-Founder, HBCU Achievers & Vote Influencers · Principal, The McLune Group", school: "", affiliation: "Founder", city: "Miami", st: "FL",
    greek: "Alpha Kappa Alpha Sorority, Inc.", business: "The McLune Group LLC", cat: "Politics & Public Service", level: "Executive", tone: [150, 45] },
  { slug: "britton-smith", real: true, honoree: 2025, name: "Britton Smith", initials: "BS",
    headline: "National Deputy Chief of Staff, Kappa Alpha Psi Fraternity, Inc. · Senior Director, REFORM Alliance",
    school: "", city: "", st: "", cat: "Government & Public Policy", level: "Senior leader", tone: [210, 30] },
  { slug: "heavenly-kimes", real: true, honoree: 2025, name: "Dr. Heavenly Kimes", initials: "HK",
    headline: "Cosmetic Dentist · Media Personality · Activist",
    school: "Florida A&M University", city: "", st: "", cat: "Medicine & Healthcare", level: "Executive", tone: [150, 40] },
  { slug: "killer-mike", real: true, honoree: 2025, name: "Michael “Killer Mike” Render", initials: "MR",
    headline: "Grammy Award-winning Artist · Entrepreneur · Activist",
    school: "Morehouse College", city: "Atlanta", st: "GA", cat: "Media & Entertainment", level: "Legacy", tone: [355, 45] },
  { slug: "erika-west", real: true, honoree: 2025, name: "Erika West", initials: "EW",
    headline: "Co-Founder, Auburn Advisors",
    school: "", city: "", st: "", cat: "Business & Entrepreneurship", level: "Executive", tone: [30, 210] },
  { slug: "glenda-glover", real: true, honoree: 2025, name: "Dr. Glenda Glover", initials: "GG",
    headline: "Former International President, Alpha Kappa Alpha Sorority, Inc. · 8th President of Tennessee State University",
    school: "", city: "Nashville", st: "TN", cat: "Education & Academia", level: "Legacy", tone: [330, 140] },
  { slug: "kevin-kelley", real: true, honoree: 2025, name: "Kevin Kelley", initials: "KK",
    headline: "Attorney · Restaurateur, Kitchen + Kocktails, Kanvas and Vivo",
    school: "", city: "", st: "", cat: "Business & Entrepreneurship", level: "Executive", tone: [280, 40] },
  { slug: "meredith-lilly", real: true, honoree: 2025, name: "Meredith Lilly", initials: "ML",
    headline: "Senior Advisor, Office of Senator Raphael Warnock",
    school: "", city: "Washington", st: "DC", cat: "Government & Public Policy", level: "Senior leader", tone: [10, 190] },
  { slug: "trey-daniels", real: true, honoree: 2025, name: "Trey Daniels", initials: "TD",
    headline: "CEO, The Daniels Group",
    school: "", city: "", st: "", cat: "Politics & Public Service", level: "Executive", tone: [220, 45] },

  /* ---- SAMPLE member records (illustrative only) ---- */
  { slug: "angela-williams", sample: true, name: "Dr. Angela Williams", initials: "AW",
    headline: "Healthcare Executive & Community Advocate", school: "Howard University", affiliation: "Alumna", cls: "2005",
    city: "Atlanta", st: "GA", cat: "Medicine & Healthcare", level: "Executive", mentor: true, business: "Wellness Forward Initiative",
    about: "Healthcare leader dedicated to improving access to quality care, mentoring young professionals and supporting HBCU students.",
    honors: ["Distinguished Alumni Award", "Top 25 Healthcare Leaders, regional business journal"], tone: [345, 160] },
  { slug: "marcus-johnson", sample: true, name: "Marcus Johnson", initials: "MJ", headline: "Founder & CEO, Johnson Logistics Group",
    school: "Morehouse College", affiliation: "Alumnus", cls: "2011", city: "Atlanta", st: "GA", cat: "Business & Entrepreneurship",
    level: "Executive", mentor: true, business: "Johnson Logistics Group", tone: [210, 40] },
  { slug: "denise-carter", sample: true, name: "Dr. Denise Carter", initials: "DC", headline: "Principal & School Administrator",
    school: "South Carolina State University", affiliation: "Alumna", cls: "1998", city: "Columbia", st: "SC", cat: "Education & Academia",
    level: "Senior leader", mentor: true, tone: [0, 45] },
  { slug: "james-robinson", sample: true, name: "James Robinson", initials: "JR", headline: "Senior Software Engineer, Cloud Platforms",
    school: "North Carolina A&T State University", affiliation: "Alumnus", cls: "2016", city: "Charlotte", st: "NC",
    cat: "Technology & Engineering", level: "Mid-career", mentor: true, tone: [200, 50] },
  { slug: "michelle-davis", sample: true, name: "Michelle Davis", initials: "MD", headline: "Deputy City Administrator",
    school: "Claflin University", affiliation: "Alumna", cls: "2007", city: "Spartanburg", st: "SC", cat: "Government & Public Policy",
    level: "Senior leader", tone: [280, 30] },
  { slug: "robert-thompson", sample: true, name: "Robert Thompson, Esq.", initials: "RT", headline: "Managing Partner, Thompson Legal",
    school: "Howard University", affiliation: "Alumnus · J.D.", cls: "2004", city: "Charlotte", st: "NC", cat: "Law & Legal Services",
    level: "Executive", business: "Thompson Legal", mentor: true, tone: [345, 210] },
  { slug: "ashley-jackson", sample: true, name: "Ashley Jackson, RN", initials: "AJ", headline: "Registered Nurse, Cardiac ICU",
    school: "South Carolina State University", affiliation: "Alumna", cls: "2019", city: "Atlanta", st: "GA", cat: "Medicine & Healthcare",
    level: "Emerging (0-5 yrs)", tone: [160, 340] },
  { slug: "david-harris", sample: true, name: "David Harris", initials: "DH", headline: "Owner, Harris Custom Builds",
    school: "Claflin University", affiliation: "Attended", cls: "", city: "Spartanburg", st: "SC", cat: "Skilled Trades",
    level: "Mid-career", business: "Harris Custom Builds", tone: [30, 200] },
  { slug: "kendra-ellis", sample: true, name: "Kendra Ellis", initials: "KE", headline: "VP, Private Wealth Management",
    school: "Spelman College", affiliation: "Alumna", cls: "2009", city: "New York", st: "NY", cat: "Banking & Finance",
    level: "Senior leader", mentor: true, tone: [45, 345] },
  { slug: "andre-mitchell", sample: true, name: "Andre Mitchell", initials: "AM", headline: "Broadcast Journalist & Anchor",
    school: "Hampton University", affiliation: "Alumnus", cls: "2012", city: "Houston", st: "TX", cat: "Media & Entertainment",
    level: "Mid-career", tone: [220, 0] },
  { slug: "tiana-brooks", sample: true, name: "Tiana Brooks", initials: "TB", headline: "Founder, Brooks & Bloom Realty",
    school: "Florida A&M University", affiliation: "Alumna", cls: "2014", city: "Tampa", st: "FL", cat: "Real Estate",
    level: "Mid-career", business: "Brooks & Bloom Realty", tone: [120, 40] },
  { slug: "col-raymond-hayes", sample: true, name: "Col. Raymond Hayes (Ret.)", initials: "RH", headline: "Veteran Advocate & Defense Consultant",
    school: "Tuskegee University", affiliation: "Alumnus", cls: "1988", city: "Washington", st: "DC", cat: "Military & Public Safety",
    level: "Legacy", mentor: true, tone: [90, 30] },
  { slug: "jasmine-okafor", sample: true, name: "Dr. Jasmine Okafor", initials: "JO", headline: "Research Scientist, Genomics",
    school: "Xavier University of Louisiana", affiliation: "Alumna", cls: "2013", city: "Nashville", st: "TN", cat: "Science & Research",
    level: "Mid-career", mentor: true, tone: [180, 320] },
  { slug: "pastor-lamar-green", sample: true, name: "Rev. Lamar Green", initials: "LG", headline: "Senior Pastor & Community Builder",
    school: "Fisk University", affiliation: "Alumnus", cls: "2001", city: "Nashville", st: "TN", cat: "Faith & Ministry",
    level: "Senior leader", tone: [270, 45] },
  { slug: "brianna-cole", sample: true, name: "Brianna Cole", initials: "BC", headline: "Policy Fellow & Graduate Student",
    school: "Tennessee State University", affiliation: "Student", cls: "2027", city: "Nashville", st: "TN", cat: "Government & Public Policy",
    level: "Student", tone: [210, 345] },
  { slug: "omar-banks", sample: true, name: "Omar Banks", initials: "OB", headline: "Athletic Director",
    school: "Jackson State University", affiliation: "Alumnus", cls: "2003", city: "Jackson", st: "MS", cat: "Sports & Athletics",
    level: "Senior leader", mentor: true, tone: [0, 210] },
  { slug: "nia-sanders", sample: true, name: "Nia Sanders", initials: "NS", headline: "Executive Director, Arts Forward",
    school: "Bennett College", affiliation: "Alumna", cls: "2010", city: "Greensboro", st: "NC", cat: "Arts & Culture",
    level: "Senior leader", tone: [300, 45] }
];

HA.awards = [
  ["Lifetime Achievement", "Sustained professional and community impact across a career."],
  ["Distinguished Achiever", "Outstanding career accomplishments at the highest level."],
  ["Emerging Achiever", "Early-career professionals already changing their field."],
  ["40 Under 40", "Accomplished younger professionals setting the pace."],
  ["Entrepreneur of the Year", "Business ownership, innovation and job creation."],
  ["Community Impact", "Service and community development that moves neighborhoods."],
  ["Excellence in Education", "Educators and administrators shaping the next generation."],
  ["Excellence in Healthcare", "Medical and healthcare professionals improving lives."],
  ["Public Service Excellence", "Government and civic contributions."],
  ["HBCU Legacy Award", "Significant contributions to the HBCU community itself."],
  ["Unsung Hero Award", "People making an impact without widespread recognition."]
];

HA.sources = [
  ["LinkedIn", "Professionals with HBCU educational affiliations"],
  ["Alumni associations", "Distinguished and emerging alumni"],
  ["University newsrooms", "Alumni accomplishments and recognition"],
  ["Business journals", "Promotions, executives and entrepreneurs"],
  ["Professional associations", "Doctors, attorneys, educators and engineers"],
  ["Local newspapers", "Community leaders and local achievements"],
  ["Corporate announcements", "New appointments and promotions"],
  ["Government websites", "Public service professionals"],
  ["Community nominations", "Outstanding people who may be overlooked"]
];

HA.process = [
  ["Identify", "Public research, nominations and alumni referrals."],
  ["Verify", "HBCU affiliation, accomplishments and sources."],
  ["Catalog", "Categorized by school, city, profession and career level."],
  ["Invite", "A personal invitation to take part."],
  ["Approve", "The achiever submits a biography, photo and contact permissions."],
  ["Review", "Editorial review confirms accuracy before anything publishes."],
  ["Publish", "The profile goes live in the national yearbook."]
];

HA.events = [
  { city: "Washington, DC", title: "4th Annual HBCU Achiever Awards", kind: "Flagship ceremony", when: "2027 · date to be announced", hero: true },
  { city: "Atlanta, GA", title: "Achievers After Hours", kind: "Regional networking", when: "Date to be announced" },
  { city: "Charlotte, NC", title: "Founders Table", kind: "Business owners roundtable", when: "Date to be announced" },
  { city: "Nashville, TN", title: "Mentor Match Live", kind: "Mentorship pop-up", when: "Date to be announced" },
  { city: "Houston, TX", title: "Achievers After Hours", kind: "Regional networking", when: "Date to be announced" },
  { city: "Columbia, SC", title: "Yearbook Portrait Day", kind: "Free professional portraits for members", when: "Date to be announced" }
];

HA.businesses = [
  { name: "Johnson Logistics Group", owner: "marcus-johnson", cat: "Transportation & Logistics", city: "Atlanta, GA", blurb: "Regional freight and last-mile delivery.", sample: true },
  { name: "Thompson Legal", owner: "robert-thompson", cat: "Law & Legal Services", city: "Charlotte, NC", blurb: "Business formation, contracts and estate planning.", sample: true },
  { name: "Harris Custom Builds", owner: "david-harris", cat: "Skilled Trades", city: "Spartanburg, SC", blurb: "Residential renovation and custom carpentry.", sample: true },
  { name: "Brooks & Bloom Realty", owner: "tiana-brooks", cat: "Real Estate", city: "Tampa, FL", blurb: "First-time buyers and investment property.", sample: true },
  { name: "Wellness Forward Initiative", owner: "angela-williams", cat: "Medicine & Healthcare", city: "Atlanta, GA", blurb: "Community health screenings and education.", sample: true },
  { name: "Vote Influencers", owner: "christopher-smith", cat: "Politics & Public Service", city: "National", blurb: "Civic engagement through culture, artists and influencers.", url: "https://voteinfluencers.com/" }
];

HA.feed = [
  { who: "james-robinson", verb: "was promoted to", what: "Senior Software Engineer", ago: "2h", kudos: 148, kind: "promotion" },
  { who: "denise-carter", verb: "is now open to", what: "mentoring first-year teachers", ago: "5h", kudos: 61, kind: "mentor" },
  { who: "tiana-brooks", verb: "listed a business:", what: "Brooks & Bloom Realty", ago: "1d", kudos: 93, kind: "business" },
  { who: "angela-williams", verb: "signed", what: "Ashley Jackson's yearbook", ago: "1d", kudos: 37, kind: "yearbook", quote: "So proud of you. Same hallways, new heights." },
  { who: "omar-banks", verb: "was nominated for", what: "Community Impact", ago: "2d", kudos: 204, kind: "award" }
];
