# Heat The Pergola, the "umph" edition (owner, 27 Nov 2026): a tension-led story built on the base edition's pages.
import os
_BASE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'pergola-2027', 'content.py')
_g = {'__file__': os.path.abspath(_BASE), '__name__': 'base'}
exec(open(_BASE).read(), _g)
for _k in ('SOURCES', 'FRAMES', 'HEIGHTS', 'NOTE', 'img'):
    globals()[_k] = _g[_k]
TITLE = 'Heat The Pergola · Bromic 2027'
FILE = 'Bromic-Heat-The-Pergola-2027'
FOLIO = 'Heat The Pergola · 2027'
P = _g['PAGES']


def pg(t, kicker, h2, *blocks):
    return dict(type=t, kicker=kicker, h2=h2, blocks=list(blocks))


def find(h2):
    return next(p for p in P if p.get('h2') == h2)


def ren(h2_old, h2_new):
    return dict(find(h2_old), h2=h2_new)


cover = dict(P[0], sub='Extend the moment under every roof', blurb='For pergola makers, dealers and specifiers.')

hook = dict(type='hero', img='w-gazebo-bromic', pos='50% 50%', kicker='The Opportunity', n='23%',
            h2='Of Homeowners Plan Heat In From The Start',
            line='Most think of it once the pergola is up and the first cool evening arrives. Bring it into the first conversation, and the evenings look after themselves.')

value = pg('money', 'The Case For Heat', 'More Evenings For Them. More Margin For You.',
  ('lede', 'A heated pergola gets used in more months of the year. That is the reason to buy it, and the reason it sells.'),
  ('cols', [[
    ('h4', 'For the homeowner'),
    ('ul', ['**More of the year:** spring and autumn evenings, and winter in milder climates.',
            '**More of what they paid for:** a pergola that is a room, not a summer shade.',
            '**Planned in:** wiring hidden in the structure, heat aimed at the seats.']),
  ], [
    ('h4', 'For the dealer'),
    ('ul', ['**A bigger ticket:** heaters, controls and wiring on the same order.',
            '**Better margin:** more value per visit, the same crew, the same day.',
            '**Fewer callbacks and more referrals:** done once, seen working by friends and neighbours.']),
  ]]),
  ('diag', 'value', '680 210'),
  ('photo', 'w-strx-230222-bromic-dc-1', 230, 'Tungsten Electric on a louvered pergola.', '50% 40%'))

SCRIPT1 = [('Discover', 'When do you picture using it? Late summer dinners, autumn evenings, game nights in winter?', 'Ask before you design. The answer sizes the heat.'),
           ('Design it in', 'We\'ll mark the heater positions now, so the wiring goes inside the posts and nothing shows.', 'Heat goes on the drawing, not the add-on list.'),
           ('Show it', 'This is how the heat falls on the table. Here is Tungsten in your frame colour, and Platinum if you want it flush.', 'Use the coverage images and the finish swatches.'),
           ('Quote it as standard', 'Your pergola, with heat and controls, ready for every season.', 'Quote heat in the base package, with a version without.'),
           ('Install once', 'We pre-wire every bay while the frame is open.', 'One visit, no retrofit.'),
           ('Hand over', 'Here is your app: the roof, the lights and the heat together.', 'Set zones and schedules on their phone before you leave.')]
script1 = pg('script', 'Selling Heat · 1 of 2', 'Put Heat In The First Conversation',
  ('lede', 'Six steps from the first visit to the first warm evening.'),
  ('html', '<div class="sp">' + ''.join(f'<div class="sps"><span>{i}</span><div><h3>{t}</h3><p class="say">"{s}"</p><p>{n}</p></div></div>' for i, (t, s, n) in enumerate(SCRIPT1, 1)) + '</div>'))

