const sources = [
  ['Passenger waiting time', 'Where Is My Bus? Impact of mobile real-time information on the perceived and actual wait time of transit riders', 'Kari Edison Watkins, Brian Ferris, Alan Borning, G. Scott Rutherford and David Layton · 2011', 'Seattle researchers compared observed and perceived waits. Their distinction informs our choice to record both separately.', 'https://www.sciencedirect.com/science/article/pii/S0965856411001030'],
  ['University transport', 'Fare-Free Public Transit at Universities: An Evaluation', 'Jeffrey Brown, Daniel Baldwin Hess and Donald Shoup · 2003', 'An evaluation of UCLA’s transit programme illustrates how a university can measure student travel behaviour after a service change.', 'https://journals.sagepub.com/doi/10.1177/0739456X03255430'],
  ['Accessible infrastructure', 'Inclusive Mobility: A Guide to Best Practice on Access to Pedestrian and Transport Infrastructure', 'UK Department for Transport · December 2021', 'This design guide informs questions about the approach to a stop, waiting space and seating. Local implementation needs a separate site assessment.', 'https://www.gov.uk/government/publications/inclusive-mobility-making-transport-accessible-for-passengers-and-pedestrians'],
  ['GPS and transit data', 'GTFS Realtime: Vehicle Positions', 'GTFS contributors · maintained specification', 'Vehicle identifiers, timestamped positions and occupancy fields provide a model for a future authorised vehicle feed.', 'https://github.com/google/transit/blob/master/gtfs-realtime/spec/en/vehicle-positions.md']
];
const journey = [
  ['Leave the hostel', 'A student compares walking time with the minutes left before class.', 'Hopeful'],
  ['Reach the stop', 'A growing queue offers little clue about when the next shuttle will arrive.', 'Uncertain'],
  ['Wait for transport', 'Rain begins. Leaving the shelter to check the road risks losing a place in line.', 'Exposed'],
  ['See the shuttle', 'The vehicle comes into view. The student looks for the route and spare seats.', 'Relieved'],
  ['Try to board', 'A full doorway can mean waiting again. A clear boarding path matters as much as arrival time.', 'Apprehensive'],
  ['Reach the academic block', 'The final walk determines whether there is time to settle in before class.', 'Rushed']
];
const personas = [
  ['Rushing to class', 'Class starts in ten minutes.', 'Would walking get me there sooner?', 'Checks the road and the time repeatedly.', 'Anxious about missing the opening explanation.'],
  ['Daily commuter', 'Yesterday the same trip took less time.', 'How much extra time should I leave tomorrow?', 'Builds a buffer into the daily commute.', 'Frustrated when the buffer goes unused.'],
  ['Carrying materials', 'My model is difficult to hold in this queue.', 'Will there be room to board without damaging it?', 'Waits near the edge and watches for space.', 'Tired after standing with a heavy load.'],
  ['Using a mobility aid', 'Is the boarding area clear?', 'Can I reach the door before the shuttle leaves?', 'Checks the path, slope and available boarding space.', 'More confident when access information is specific.']
];
const solutions = [
  ['Real-time GPS tracking', 'Uncertain arrivals', 'Medium', 'Publish timestamped vehicle positions and ETA ranges from an authorised fleet feed.', 'Students can choose when to leave.', 'Signal gaps can make an old location look current.', 'Compare predicted and actual arrival times; count stale updates.'],
  ['Intelligent scheduling', 'Queues around class changes', 'High', 'Trial a shorter interval where repeated stop counts show sustained demand.', 'More riders may board the first vehicle.', 'Vehicles and drivers may already be committed elsewhere.', 'Compare waits at the pilot stop and at stops that share its vehicles.'],
  ['Smart shuttle stops', 'Missing route information', 'Medium', 'Pair a printed route map and stop ID with a QR link and an accessible arrival display.', 'Students can check the route at the stop, including without a phone.', 'Signs need maintenance when routes change.', 'Time how long first-time riders take to identify their route.'],
  ['Occupancy monitoring', 'Unexpectedly full vehicles', 'Medium', 'Pilot aggregate boarding counts and show broad capacity bands with timestamps.', 'Riders can anticipate the next boarding opportunity.', 'Missed counts accumulate over a journey.', 'Compare reported capacity bands with independent manual counts.'],
  ['Arrival notifications', 'Repeated checks at the stop', 'Medium', 'Offer opt-in alerts for a chosen stop with a configurable lead time.', 'Students may spend less time exposed to heat or rain.', 'Network delays and muted phones can make alerts late.', 'Measure the share of alerts delivered inside the rider’s chosen window.'],
  ['Improved waiting infrastructure', 'Exposure and inaccessible boarding', 'High', 'Walk the approach with riders using mobility aids; prioritise shade, seating and clear paths.', 'Waiting and boarding can become more comfortable.', 'Drainage, land and maintenance constrain placement.', 'Repeat the access audit and compare comfort ratings in similar weather.'],
  ['Demand prediction', 'Uneven demand across the day', 'High', 'Compare a weekday-by-hour baseline with a forecast using timetable and weather indicators.', 'Dispatchers can plan capacity before queues form.', 'Exams and special events can break past patterns.', 'Hold out entire weeks; compare forecast error against last-week demand.']
];
const outcomes = [
  ['30% lower', 'Mean wait', 'Compare stop-arrival-to-boarding minutes in matched time blocks.'],
  ['At least 85%', 'Satisfied riders', 'Count respondents rating the overall experience 4 or 5 out of 5. Divide by valid ratings.'],
  ['25% lower', 'Overcrowding rate', 'Compare the proportion of departures leaving waiting passengers behind because the vehicle is full.'],
  ['30% lower', 'Academic delay rate', 'Compare the share of surveyed trips with a self-reported shuttle-related late arrival.'],
  ['More predictable', 'Arrival estimates', 'Compare median absolute ETA error and the proportion of actual arrivals within the displayed window.']
];
const head = (label, title, intro) => '<header class="rs-heading"><span class="rs-kicker">'+label+'</span><h1 class="page-heading">'+title+'</h1><p>'+intro+'</p></header>';
const note = (title, text) => '<article class="rs-note"><h3>'+title+'</h3><p>'+text+'</p></article>';

