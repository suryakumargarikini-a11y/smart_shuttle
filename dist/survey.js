const KEY = 'shuttlesync.local-survey.v1';
const frequency = ['Never', 'Rarely', 'Sometimes', 'Often', 'Always'];
const agreement = ['Yes', 'No', 'Unsure'];
const steps = [
  ['Travel habits', [
    ['usage', 'How frequently do you use campus shuttles?', ['Daily', 'Several days a week', 'Once a week', 'Less than weekly', 'Never']],
    ['wait', 'How long do you usually wait?', ['Under 5 minutes', '5–9 minutes', '10–19 minutes', '20–29 minutes', '30 minutes or more', 'No experience yet']],
    ['service', 'How satisfied are you with shuttle frequency?', ['Very dissatisfied', 'Dissatisfied', 'Neutral', 'Satisfied', 'Very satisfied', 'No experience yet']]
  ]],
  ['At the stop', [
    ['late', 'Have shuttle delays caused you to arrive late to class?', ['Yes', 'No', 'No experience yet']],
    ['crowding', 'How frequently do you experience overcrowding?', [...frequency, 'No experience yet']],
    ['seats', 'Is sufficient seating available at your usual stop?', [...agreement, 'No experience yet']]
  ]],
  ['Travel conditions', [
    ['weather', 'Do weather conditions affect your waiting experience?', [...agreement, 'No experience yet']],
    ['gps', 'Would real-time GPS tracking be useful to you?', agreement],
    ['notifications', 'Would an alert as your shuttle approaches help you?', agreement]
  ]],
  ['Your priorities', [
    ['rating', 'How would you rate your overall shuttle experience?', ['1 · Very poor', '2 · Poor', '3 · Average', '4 · Good', '5 · Excellent', 'No experience yet']],
    ['period', 'During which period do you experience the longest wait?', ['Before 9 am', '9 am–noon', 'Noon–3 pm', '3–6 pm', 'After 6 pm', 'No experience yet']],
    ['ideas', 'What improvements would you recommend?', null]
  ]]
];

function element(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}
function button(label, action, primary = false) {
  const el = element('button', primary ? 'ss-action ss-primary' : 'ss-action', label);
  el.type = 'button';
  el.addEventListener('click', action);
  return el;
}

function readResponse() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY));
    return v?.schema === 1 && typeof v.answers === 'object' && v.answers !== null ? v : null;
  } catch { return null; }
}