OBJ = [('"It\'s over budget."', 'Tungsten Classic and Select give the same heat coverage at two price points. Platinum is there when the design leads. Start with one heater over the table and pre-wire for more.'),
       ('"We\'ll add heat later."', 'Later means opening the frame and running visible conduit. Pre-wire now, and both Tungsten and Platinum, surface or recessed, stay an option.'),
       ('"Will we really use it?"', 'Ask how many evenings they lose to the cold now. Tungsten for strong, directional warmth; Platinum for quiet heat with very little visible glow.'),
       ('"Heaters look bulky."', 'Tungsten Series II is slim, on one post, in black, white or graphite. Platinum is 2.1 in deep glass-ceramic and recesses flush in a solid bay.'),
       ('"We\'re by the sea."', 'Tungsten Coastal and Platinum Electric Marine are both built in 316 marine-grade stainless; Coastal adds a corrosion-resistant coating.'),
       ('"Not another app."', 'Affinity runs Tungsten and Platinum alike, with Alexa, Google and the home system they already have.'),
       ('"Gas is cheaper."', 'Under a roof, electric Tungsten and Platinum need no gas line, flue or ventilation sums, and switch on instantly.'),
       ('"The electrician will cost a fortune."', 'Tungsten and Platinum each take one dedicated circuit per heater or controller channel. Run while the frame is open, it is the least it will ever cost.')]
script2 = pg('script', 'Selling Heat · 2 of 2', 'Answers To Every Objection',
  ('html', '<div class="ob">' + ''.join(f'<div class="obj"><h3>{q}</h3><p>{a_}</p></div>' for q, a_ in OBJ) + '</div>'))

def research():
    p_ = dict(find('Six Things Buyers Want From Heat')); p_['blocks'] = [(b[0], b[1].replace('img/t2-single-post-black.jpg', 'img/w-vbb7428.jpg')) if b[0] == 'html' else b for b in p_['blocks']]; return p_

see = pg('see', 'See The Warmth', 'Where The Heat Lands',
  ('lede', 'Each heater warms a defined zone below it. Plan the heat like the furniture.'),
  ('photo', 'rv-hb-tungsten-6kw-terrace', 465, 'Tungsten 6 kW over a dining table: up to 160 ft².'),
  ('photos', [('rv-hb-platinum-4500w-lounge', 'Platinum 4500 W over a lounge: up to 143 ft².'), ('rv-hb-eclipse-pendant-dining', 'Eclipse over a round table: up to 121 ft².')], 229))

CM = [('#1E1E1E', 'Black frame', 'dk-Tungsten-Series-II-Select-black-hero', 'Select in black'),
      ('#F4F4F2', 'White frame', 'dk-Tungsten-Series-II-Select-3kw-white-hero', 'Select in white'),
      ('#4A4D50', 'Grey frame', 'dk-Tungsten-Series-II-Select-graphite-hero', 'Select in graphite'),
      ('#5B4636', 'Bronze frame', 'dk-Tungsten-Series-II-Select-3kw-black-hero', 'Select in black')]
def colour():
    base = find('Graphite Joins Black And White')['blocks']
    tiles = '<div class="cm">' + ''.join(f'<div class="cmt"><div class="cmb" style="background:{col}"><span style="color:{"#222" if col == "#F4F4F2" else "#fff"}">{fr}</span></div><div class="cmi"><img src="img/{im}.jpg" alt="{h}"></div><b>{h}</b></div>' for col, fr, im, h in CM) + '</div>'
    return pg('issue', 'Colour That Matches The Frame', 'Every Frame, A Perfect Match', ('p', 'Black, white and graphite, carried through the whole heater, to sit with every frame colour.'), ('html', tiles), base[2])

def place():
    b = find('Where And How High')['blocks']
    return pg('plan', 'Planning', 'Warm From 8 To 12 Feet', b[0], b[1], ('h4', 'Where to mount on the pergola'), ('diag', 'mount2', '680 270'), b[4])

def cs(i, t, loc, line, flag=''):
    return f'<div class="csc"><div class="csi">{img(i, t)}</div><span class="loc">{loc}</span><h3>{t}</h3><p>{line}</p></div>'
case1 = pg('case', 'Pergola Stories · United States', 'The Boardwalk, Irvine: A Workplace Under Pergolas',
  ('photo', 'w-boardwalk-edits-49', 420, 'Platinum Electric in the pergolas of The Boardwalk\'s courtyard.'),
  ('cols', [[('h4', 'The brief'), ('p', 'An office campus wanted its two-acre courtyard used for work, meetings and breaks in every season, not just on warm afternoons.'),
             ('h4', 'The solution'), ('p', 'Platinum Electric heaters set into the courtyard\'s pergolas: low-profile glass-ceramic heat over the seating, part of the architecture.')],
            [('h4', 'The result'), ('p', 'A courtyard that works as an outdoor office and meeting space through the cooler months.'),
             ('photo', 'w-boardwalk-edits-27', 170, 'The Boardwalk courtyard.')]]))