const scenarios = [
  'Illustrative baseline · A student waits through an unknown gap, sees a crowded vehicle arrive, then has to decide whether to keep waiting with little information.',
  'Proposed future · A student checks an arrival window and occupancy estimate before leaving. A dispatcher adjusts service when queues persist. This scenario has not been field-tested.'
];
function personaText(persona) {
  return ['Says', 'Thinks', 'Does', 'Feels'].map((label,i) => '<div><dt>'+label+'</dt><dd>'+persona[i+1]+'</dd></div>').join('');
}

function renderResearch() {
  return head('Research overview', 'What makes a wait difficult?', 'Waiting for the Shuttle: Understanding and Improving Campus Mobility at Lovely Professional University') +
  '<div class="rs-lead"><div><h3>Two students can wait the same ten minutes.</h3><p>One knows a shuttle is around the corner. The other has a class about to start, no seat and no idea whether the next vehicle has room. A stopwatch captures only part of their experience.</p></div><div class="rs-aside"><strong>Research question</strong><p>How do waiting time, crowding and access to arrival information relate to satisfaction and academic punctuality?</p></div></div>' +
  '<div class="rs-grid">'+note('Measure the wait', 'Measure the mean, median and spread of actual waiting times. Locate recurring peaks by stop, time and weekday.')+note('Listen to riders', 'Ask about comfort, accessibility, weather, late arrivals and satisfaction. Record interest in live GPS and arrival alerts.')+note('Test an improvement', 'Use observed bottlenecks to select a pilot, then repeat baseline measurements at comparable stops and times.')+'</div>';
}

function renderMethodology() {
  return head('Study design', 'How the study would work', 'Proposed mixed-method study in Punjab, India. Recruitment, field observations and evaluation are pending.')+
  '<div class="rs-metrics"><div><b>100</b><span>Proposed student participants</span></div><div><b>7 days</b><span>Proposed observation window</span></div><div><b>3 methods</b><span>Surveys, interviews and observation</span></div></div>'+
  '<div class="rs-grid">'+note('Record each wait', 'Rotate observers across stops and peak and off-peak blocks. With consent, time arrival at the queue to boarding. Log missed boardings, weather and departures. Record riders who leave as incomplete waits.')+note('Ask and listen', 'Invite riders across different travel frequencies and access needs. Link wait and satisfaction using an anonymous trip code only with consent. Interview volunteers about the hardest decision on their journey.')+note('Analyse matched trips', 'Report distributions and denominators. Estimate Spearman’s rank correlation between paired wait and satisfaction scores, with uncertainty. Code interview themes and compare them with observed conditions.')+'</div>'+
  '<details class="rs-detail"><summary>Hypotheses and interpretation</summary><div><p><strong>H₀</strong> · Waiting time and satisfaction have zero rank correlation in the sampled trips.</p><p><strong>H₁</strong> · Longer waits are associated with lower satisfaction. Report the effect size and uncertainty alongside any significance test. Correlation alone cannot establish causation.</p></div></details>'+
  '<details class="rs-detail"><summary>Limits of the study</summary><div><p>Convenience sampling may miss students who already avoid shuttles. Recall affects reported delays. A single week may include atypical weather, exams or events. Riders who leave before boarding may have unusually long waits. This project has no official fleet records. Document exclusions and examine results by stop and time before generalising.</p></div></details>';
}