function download(record) {
  const cell = value => {
    const raw = String(value ?? '');
    const safe = /^[\s]*[=+@-]/.test(raw) ? "'" + raw : raw;
    return '"' + safe.replaceAll('"', '""') + '"';
  };
  const rows = [['question', 'answer'], ['storage', 'Local demonstration'], ...steps.flatMap(([, qs]) => qs.map(([id, q]) => [q, record.answers[id]]))];
  const url = URL.createObjectURL(new Blob(['\uFEFF', rows.map(row => row.map(cell).join(',')).join('\r\n')], {type: 'text/csv;charset=utf-8'}));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'shuttlesync-my-response.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function initSurvey(root) {
  if (!root || root.dataset.surveyReady) return;
  root.dataset.surveyReady = 'true';
  const shell = element('div', 'ss-survey');
  const intro = element('aside', 'ss-intro');
  intro.append(element('small', 'ss-label', 'FIELD SURVEY'), element('h3', '', 'Your journey, in focus.'), element('p', '', 'Twelve questions about the time you spend waiting, the conditions at your stop and the changes you would find most useful.'));
  const privacy = element('div', 'ss-privacy');
  privacy.append(element('strong', '', 'Local survey demonstration'), element('p', '', 'This anonymous form saves one response in this browser. Anyone using this browser profile can view, export or delete it. No responses are sent to researchers. Please leave out names, IDs and contact details.'));
  intro.append(privacy);
  const panel = element('div', 'ss-panel');
  shell.append(intro, panel);
  root.append(shell);
  let step = 0, saved = readResponse(), consent = false;
  const answers = {};
  function draw(moveFocus = false) {
    panel.replaceChildren();
    if (saved) {
      const heading = element('h3', '', 'Your response is saved on this device.');
      heading.tabIndex = -1;
      const status = element('p', 'ss-message');
      status.setAttribute('role', 'status');
      const actions = element('div', 'ss-actions');
      const ask = button('Delete my response', () => {
        actions.replaceChildren(element('p', '', 'Permanently delete this saved response from this browser?'), button('Keep response', () => draw(true)), button('Confirm deletion', () => {
          try { localStorage.removeItem(KEY); }
          catch { status.textContent = 'This browser could not delete the response. Try clearing site data in your browser settings.'; return; }
          saved = null; step = 0; consent = false;
          for (const key of Object.keys(answers)) delete answers[key];
          draw(true);
        }));
        actions.querySelector('button').focus();
      });
      actions.append(button('Download my CSV', () => download(saved), true), ask);
      panel.append(element('small', 'ss-label', 'RESPONSE RECEIPT'), heading, element('p', '', 'Your answers will stay separate from the synthetic analytics. You can take a copy or remove them below.'), actions, status);
      if (moveFocus) heading.focus();
      return;
    }
    const [title, qs] = steps[step];
    const meter = element('progress', 'ss-progress');
    meter.max = steps.length; meter.value = step + 1;
    meter.setAttribute('aria-label', 'Survey step');
    const head = element('h3', '', title);
    head.tabIndex = -1;
    const form = element('form', 'ss-form');
    form.noValidate = true;
    const error = element('div', 'ss-error');
    error.setAttribute('role', 'alert');
    const controls = [];
    qs.forEach(([id, question, options], index) => {
      const label = element('label', 'ss-field');
      label.append(element('span', '', question + (options ? '' : ' (optional)')));
      let input;
      if (options) {
        input = element('select');
        const placeholder = new Option('Choose an answer', '');
        placeholder.disabled = true; input.append(placeholder);
        options.forEach(opt => input.append(new Option(opt, opt)));
        input.required = true;
      } else {
        input = element('textarea'); input.rows = 3; input.maxLength = 500; input.placeholder = 'Share one change you would make (up to 500 characters).';
      }
      input.name = id; input.value = answers[id] || '';
      input.addEventListener('input', () => { answers[id] = input.value; input.removeAttribute('aria-invalid'); error.textContent = ''; });
      controls.push([input, question]); label.append(input); form.append(label);
    });
    if (step === steps.length - 1) {
      const label = element('label', 'ss-consent');
      const check = element('input');
      check.type = 'checkbox'; check.required = true; check.checked = consent;
      check.addEventListener('change', () => { consent = check.checked; check.removeAttribute('aria-invalid'); error.textContent = ''; });
      controls.push([check, 'Please agree to local storage before saving.']);
      label.append(check, element('span', '', 'I agree to store this anonymous response on this device.')); form.append(label);
    }
    const actions = element('div', 'ss-actions');
    if (step) actions.append(button('Back', () => { step--; draw(true); }));
    const submit = element('button', 'ss-action ss-primary', step === steps.length - 1 ? 'Save my response' : 'Continue →');
    submit.type = 'submit';
    actions.append(submit);
    form.append(error, actions);
    form.addEventListener('submit', event => {
      event.preventDefault();
      for (const [field, q] of controls) if (!field.validity.valid) {
        field.setAttribute('aria-invalid', 'true');
        error.textContent = field.type === 'checkbox' ? q : 'Choose an answer for “' + q + '”';
        field.focus(); return;
      }
      if (step < steps.length - 1) { step++; draw(true); return; }
      const record = {schema: 1, answers: {...answers}};
      try {
        saved = readResponse();
        if (!saved) { localStorage.setItem(KEY, JSON.stringify(record)); saved = record; }
      } catch {
        error.textContent = 'This browser could not save your response. Enable site storage and try again, or download your answers.';
        if (!actions.querySelector('[data-export]')) {
          const fallback = button('Download my answers', () => download(record)); fallback.dataset.export = 'true'; actions.append(fallback);
        }
        return;
      }
      draw(true);
    });
    panel.append(element('small', 'ss-label', 'STEP ' + (step + 1) + ' OF ' + steps.length), meter, head, form);
    if (moveFocus) head.focus();
  }
  draw();
  window.addEventListener('storage', e => { if (e.key === KEY || e.key === null) { saved = readResponse(); draw(); } });
}