case2 = pg('case', 'Pergola Stories · Europe And Canada', 'Two Rooms Under Opening Roofs',
  ('html', '<div class="cs2">' + cs('w-kion-sui-madrid-spain-tungsten-electric-5', 'Kion & Sui, Madrid', 'Spain · Restaurant', 'Tungsten Electric along the beams of an opening louvered roof turns the terrace into the restaurant\'s best room, in every season.') +
           cs('v-predator-ridge-range-1', 'Predator Ridge, Vernon', 'Canada · Golf resort', 'A retractable-roof pergola over the patio and fourteen Bromic 6000 W electric heaters turned it into a three-season dining room.') + '</div>'))
case3 = pg('case', 'Pergola Stories · Around The World', 'From Brisbane To Bellheim',
  ('html', '<div class="cs4">' +
   cs('w-calilehero-2', 'The Calile Hotel, Brisbane', 'Australia · Hotel', 'A Platinum Electric heater in each of seven poolside cabanas, controlled by guests from inside.') +
   cs('v-skyview-livonia-1', 'Private home, Livonia', 'United States · Residence', 'Bromic heaters built into a StruXure louvered roof, with solar screens, for a room used all year.') +
   cs('w-dsc01766-bearbeitet', 'Pool house, Bellheim', 'Germany · Residence', 'Eclipse heaters on straight poles with the Eclipse Dimmer Controller, planned with a Bromic heating expert for a low ceiling.') +
   cs('v-turtle-bay-pub-1', 'Turtle Bay Pub, Lake Country', 'Canada · Pub', 'A freestanding louvred pergola with privacy screens and Bromic gas heaters added about 50 seats for three seasons.') + '</div>'),
  ('p', 'Photos of third-party projects: permission to publish to be confirmed.'))

lookup = dict(type='hero', img='w-mountain-view-retreat-platinum-electric-rece', pos='38% 50%', kicker='Spot The Heater', h2='Look Up. That\'s The Heater.',
              line='Platinum Electric, recessed flush in the louvered roof: glass-ceramic, 2.1 in deep. Warmth you feel, not a fixture you see.')
evening = pg('evening', 'Extend The Moment', 'From Sunset To Last Call',
  ('html', '<div class="ev">' + ''.join(f'<figure><div class="evi">{img(i, t)}</div><figcaption><b>{t}</b>{d}</figcaption></figure>' for i, t, d in [
     ('l-007-041', 'Sunset', 'The light goes; the warmth stays.'), ('w-gno-2', 'Dinner', 'Heat over the table, aimed at the seats.'),
     ('w-slc-bromic-heater-1-cropped', 'Late', 'Eclipse keeps the table warm and lit.'), ('w-kion-sui-madrid-spain-tungsten-electric-5', 'Last call', 'The terrace stays full.')]) + '</div>'))

hero2 = pg('hero2', 'Meet Tungsten Series II', 'Made For The Pergola',
  ('html', '<div class="h2w"><img src="img/dk-Tungsten-Series-II-Select-black-hero.jpg" alt="Tungsten Series II Select in black on its single post">'
           '<div class="co c1"><b>One single post</b>wiring inside, no junction box on show</div>'
           '<div class="co c2"><b>14% slimmer</b>and a third lighter than Series I</div>'
           '<div class="co c3"><b>IPX5</b>for rain through open louvres</div>'
           '<div class="co c4"><b>Up to 6 kW</b>dual elements, dimmed from the app</div></div>'),
  ('photos', [('dk-Tungsten-Series-II-Select-family-three-finishes', 'Black, white and graphite.'),
              ('dk-Tungsten-Series-II-Select-graphite-grille-macro', 'The Diamond Pattern front.')], 230))