function renderExperience() {
  return head('Student experience', 'The journey of a waiting student', 'An illustrative journey from hostel to academic block. Explore the decisions that an arrival estimate alone cannot resolve.')+
    '<ol class="rs-journey">'+journey.map(([title, desc, feel],i)=>'<li><span class="rs-station">'+(i+1)+'</span><div><h3>'+title+'</h3><p>'+desc+'</p></div><small>'+feel+'</small></li>').join('')+'</ol>'+
    '<div class="rs-empathy"><div data-enhance hidden><label for="rs-persona">Explore an illustrative student persona</label><select id="rs-persona">'+personas.map(([name],i)=>'<option value="'+i+'">'+name+'</option>').join('')+'</select></div><p>Fictional perspectives for design exploration. All dialogue is illustrative.</p><dl data-empathy aria-live="polite" hidden></dl><div data-static>'+personas.map(persona=>'<details class="rs-detail"><summary>'+persona[0]+'</summary><dl>'+personaText(persona)+'</dl></details>').join('')+'</div></div>';
}

function renderSolutions() {
  return head('Proposed solutions', 'Designing a shorter, clearer wait', 'Each proposal pairs a rider problem with a field test. Open a proposal to see its trade-offs.')+
    solutions.map(([title,problem,complexity,how,benefit,limits,measure])=>'<details class="rs-detail"><summary><span>'+title+'</span><small>'+complexity+' complexity</small></summary><dl>'+[['Problem',problem],['Implementation',how],['Expected benefit',benefit],['Limitation',limits],['Evaluation',measure]].map(([a,b])=>'<div><dt>'+a+'</dt><dd>'+b+'</dd></div>').join('')+'</dl></details>').join('')+
    '<div class="rs-compare"><h3>One trip, two scenarios</h3><div data-enhance hidden role="group" aria-label="Compare journey scenarios"><button type="button" aria-pressed="true">Before</button><button type="button" aria-pressed="false">Proposed future</button></div><p data-scenario aria-live="polite" hidden></p><div data-static>'+scenarios.map(scenario=>'<p>'+scenario+'</p>').join('')+'</div></div>'+
    '<h3 class="rs-subhead">Targets for a future pilot</h3><p>These are evaluation targets. Collect a baseline, repeat the same protocol after the pilot and report both sample sizes. Percentage reductions are relative to baseline.</p><dl class="rs-targets">'+outcomes.map(([value,name,measure])=>'<div><dt><b>'+value+'</b> '+name+'</dt><dd>'+measure+'</dd></div>').join('')+'</dl>';
}

function renderAbout() {
  return head('About the project', 'ShuttleSync research notes', 'An independent student research and technology demonstration focused on campus shuttle waiting at Lovely Professional University. The route geography and fleet are illustrative.')+
  '<h3 class="rs-subhead" id="references">Research references</h3><p>These sources inform the study design. All findings cited here concern the settings their authors studied.</p><div class="rs-sources">'+sources.map(([subject,title,by,why,url])=>'<article><span>'+subject+'</span><h4><a href="'+url+'">'+title+' ↗</a></h4><small>'+by+'</small><p>'+why+'</p></article>').join('')+'</div>'+
  '<div id="privacy" class="rs-privacy"><h3>Privacy notice</h3><p>The demonstration survey stores answers locally in the browser on this device. Anyone with access to the same browser profile may see them. You can remove your submission in the survey. Avoid names, contact details and identifying details in free text. The analytics dashboard uses a separate synthetic dataset.</p></div>';
}

const editorialPages = new Map([
  ['research', renderResearch], ['methodology', renderMethodology], ['experience', renderExperience],
  ['solutions', renderSolutions], ['about', renderAbout]
]);
export function renderEditorial(id) {
  return editorialPages.get(id)?.() ?? '';
}
function enhanceExperience(root) {
  const select = root.querySelector('select');
  const empathy = root.querySelector('[data-empathy]');
  const updatePersona = () => { empathy.innerHTML = personaText(personas[Number(select.value)]); };
  select.addEventListener('change', updatePersona);
  updatePersona();
  empathy.hidden = false;
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => entry.target.classList.toggle('rs-inview',entry.isIntersecting)), {threshold: 0.7});
    root.querySelectorAll('.rs-journey li').forEach(li => observer.observe(li));
  }
}
function enhanceSolutions(root) {
  const buttons = [...root.querySelectorAll('.rs-compare button')];
  const result = root.querySelector('[data-scenario]');
  const show = index => {
    buttons.forEach((button,i) => button.setAttribute('aria-pressed', String(i===index)));
    result.textContent = scenarios[index];
  };
  buttons.forEach((button,i) => button.addEventListener('click', () => show(i)));
  show(0);
  result.hidden = false;
}
export function initResearch(id = document.body.dataset.page) {
  const render = editorialPages.get(id);
  const root = document.getElementById(id);
  if (!root || !render || root.dataset.enhanced) return;
  root.classList.add('rs-section');
  if (!root.querySelector('.rs-heading')) root.innerHTML = render();
  if (id === 'experience') enhanceExperience(root);
  if (id === 'solutions') enhanceSolutions(root);
  root.querySelectorAll('[data-enhance]').forEach(el => { el.hidden = false; });
  root.querySelectorAll('[data-static]').forEach(el => { el.hidden = true; });
  root.dataset.enhanced = 'true';
}