const topics = [
  {q:'How do I read the analytics?', words:['chart','analytics','synthetic','histogram','scatter','dashboard','median','average','data','filter'], a:'The dashboard uses synthetic records. The histogram groups waits into time ranges, while the scatter plot pairs each wait with a satisfaction score. Filter by stop or period to inspect a smaller group. These charts describe the demonstration records and cannot establish campus conditions.'},
  {q:'How does the shuttle tracker work?', words:['tracker','gps','map','eta','tracking','simulation','location','live','shuttle now'], a:'The map advances simulated vehicles along a campus-inspired route. Select a shuttle and stop to inspect the countdown and occupancy. The positions and arrival predictions come from the simulation. Official LPU GPS is not connected.'},
  {q:'Where are survey answers saved?', words:['survey','privacy','response','store','saved','anonymous','consent','delete','export'], a:'The survey asks about waiting, crowding, punctuality and possible improvements. Your anonymous response stays in this browser profile. After saving it, use Download my CSV or Delete my response on the receipt. Researchers do not receive your answers.'},
  {q:'What is the research method?', words:['method','research','study','hypothesis','sample','student','interview','observation','satisfaction'], a:'The proposed study combines a 100-student survey, interviews and seven days of timed stop observations. It asks whether longer waits are associated with lower satisfaction. The sample and observation period are planning assumptions. A relationship would need to be tested using actual observations.'},
  {q:'What could improve waiting?', words:['solution','recommend','improve','shelter','accessible','accessibility','seating','weather','notification','schedule'], a:'Covered stops and accessible seating could improve the waiting experience. Arrival displays and alerts could reduce uncertainty. Counts of waiting passengers could guide more frequent service during busy periods. Each proposal needs a baseline and a follow-up measurement.'},
  {q:'What targets are proposed?', words:['target','outcome','goal','reduction','percent','success'], a:'The proposed targets are a 30% reduction in mean waiting time, at least 85% satisfaction, a 25% reduction in overcrowding and a 30% reduction in shuttle-related academic delays. Compare matched stops and time periods before and after a pilot. These targets have not been achieved or verified.'},
  {q:'Which problems are being studied?', words:['problem','pain','crowding','overcrowd','delay','late','punctual','frustration','wait'], a:'The study investigates unpredictable arrivals, exposure to weather, crowded boarding conditions and possible academic delays. Timed observations can measure actual waits, while surveys and interviews can capture how those waits feel.'}
];
export function initAssistant(root) {
  if (!root || root.dataset.assistantReady) return;
  root.dataset.assistantReady = 'true';
  const box = element('section', 'ss-assistant');
  box.setAttribute('aria-label', 'Shuttle AI research assistant');
  const feed = element('div', 'ss-feed');
  feed.setAttribute('role','log'); feed.setAttribute('aria-label','Conversation'); feed.setAttribute('aria-live','polite');
  const suggestions = element('div', 'ss-suggestions');
  const label = element('label', 'ss-field');
  const input = element('input');
  input.type = 'text'; input.maxLength = 220; input.required = true; input.placeholder = 'Ask about waiting times, the tracker or the survey…';
  label.append(element('span', '', 'Your question'), input);
  const form = element('form', 'ss-ask');
  const submit = element('button', 'ss-action ss-primary', 'Ask'); submit.type = 'submit';
  form.append(label, submit);
  function say(question) {
    const query = question.trim().toLowerCase();
    if (!query) return;
    const ranks = topics.map(topic => [topic.words.reduce((n, word) => n + (query.includes(word) ? word.length : 0), 0), topic]).sort((a,b) => b[0] - a[0]);
    const response = ranks[0][0] ? ranks[0][1].a : 'I can explain the study, synthetic charts, survey privacy, simulated tracking and proposed improvements. Try asking “What targets are proposed?”';
    const turn = element('div','ss-turn');
    turn.append(element('strong','',question), element('p','',response)); feed.append(turn);
    feed.scrollTop = feed.scrollHeight; input.value = '';
  }
  topics.slice(0, 4).forEach(t => suggestions.append(button(t.q, () => say(t.q))));
  form.addEventListener('submit', e => { e.preventDefault(); say(input.value); });
  box.append(element('small', 'ss-label', 'LOCAL KNOWLEDGE ASSISTANT'), element('h3', '', 'Shuttle AI'), element('p','', 'Explore the study using preset, topic-matched answers. Questions stay in this session.'), suggestions, feed, form);
  root.append(box);
}