disappear = dict(type='hero', img='w-mountain-view-retreat-platinum-electric-rece', pos='50% 50%', kicker='Platinum Electric',
                 h2='Heat That Disappears Into The Roof', line='Glass-ceramic, 2.1 in deep, recessed flush in a 7.1 in cavity.')

close = pg('close', 'Next', 'Three Steps To A Warm Pergola',
  ('html', '<div class="steps">'
           '<div><span>1</span><h3>Put heat in your standard spec</h3><p>Offer Classic, Select, Platinum and Eclipse in your frame colours, on every quote.</p></div>'
           '<div><span>2</span><h3>Pre-wire every bay</h3><p>Run power through the post and beam to each heater position when the pergola goes up.</p></div>'
           '<div><span>3</span><h3>Join the roof and the heat</h3><p>Add Affinity to the control package: one app for louvres, lights and warmth.</p></div></div>'),
  ('photo', 'w-kion-sui-madrid-spain-tungsten-electric-5', 380, 'Tungsten under an opening roof.'))



after5 = pg('before', 'Extend The Moment', 'Before 5 PM. After 5 PM.',
  ('html', '<div class="ba"><figure><div class="bai">' + img('w-240619-yorba-linda-ca-dc-64', 'The pergola by day') + '<span class="bal">Before 5 pm</span></div><figcaption>Shade, a kitchen and the pool.</figcaption></figure>'
           '<figure><div class="bai">' + img('rv-pg-yorba-linda-after-5pm', 'The same pergola after sunset, heaters on') + '<span class="bal dk">After 5 pm</span></div><figcaption>The same pergola, still in use: heat on the beam, a blanket on the sofa.</figcaption></figure></div>'),
  ('p', 'After 5 pm: an illustration made from the daytime photograph of this Bromic installation.'))


# The portfolio by application leads (owner, 9 Dec 2026: "the entire portfolio as the first page with application").
APPS = [
    ('w-connecticut-privateresidence-tungstenelectri-3', 'Covered Patio', 'Tungsten Select'),
    ('w-240619-yorba-linda-ca-dc-64', 'Pergola', 'Tungsten Select · single post'),
    ('w-dsc05737-courtney-saib', 'Pitched Porch', 'Tungsten + pitched adaptor'),
    ('w-platinumelectricflushmountedw-lowclearancere', 'Flush Ceiling', 'Platinum or Tungsten, recessed'),
    ('l-010-071', 'Design-Led Room', 'Platinum Electric'),
    ('l-013-102', 'Over The Table', 'Eclipse pendant'),
    ('l-005-022', 'By The Water', 'Tungsten Coastal · Platinum Marine'),
    ('l-018-151', 'Lawn And Pool', 'Eclipse Freestanding · Tungsten Gas tower'),
    ('w-tungsten-gas-500-fiddler-sydney-2-1', 'Restaurant And Bar', 'Tungsten Gas · Platinum Gas'),
]
glance = pg('glance', 'The Portfolio', 'Every Outdoor Room, One Family',
  ('html', '<div class="gl">' + ''.join(f'<figure><div class="gli">{img(i, t)}</div><figcaption><b>{t}</b><span>{h}</span></figcaption></figure>' for i, t, h in APPS) + '</div>'),
  ('p', 'Every mounted heater is quoted with its control: Affinity On/Off or Dimmer for Tungsten and Platinum, the Affinity Eclipse controller for Eclipse, and the Bromic Smart-Heat app. App features need compatible Affinity controls, sold separately.'))

# The four-season page carries the after-5 pm picture (owner, 9 Dec 2026); the before/after page is gone.
_ex = find('The Pergola Is Now The Outdoor Room')
four = dict(_ex, h2='Make Every Pergola A Four-Season Room', blocks=[b for b in _ex['blocks'] if b[0] != 'photo'] + [
  ('photo', 'rv-pg-yorba-linda-after-5pm', 230, 'After 5 pm: the same pergola, heaters on. An illustration made from the daytime photograph of this Bromic installation.', '50% 60%')])

brand = dict(ren('Every Fuel, Every Setting, Every Mount', 'One Brand For The Whole Backyard'), kicker='The Range')
brand = dict(brand, blocks=[(b[0], b[1].replace('(page 18)', '(see Plan The Power Once)')) if b[0] == 'p' else b for b in brand['blocks']])

# One market page: homes first, then a couple of US commercial figures (owner, 9 Dec 2026: about 80% of the market is residential).
_g['S']('nra26', 'National Restaurant Association, State of the Restaurant Industry 2026 (report as published by WTOP, Feb 2026). wtop.com/wp-content/uploads/2026/02/SOI-2026-Report-Watermarked.pdf')
_S1, _S2 = _g['S1'], _g['S2']
_tb = next(x for x in _S2 if x[0] == '81%')
market = pg('trends', 'The Market', 'Homeowners Are Building Roofs, Then Wiring Them',
  ('stats', _S1[:4]),
  ('h4', 'Hospitality, too'),
  ('stats', [_tb, ('85%', f'Full-service restaurant operators in the U.S. who say building their on-premises business is more important in 2026 [{_g["c"]("nra26")}].', 'National Restaurant Association, State of the Restaurant Industry 2026')]),
  ('photo', 'w-strx-230222-bromic-dc-1', 190, 'Tungsten Electric on a louvered pergola.', '50% 40%'))

world = pg('case', 'Pergola Stories · Around The World', 'From Madrid To Brisbane',
  ('html', '<div class="cs4">' +
   cs('w-kion-sui-madrid-spain-tungsten-electric-5', 'Kion & Sui, Madrid', 'Spain · Restaurant', 'Tungsten Electric along the beams of an opening louvered roof turns the terrace into the restaurant\'s best room, in every season.') +
   cs('v-predator-ridge-range-1', 'Predator Ridge, Vernon', 'Canada · Golf resort', 'A retractable-roof pergola over the patio and fourteen Bromic 6000 W electric heaters turned it into a three-season dining room.') +
   cs('w-calilehero-2', 'The Calile Hotel, Brisbane', 'Australia · Hotel', 'A Platinum Electric heater in each of seven poolside cabanas, controlled by guests from inside.') +
   cs('v-skyview-livonia-1', 'Private home, Livonia', 'United States · Residence', 'Bromic heaters built into a StruXure louvered roof, with solar screens, for a room used all year.') + '</div>'),
  ('p', 'Photos of third-party projects: permission to publish to be confirmed.'))

# v6 (owner, 9 Dec 2026): portfolio first, the four-season page with the after-5 pm picture, one brand pulled up, one market page
# with US commercial figures, Selling Heat at the end; Classic vs Select, the before/after page, Lighter On The Beam, Nothing On Show
# and Where The Heat Lands cut, and two story pages joined: 34 pages to 27.
PAGES = [cover, glance, hook, four, brand, market,
  ren("Built In On The World's Leading Pergolas", 'Built In. Talked About.'),
  research(),
  hero2,
  find('Built For Salt Air'),
  find('One App For Every Heater'), find('Zones, Smart Home And What To Quote'),
  colour(),
  ren('Where Bromic Fits On Every Structure', 'Every Structure, Warmed'),
  ren('How Tungsten And Platinum Mount To Any Beam', 'Any Beam, One Plate'),
  find('Where You Can Recess On A Pergola'), find('Recessed On Real Projects'),
  case1, world,
  dict(find('Built For The Pergola. Ahead Where It Counts.'), blocks=find('Built For The Pergola. Ahead Where It Counts.')['blocks'][:2]),
  place(),
  find('How Many Heaters'),
  ren('Circuits, Controls And Gas', 'Plan The Power Once'),
  close,
  script1, script2,
  P[-1]]


# ---------- v7 (owner, 10 Dec 2026): shorter, stories after the 23%, the market as icons, salt air side by side,
# smart home on the app page, competition beside Series II; 27 pages to 20; top lines rewritten.
hook = dict(hook, n='Only 23%', h2='Of Homeowners Plan Heat From Day One',
            line='The other 77% remember on the first cold night, once the frame is closed. Put heat on the first drawing, not the last invoice.')

glance = dict(glance, h2='Whatever The Roof, There Is A Bromic For It')

case1 = dict(case1, kicker='Pergola Stories · Irvine, California', h2='The Office Moved Outside')

stories = pg('case', 'Pergola Stories · Around The World', 'Six Pergolas. Six Longer Seasons.',
  ('html', '<div class="cs6">' +
   cs('w-kion-sui-madrid-spain-tungsten-electric-5', 'Kion & Sui, Madrid', 'Spain · Restaurant', 'Tungsten Electric along the beams of an opening louvered roof: the terrace is now the best room in the house.') +
   cs('v-predator-ridge-range-1', 'Predator Ridge, Vernon', 'Canada · Golf resort', 'A retractable-roof pergola and fourteen Bromic 6000 W electric heaters made the patio a three-season dining room.') +
   cs('w-calilehero-2', 'The Calile Hotel, Brisbane', 'Australia · Hotel', 'A Platinum Electric heater in each of seven poolside cabanas, run by guests from inside.') +
   cs('v-skyview-livonia-1', 'Private home, Livonia', 'United States · Residence', 'Bromic heaters built into a StruXure louvered roof, with solar screens, for a room used all year.') +
   cs('w-dsc01766-bearbeitet', 'Pool house, Bellheim', 'Germany · Residence', 'Eclipse on straight poles with the Eclipse Dimmer Controller, planned for a low ceiling.') +
   cs('v-turtle-bay-pub-1', 'Turtle Bay Pub, Lake Country', 'Canada · Pub', 'A louvred pergola with privacy screens and Bromic gas heaters added about 50 seats for three seasons.') + '</div>'),
  ('p', 'Photos of third-party projects: permission to publish to be confirmed.'))

# The market as six icons (owner: "make it visual / iconic").
_IC = {
 'arch': '<path d="M4 20V9l8-5 8 5v11"/><path d="M9 20v-6h6v6"/>',
 'shade': '<path d="M3 8h18"/><path d="M5 8v12M19 8v12"/><path d="M3 5h18"/><path d="M8 5v3M12 5v3M16 5v3"/>',
 'kitchen': '<rect x="4" y="10" width="16" height="10"/><path d="M4 14h16"/><path d="M3 6h18l-2 4H5z"/>',
 'money': '<path d="M12 3v18"/><path d="M17 7H9.5a3 3 0 0 0 0 6h5a3 3 0 0 1 0 6H6"/>',
 'table': '<circle cx="12" cy="9" r="5"/><path d="M12 14v6M8 20h8"/>',
 'flame': '<path d="M12 21c-4 0-6-3-6-6 0-4 4-6 4-10 3 2 6 5 6 9 1-1 2-2 2-4 1 2 0 11-6 11z"/>'}
def _icon(k): return f'<svg viewBox="0 0 24 24" width="38" height="38" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">{_IC[k]}</svg>'
MK = [('arch', '51%', 'Net share of US residential architects seeing rising demand for outdoor living rooms', 'AIA Home Design Trends, Q2 2026'),
      ('flame', '16%', 'Who now see rising demand for heated exterior space, up from 12% a year earlier', 'AIA Home Design Trends, Q2 2026'),
      ('kitchen', '74%', 'Outdoor kitchens that are fully or partly covered; 68% add power, plumbing or heat', 'Houzz Outdoor Trends Study, 2026'),
      ('money', '$977M', 'US outdoor living structures market, 2025', 'Global Market Insights, 2026'),
      ('table', '81%', 'US and Canadian full-service restaurants with patio or outdoor dining', 'TouchBistro and The Harris Poll, 2025'),
      ('shade', '49%', 'Of peak-season sales a patio can bring in, at most', 'TouchBistro and The Harris Poll, 2025')]
market = dict(type='raw', cls='mk', html=
  '<div class="mkbg">' + img('w-strx-230222-bromic-dc-1', 'Tungsten Electric on a louvered pergola') + '</div>'
  '<div class="mkt"><div class="kick">The Market</div><h2>Outdoor Rooms Are Booming. Heat Is Next.</h2></div>'
  '<div class="mkg">' + ''.join(f'<div class="mki"><div class="mic">{_icon(k)}</div><div class="mkn">{n if n != "49%" else "Up to 49%"}</div><p>{t}</p><small>{s}</small></div>' for k, n, t, s in MK) + '</div>')

brand = dict(brand, kicker='The Range', h2='Electric Or Gas. Above, Beside Or Built In.')
words = ren("Built In On The World's Leading Pergolas", 'The Pergola Makers Say It Best')
res = dict(research(), h2='What Buyers Ask Of Heat')
hero2 = dict(hero2, h2='Slimmer. Lighter. Made For The Pergola.')
_cp = find('Built For The Pergola. Ahead Where It Counts.')
comp = dict(_cp, kicker='Series II Against The Competition', h2='Side By Side, Series II Leads Where It Counts', blocks=_cp['blocks'][:2])

def _side(pf, name, photo, cap, pts):
    return (f'<div class="sxc"><div class="sxp">{img(pf, name)}</div><h3>{name}</h3><ul class="b">' + ''.join(f'<li>{x}</li>' for x in pts) +
            f'</ul><figure class="sxi">{img(photo, cap)}</figure><figcaption>{cap}</figcaption></div>')
salt = pg('issue', 'Life By The Water', 'Built For Salt Air, Twice Over',
  ('lede', 'Two heaters made for the sea and the pool, in 316 marine-grade stainless.'),
  ('html', '<div class="sx">' +
   _side('pf-tungsten-coastal', 'Tungsten Coastal', 'l-005-018', 'Tungsten Coastal in an oceanfront lounge.',
         ['<b>Two layers:</b> 316 stainless under a high-temperature, corrosion-resistant coating', '<b>4 and 6 kW</b>, 208 and 240 V, black or white', '<b>Recess kit</b> in powder-coated 316 stainless, IPX5', 'For coastal homes and venues']) +
   _side('pf-platinum-electric', 'Platinum Electric Marine', 'w-bromic-platinum-electric-marine-patio-heater', 'Platinum Electric Marine at a harbourfront home.',
         ['<b>AISI 316</b> stainless steel', '<b>IPX5</b> (IP55 on 4500 W)', '<b>Lloyd\'s Register</b> listed, for yachts as well as homes', '<b>Warranty</b> 5 years on land-based installs']) + '</div>'),
  ('box', 'Care by the coast', [('p', 'Stainless is not stain-free: wipe off salt spray, clean every two weeks by the sea, and have a qualified technician check it once a year.')]))

_a1 = find('One App For Every Heater')
_blk = [b for b in _a1['blocks'] if not (b[0] == 'p')]
_cols = next(b for b in _blk if b[0] == 'cols')
_blk[_blk.index(_cols)] = ('cols', [_cols[1][0], [
    ('box', 'Works with the home they already have', [('ul', [
       '**Amazon Alexa and Google Assistant:** voice control, no extra hub.',
       '**Control4, Crestron and Lutron:** where compatible; some need extra hardware.',
       '**Building management:** Ethernet or 0–10 V on the 5-channel controller.'])], True),
    ('p', 'App features need compatible Affinity Smart-Heat controls, sold separately.')]])
app = dict(_a1, kicker='Affinity Smart-Heat', h2='One App. Every Heater. Any Home System.', blocks=_blk)

colour_ = dict(colour(), h2='Black, White Or Graphite: Matched To The Frame')
count = dict(find('How Many Heaters'), h2='Count The Seats, Then The Heaters')
script1 = dict(script1, h2='Sell Heat On The First Visit')
script2 = dict(script2, h2='Every Objection, Answered')
back = dict(P[-1], kicker='Extend The Moment', h2='You Build The Roof. We Bring The Long Evenings.')

PAGES = [cover, glance, hook, case1, stories, market, brand, words, res,
         hero2, comp, salt, app, colour_,
         dict(ren('How Tungsten And Platinum Mount To Any Beam', 'Any Beam, One Plate'), blocks=ren('How Tungsten And Platinum Mount To Any Beam', 'Any Beam, One Plate')['blocks'] + [
           ('p', '**Recessing:** Tungsten Select and Coastal recess with the low-clearance (LC) kit; Platinum Electric recesses flush with its own kit, in a closed cavity of 7.5 in and 7.1 in. A Series II heater straight in an open-top beam, with no kit, is a possibility for 2 and 3 kW only, to confirm with Bromic against the pergola maker\'s limits; never for 4 and 6 kW.')]),
         place(), count, script1, script2, back]
