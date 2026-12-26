import bank from './bank.html?raw';
import language from './language.html?raw';
import automaton from './automaton.html?raw';
import conversion from './conversion.html?raw';
import css from './studio.css?inline';
import { currentLesson, lessonUrl, banks as bankNames } from '../data/topics';
import { paperUrl } from '../data/papers';
import { languageQuestions } from '../data/languageQuestions';
import { questions, alphabet, stories, branches, rules, formulas, inspectWord, reading, refs, citations, sourcesFor, partsFor } from '../engine/languages';
import { labs, fmt, names, machine, teachRun, witnessFrames, guidedIndex, firstRE, guidedRE } from '../engine/automata';
import { conversionProblems, buildAutomaton, eliminateStates, kleeneTables, verifyEquivalence, traceConversion, emptySet, epsilon, groupExpression } from '../engine/conversions';
import { witnessArguments, symbolCount, pumpingTheorem, kleeneTheorems, pumpingProblems, pumpWord, nextPrime, proofFrames } from '../engine/pumping';
import { runBounded } from '../engine/limits';
import { escapeHtml } from './diagram';

// React owns the application shell and timeline. The drawing surface owns only
// its SVG elements, transient file references and per-question interactions.
/** @param {HTMLElement} host @param {number} initialTopic @param {(timeline: import("./workspace").Timeline) => void} publish */

export function mountStudio(host, initialTopic, publish) {
  const shadow = host.shadowRoot || host.attachShadow({
    mode: 'open'
  });
  const root = document.createElement('div');
  root.className = 'studio';
  const style = document.createElement('style');
  style.textContent = css;
  root.innerHTML = bank + language + automaton + conversion;
  shadow.replaceChildren(style, root);
  const events = new AbortController();
  const {
    signal
  } = events;
  let active = true;
  const $ = id => shadow.getElementById(id);
  const count = (word, c) => word.split(c).length - 1;
  const go = key => {
    if (!signal.aborted) window.location.hash = lessonUrl(key);
  };
  const scrollTop = () => host.scrollIntoView({
    block: 'start',
    behavior: 'instant'
  });
  let playing = false,
    task = 0;
  function update() {
    if (signal.aborted) return;
    const [index, total] = topic === 0 ? [position, word.length + 1] : topic === 1 ? [idx, machineFrames.length] : [conversionIndex, conversionSteps.length];
    const active = $('home').hidden && total > 0;
    if (!active || index >= total - 1) playing = false;
    publish({
      index,
      total: active ? total : 0,
      playing
    });
  }
  function pause() {
    playing = false;
  }
  function clearTimeline() {
    pause();
    if (topic === 0) {
      word = '';
      position = 0;
    } else if (topic === 1) {
      machineFrames = [];
      idx = 0;
    } else {
      conversionSteps = [];
      conversionIndex = 0;
    }
    if (!signal.aborted) publish({ index: 0, total: 0, playing: false });
  }
  function seek(target, keepPlaying = false) {
    if (signal.aborted || !$('home').hidden) return;
    const size = topic === 0 ? word.length + 1 : topic === 1 ? machineFrames.length : conversionSteps.length;
    if (!size) return;
    const to = Math.min(Math.max(target, 0), size - 1);
    playing = keepPlaying && to < size - 1;
    if (topic === 0) {
      stopLesson();
      position = to;
      drawWord();
    } else if (topic === 1) {
      idx = to;
      drawMachine();
    } else {
      conversionIndex = to;
      drawConversion();
    }
  }
  function toggle() {
    if (playing) {
      pause();
      update();
      return;
    }
    const index = topic === 0 ? position : topic === 1 ? idx : conversionIndex;
    const size = topic === 0 ? word.length + 1 : topic === 1 ? machineFrames.length : conversionSteps.length;
    if (size > 1) seek(index >= size - 1 ? 0 : index, true);
  }
  function playConversion() {
    toggle();
  }
  function select(id, i) {
    [...$(id).children].forEach((b, k) => b.setAttribute('aria-pressed', i === k));
  }
  function bind(id, fn, first) {
    const btns = [...$(id).children];
    btns.forEach((b, i) => b.onclick = () => {
      select(id, i);
      fn(i, b.textContent);
    });
    if (first !== undefined) btns[first].click();
  }
  let timer = null,
    filter = 0,
    selected = 0,
    returnY = 0,
    fileURL;
  const visible = (id, on) => $(id).hidden = !on;
  const text = (id, v) => $(id).textContent = v;
  const wrapUps = [['Why the outer brackets matter', 'If the star covered just the last choice, two letters would be compulsory. Wrap the three choices so that ε also works.', '3|6|9', 'one group|two groups|three groups'], ['Test the boundary', 'In babb, the marked a has exactly two neighbours to its right. Drop the first b and it still works. Drop the last b and it fails.', 'b|a|bb', 'can erase|keep|exactly two'], ['Test both limits at once', 'Four a’s and three b’s sit on the boundary. Drop an a or add a b and the word fails.', 'aaaa|bbb', 'minimum|maximum'], ['Does 01 work?', 'It has both bits, but in reverse order. The middle 10 in the expression fixes the order.', '0|10|1', 'before|in order|after'], ['Check a word with no a', 'Skip all three tickets. The opening b* still produces bbbb.', 'bbbb|ε', 'initial b’s|skip tickets'], ['Spot the false shortcut', 'Using two free letters at each end would also accept abba. Its first pair is ab but its last pair is ba. The four cases prevent this.', 'ab|ba', 'first pair|wrong copy'], ['Can we begin and end with 1?', 'Use the optional 1 first, one 01 pair and no last 0. That gives 101.', '1|01|ε', 'start|one pair|skip'], ['Count again after inserting ones', '000 has three zeros. Inserting ones to make 10100 changes the length but keeps all three zeros.', '10|10|0', 'one zero|second|third'], ['Try every stopping point', 'A valid word can stop after 3, 5 or 7 bits. The prefix alone has length two and cannot be a solution.', '11|1|00', 'fixed|one free|one pair'], ['Keep the right vowels', 'In facetious, f, c, t and s fill gaps. The gap between i and o and the one between o and u are both empty.', 'fa|ceti|ous', 'first a|e then i|o then u'], ['What if a letter follows abb?', 'The word abba still contains abb. The final star permits the last a. For a word ending in abb, remove that star and its bracketed choice.', 'abb|a', 'found it|allowed tail'], ['Does 000 qualify?', 'Yes. The question says at least once. Pick the first 00 and let the final star take the last zero.', '00|0', 'required|extra'], ['Try moving the last bit', 'In 1011 the required 0 has exactly two bits after it. Append another 1 and the new third bit is 1.', '1|0|11', 'ignore|check|last two'], ['Can one block vanish?', 'Yes. Choose zero a pairs and two b pairs. This yields bbbb with both counts even.', 'ε|bb|bb', 'zero a pairs|first pair|second pair'], ['Compare a sum with a product', 'For abb the counts are 1 and 2. Their sum reaches 3, even though their product is only 2. This question uses the sum.', 'a|b|b', 'first|extra|last'], ['What does a star repeat here?', 'The star repeats a group containing exactly three a’s. An extra b can appear anywhere without changing the count.', 'ab|ab|a', 'first a|second a|third a'], ['Test the wrong end', 'abb starts with ab but ends in bb. Only the final pair counts.', 'a|bb', 'ignore|fails'], ['Find the shortest word', 'Choose zero a’s and zero c’s. Keep both required b’s and take zero extra b’s.', 'ε|bb|ε', 'no a’s|two b’s|no c’s']];
  wrapUps.forEach((step, k) => stories[k + 15][3] = step);
  function showSources(id, refsText) {
    const box = $(id);
    box.replaceChildren();
    const entries = refsText ? refsText.split(' ') : [];
    for (const ref of entries) {
      const key = ref.split(':')[0],
        b = document.createElement('button');
      b.textContent = citations(ref)[0];
      b.onclick = () => {
        halt();
        const src = paperUrl(key);
        text('sourceTitle', src ? b.textContent : 'Exam scan unavailable');
        if (src) {
          $('noteImage').src = src;
          $('noteImage').hidden = false;
        } else {
          $('noteImage').removeAttribute('src');
          $('noteImage').hidden = true;
        }
        $('sourceScan').showModal();
      };
      box.append(b);
    }
  }
  function subsetTable(m) {
    const d = m.dfa;
    const table = '<table><tr><th>Set</th><th>NFA states</th>' + d.alphabet.map(c => '<th>' + escapeHtml(c) + '</th>').join('') + '</tr>' + d.states.map((s, j) => '<tr><td>' + (s === d.start ? '→ ' : '') + (d.accept.includes(s) ? '★ ' : '') + escapeHtml(s) + '</td><td>' + escapeHtml(names(m.sets[j])) + '</td>' + d.alphabet.map(c => '<td>' + escapeHtml(d.delta[s][c]) + '</td>').join('') + '</tr>').join('') + '</table>';
    return '<h3>Equivalent DFA</h3><p>Each row collects all states that can be active together. Start with the ε moves from q0. For each letter, take every matching arrow and then all possible ε moves. A set with a final state gets a star.</p>' + table;
  }
  const puzzles = [['Where does the pattern break?', 'abba', 'Compare each letter with its neighbour.', w => [...w].map((c, j) => c === w[j - 1] ? j : -1)], ['Can everyone find a partner?', 'aba', 'Pair letters from the left. A lone last letter has no partner.'], ['Which letter is left over?', 'aba', 'Make pairs from the left. You want exactly one extra letter.'], ['How many seats are free?', 'aba', 'Only two places are available.'], ['How many windows show 00?', '000', 'Slide by one place at a time. The middle zero can be used twice.'], ['Find the first change', 'aab', 'As soon as the letter changes you have seen both letters.'], ['Can you cut this into b and ab pieces?', 'abb', 'Every a must borrow the b immediately after it.'], ['Count backwards', 'bab', 'Cover the last letter. Read the letter just before it.'], ['Can the middle disappear?', 'ab', 'Keep the ends and try different amounts of space between them.'], ['Can one letter do both jobs?', 'a', 'The first and last position can be the same here.'], ['Make two piles', 'aabb', 'Pair each letter with its own kind. Only the b pile should have one left.'], ['Can two odd blocks work?', 'abbb', 'Two leftover letters can form a pair across the boundary.'], ['Add or multiply?', 'abb', 'Use one row per a and one column per b. Count the cells.'], ['Why does a single a fail?', 'a', 'This time two distinct positions are required.'], ['Do the two a’s touch?', 'aba', 'An intervening b breaks the required pair.']];
  function predict(i) {
    const q = questions[i],
      box = $('predict'),
      p = puzzles[i] || ['Which word follows the rule?', q[5], rules[i][0]];
    box.innerHTML = '<div class="cap">Try before solving</div><h3>' + p[0] + '</h3><p>' + p[2] + '</p><div class="row" id="strip"></div><div class="row" id="optionsP"></div><div id="resultP" aria-live="polite"></div>';
    const samples = [...new Set([p[1], q[4], q[5], ...branches[i]])];
    function show(w) {
      const line = $('strip'),
        buttons = $('optionsP'),
        r = inspectWord(i, w);
      const n = w.length,
        a = count(w, 'a'),
        b = count(w, 'b'),
        left = w.indexOf('aa');
      line.replaceChildren();
      const highlight = j => i === 0 ? w[j] === w[j - 1] : i === 4 ? w.slice(j, j + 2) === '00' : i === 5 ? j > 0 && w[j] !== w[j - 1] : i === 7 ? j === n - 2 : [8, 9, 13].includes(i) ? j === 0 || j === n - 1 : i === 14 ? left >= 0 && [left, left + 1].includes(j) : i === 3 ? j < 2 : true;
      [...(w || 'ε')].forEach((c, j) => {
        const el = document.createElement('b');
        el.textContent = c;
        if ([1, 2, 11].includes(i) && j % 2 === 0 && j) el.style.marginLeft = '13px';
        if (i === 10 && j === a && a) el.style.marginLeft = '16px';
        el.className = r.bad.includes(j) ? 'nope' : highlight(j) ? 'yes' : '';
        line.append(el);
        motion(el, {
          opacity: 0,
          transform: 'translateY(-6px)'
        }, j * 90);
      });
      if (i === 12) {
        const grid = document.createElement('div');
        grid.style = 'display:grid;gap:3px;grid-template-columns:repeat(' + b + ',16px);margin-left:10px';
        for (let k = 0; k < a * b; k++) {
          const cell = document.createElement('span');
          cell.style = 'height:16px;background:var(--accent);border-radius:4px';
          grid.append(cell);
          motion(cell, {
            opacity: 0,
            transform: 'scale(.6)'
          }, 120 * k);
        }
        line.append(grid);
      }
      const result = $('resultP');
      result.replaceChildren();
      for (const value of [true, false]) {
        const btn = document.createElement('button');
        btn.textContent = value ? 'Accept' : 'Reject';
        btn.onclick = () => {
          result.textContent = (value === r.match ? 'Correct. ' : r.match ? 'This one passes. ' : 'This one fails. ') + r.why;
          motion(result, {
            opacity: 0,
            transform: 'translateY(6px)'
          });
        };
        result.append(btn);
      }
      select('optionsP', samples.indexOf(w));
    }
    for (const w of samples) {
      const btn = document.createElement('button');
      btn.textContent = w || 'ε';
      btn.onclick = () => show(w);
      $('optionsP').append(btn);
    }
    show(p[1]);
  }
  let topic = 0,
    li = 0,
    machineNow,
    machineMode = 'E',
    running = false,
    idx = 0,
    machineFrames = [],
    zoom = 1;
  function pauseMachine() {
    pause();
    update();
  }
  // The diagram is drawn once. Playback updates edges and states in place.
  function renderGraph() {
    const m = machineNow;
    const lines = m.edges.map(({
      from,
      to,
      c,
      bend
    }, i) => {
      const a = m.nodes[from],
        b = m.nodes[to],
        x = a.x,
        y = a.y,
        X = b.x,
        Y = b.y;
      let path,
        lx = (x + X) / 2,
        ly = (y + Y) / 2 - 9;
      if (from === to && (m.edges[i].lower || m.re === firstRE && c === 'b')) {
        path = 'M' + (x - 13) + ' ' + (y + 19) + ' c-50 78 76 78 26 0';
        ly = y + 101;
      } else if (m.edges[i].curve) {
        const k = m.edges[i].curve;
        path = 'M' + (x + 18) + ' ' + (y + k * 14) + ' Q' + lx + ' ' + (y + k * 74) + ' ' + (X - 18) + ' ' + (Y + k * 14);
        ly = y + (k < 0 ? -52 : 64);
      } else if (from === to) {
        path = 'M' + (x - 13) + ' ' + (y - 19) + ' c-50 -78 76 -78 26 0';
        ly = y - 85;
      } else if (bend) {
        const sign = Math.sign(bend),
          level = y + bend * 1.28;
        path = 'M' + x + ' ' + (y + sign * 23) + ' C' + x + ' ' + level + ' ' + X + ' ' + level + ' ' + X + ' ' + (Y + sign * 23);
        ly = y + sign * 6 + bend * .96 + (sign < 0 ? -5 : 15);
      } else if (m.mode === 'N' && to - from !== 1) {
        const delta = to - from,
          dir = delta > 0 ? 1 : -1,
          h = dir * (60 + Math.abs(delta) * 34);
        path = 'M' + x + ' ' + (y + dir * 23) + ' Q' + lx + ' ' + (y + h) + ' ' + X + ' ' + (Y + dir * 23);
        ly = y + (dir * 23 + h) / 2 + (dir > 0 ? 17 : -8);
      } else {
        const d = Math.hypot(X - x, Y - y),
          dx = 24 * (X - x) / d,
          dy = 24 * (Y - y) / d;
        path = 'M' + (x + dx) + ' ' + (y + dy) + ' L' + (X - dx) + ' ' + (Y - dy);
        if (Y !== y) {
          lx += Y > y ? -12 : 12;
          ly += 9;
        }
      }
      return '<g class="edge"><path d="' + path + '"/><text x="' + lx + '" y="' + ly + '">' + c + '</text></g>';
    }).join('');
    const states = m.nodes.map(({
      x,
      y
    }, j) => '<g class="state" transform="translate(' + x + ' ' + y + ')">' + (j === m.s ? '<path d="M-54 0H-25"/>' : '') + '<circle r="22"/>' + (m.final.includes(j) ? '<circle r="18"/>' : '') + '<text y="5">q' + j + '</text></g>').join('');
    $('plot').innerHTML = '<svg role="img" aria-label="Automaton with ' + m.nodes.length + ' states. See transition table below." viewBox="0 0 ' + m.width + ' ' + m.height + '"><defs>' + ['var(--sub)', 'var(--accent)', 'var(--yes)', 'var(--no)'].map((v, j) => '<marker id="tip' + j + '" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="' + v + '"/></marker>').join('') + '</defs>' + lines + states + '</svg>';
    const cols = [...m.alphabet, ...(machineMode === 'E' ? ['ε'] : [])];
    $('trans').innerHTML = '<p>Start → ' + escapeHtml(fmt(m.s)) + ' &nbsp; · &nbsp; Final ★ ' + escapeHtml(names(m.final)) + ' &nbsp; · &nbsp; ∅ means no move.</p><table><thead><tr><th>State</th>' + cols.map(c => '<th>' + escapeHtml(c) + '</th>').join('') + '</tr></thead><tbody>' + m.nodes.map((_, j) => '<tr><td>' + (j === m.s ? '→ ' : '') + (m.final.includes(j) ? '★ ' : '') + escapeHtml(fmt(j)) + '</td>' + cols.map(c => '<td>' + escapeHtml(names(m.edges.filter(e => e.from === j && e.c === c).map(e => e.to))) + '</td>').join('') + '</tr>').join('') + '</tbody></table>';
    if (machineMode === 'E' && m.dfa.alphabet.length) $('trans').insertAdjacentHTML('beforeend', subsetTable(m));
    zoom = Math.min(1.14, Math.max(m.re === firstRE || m.re === guidedRE ? .37 : .62, ($('viewport').clientWidth - 4) / m.width));
    resizeGraph();
  }
  function resizeGraph() {
    if (!machineNow) return;
    const m = machineNow;
    $('plot').classList.toggle('small6', zoom < .58);
    $('plot').style.width = Math.max(1, m.width * zoom) + 'px';
  }
  function wordLesson(w) {
    const yes = w.endsWith('abb');
    const prefix = w.slice(0, -3),
      tail = w.slice(-3);
    const line = $('word7');
    line.replaceChildren();
    for (const [part, cls] of [[prefix, 'pre'], [tail, yes ? 'end' : 'miss']]) {
      const span = document.createElement('span');
      span.className = cls;
      span.textContent = part || '–';
      line.append(span);
    }
    text('tell7', yes ? prefix ? 'Keep ' + prefix + ' at the front. The last three letters are abb.' : 'Nothing comes before abb. That is allowed.' : 'There is an a left after abb. The word ends in bba, so it fails.');
    text('verdict7', yes ? '✓ Yes' : '× No');
    $('verdict7').className = yes ? 'ok' : 'no';
    for (const b of $('words7').children) b.setAttribute('aria-pressed', b.dataset.w === w);
    $('nword').value = w;
    text('try7', 'Watch ' + w + ' →');
    motion(line, {
      opacity: .25,
      transform: 'translateX(-10px)'
    });
  }
  function showIntroduction(m) {
    const first = m.re === firstRE,
      free = m.mode === 'E';
    visible('basics7', first);
    visible('tools7', true);
    $('method').firstElementChild.textContent = 'With ε';
    $('method').lastElementChild.textContent = 'Without ε';
    text('method7', free ? 'ε means “move without reading”. The same letter is still waiting.' : 'Each arrow between circles reads one letter or number.');
    if (first) {
      text('method7', free ? 'With ε, an arrow marked ε lets us move to another circle without using a letter.' : 'Without ε, every move reads one letter. A loop reads a letter and takes us back to the same circle.');
      text('methodTip', free ? 'The two paths let us read a or b. The top shortcut skips them. The bottom arrow lets us do them again. Then read abb.' : 'Stay at q0 for any extra letters. On an a, we can also try moving right. If two b’s follow and the word ends, we win.');
    }
  }
  $('words7').onclick = e => {
    const w = e.target.dataset.w;
    if (!w) return;
    pauseMachine();
    wordLesson(w);
    if (running) resetMachine(true);
  };
  $('try7').onclick = () => {
    $('nword').value = $('words7').querySelector('[aria-pressed=true]').dataset.w;
    if (!machineNow || $('stage').hidden) return;
    resetMachine(true);
    $('stage').scrollIntoView();
    toggle();
  };
  $('abb7').onclick = () => {
    returnY = scrollY;
    go('machine-1');
  };
  function comparePaths(m, f) {
    const host = $('compare7');
    host.replaceChildren();
    host.hidden = true;
    if (!running || m.re !== firstRE || !f.done || !f.ok) return;
    const w = trialInput();
    const paths = ['N', 'E'].map(mode => [mode, witnessFrames(machine(firstRE, mode), w)]);
    host.hidden = false;
    const head = document.createElement('b');
    head.textContent = 'Same word, two ways';
    host.append(head);
    for (const [mode, path] of paths) {
      const row = document.createElement('div');
      row.className = 'compareRow';
      const b = document.createElement('button');
      b.textContent = (mode === 'N' ? 'Without ε' : 'With ε') + '  ▶';
      b.onclick = () => {
        $('method').children[mode === 'N' ? 1 : 0].click();
        $('stage').scrollIntoView();
        toggle();
      };
      row.append(b);
      const seq = document.createElement('div');
      const mach = machine(firstRE, mode);
      for (const frame of path) for (const k of frame.hot) {
        const c = mach.edges[k].c;
        const t = document.createElement('span');
        t.textContent = c;
        t.className = c === 'ε' ? 'free' : '';
        seq.append(t);
      }
      row.append(seq);
      host.append(row);
    }
    const foot = document.createElement('p');
    foot.textContent = 'Only the green letters count. Both ways read ' + w + '. The purple ε moves use no letters.';
    host.append(foot);
  }
  function highlightPiece(m, f) {
    const host = $('expr6');
    host.replaceChildren();
    const currentEdge = m.edges[f.hot[0]],
      mark = f.mark ?? currentEdge?.mark;
    for (const [i, c] of [...m.re].entries()) {
      const span = document.createElement('span');
      span.textContent = c;
      if (i === mark) span.className = 'now6';else if (!running && (f.complete || m.edges.slice(0, Math.max(0, f.last - 1)).some(e => e.mark === i))) span.className = 'done6';
      host.append(span);
    }
    const caption = !running && m.re === guidedRE && m.compact && m.mode === 'E' && idx > 0 && idx < 10 ? ['', '0 or 1', '0 or 1', 'Join the branches', 'Join the branches', '*  ·  zero copies', '*  ·  repeat', 'Required 1', '0 or 1', '0 or 1'][idx] : running ? f.hot.length ? currentEdge.c === 'ε' ? 'No input used' : f.partial ? 'Checking the same symbol' : 'Read ' + currentEdge.c : f.done ? 'End of run' : 'Start of run' : f.complete ? 'Finished diagram' : idx === 0 ? 'Initial state' : currentEdge.c === 'ε' ? 'ε means move for free' : f.piece || 'Read ' + currentEdge.c;
    text('part6', m.re === firstRE && !running ? idx === 0 ? 'Any start · must end in abb' : f.complete ? 'The whole word must be used' : mark < 6 ? 'Any number of a’s and b’s' : 'The last three letters' : caption);
  }
  function drawWalk(m, f) {
    const single = running && f.single;
    const route = $('route8'),
      tape = $('tape'),
      vp = $('viewport');
    route.hidden = !single;
    $('work6').classList.toggle('trace8', running);
    $('plot').classList.toggle('guided8', !!single);
    $('fix8').hidden = true;
    if (!running) return;
    const w = trialInput();
    const stop = f.done && !f.ok;
    [...tape.children].forEach((b, k) => {
      b.className = !w ? '' : k === f.read ? 'reading8' : k < f.pos ? 'used' : k === f.pos ? stop || f.blocked ? 'bad8' : 'cursor' : '';
    });
    if (!single) return;
    const current = f.live[0];
    const edges = $('plot').querySelectorAll('.edge'),
      nodes = $('plot').querySelectorAll('.state');
    const seen = new Set([m.s]);
    for (const k of f.trail) seen.add(m.edges[k].to);
    nodes.forEach((el, q) => {
      el.classList.toggle('seen8', seen.has(q));
      el.classList.toggle('stop8', stop && current === q);
      el.classList.toggle('won8', f.ok && current === q);
    });
    edges.forEach((el, k) => el.classList.toggle('need8', k === f.missing));
    if (f.missing !== undefined) {
      const edge = m.edges[f.missing];
      const mark = $('expr6').children[edge.mark];
      if (mark) mark.classList.add('missing8');
      const center = (m.nodes[current].x + m.nodes[edge.to].x) * $('plot').offsetWidth / (2 * m.width);
      if (vp.scrollWidth > vp.clientWidth) vp.scrollTo({
        left: center - vp.clientWidth / 2,
        behavior: 'instant'
      });
    }
    const arrow = m.edges[f.hot[0]];
    text('focusPiece', arrow ? fmt(arrow.from) + '  —' + arrow.c + '→  ' + fmt(arrow.to) : fmt(current));
    text('statesN', f.done ? f.ok ? 'All symbols read' : 'All paths checked. None accepted.' : f.pos + ' / ' + w.length + ' read' + (w[f.pos] ? ' · Next ' + w[f.pos] : ''));
    text('part6', f.done ? f.missing !== undefined ? 'Needed ' + m.edges[f.missing].c : 'End of run' : arrow?.c === 'ε' ? 'ε · no symbol used' : arrow ? 'Reading ' + arrow.c : 'Ready');
    if (stop && f.repair !== undefined && f.repair.length <= 24) {
      const b = $('fix8');
      b.hidden = false;
      b.textContent = 'Try ' + (f.repair || 'ε') + ' →';
      b.onclick = () => {
        $('nword').value = f.repair;
        resetMachine(true);
        $('stage').scrollIntoView();
        toggle();
      };
    }
    route.replaceChildren();
    function chip(q, j) {
      const b = document.createElement('button');
      b.textContent = fmt(q);
      b.setAttribute('aria-label', 'Go to step ' + (j + 1) + ', ' + fmt(q));
      if (j === f.trail.length) b.className = stop ? 'failed8' : f.ok ? 'passed8' : 'here8';
      b.onclick = () => {
        pauseMachine();
        idx = j;
        drawMachine();
      };
      route.append(b);
    }
    chip(m.s, 0);
    f.trail.forEach((k, i) => {
      const e = m.edges[k],
        span = document.createElement('span');
      span.textContent = e.c;
      span.className = e.c === 'ε' ? 'eps8' : '';
      route.append(span);
      chip(e.to, i + 1);
    });
    route.scrollLeft = route.scrollWidth;
  }
  $('nword').addEventListener('keydown', event => {
    if (event.key === 'Enter' && machineFrames.length && !playing) {
      event.preventDefault();
      toggle();
    }
  });
  function drawMachine() {
    const m = machineNow,
      f = machineFrames[idx];
    if (!m || !f) return;
    const {
        hot
      } = f,
      e = m.edges[hot[0]],
      last = idx === machineFrames.length - 1;
    const active = running ? f.live : f.focus;
    const visibleNodes = new Set([m.s, ...active]);
    const vp = $('viewport'),
      plot = $('plot');
    plot.querySelectorAll('.bead').forEach(dot => dot.remove());
    plot.querySelectorAll('.edge').forEach((el, j) => {
      const edge = m.edges[j],
        visible = running || j < f.last;
      if (visible) {
        visibleNodes.add(edge.from);
        visibleNodes.add(edge.to);
      }
      el.classList.toggle('dim', !visible);
      el.classList.toggle('trail', !!f.trail?.includes(j));
      el.classList.toggle('hot', hot.includes(j));
      const path = el.firstChild;
      path.getAnimations().forEach(a => a.cancel());
      if (!hot.includes(j) || reduced()) return;
      const len = path.getTotalLength(),
        duration = Math.min(850, 1200);
      path.animate([{
        strokeDasharray: len,
        strokeDashoffset: len
      }, {
        strokeDasharray: len,
        strokeDashoffset: 0
      }], {
        duration,
        easing: 'ease-in-out'
      });
      const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      dot.setAttribute('r', '6');
      dot.setAttribute('class', 'bead');
      plot.firstChild.append(dot);
      const keyframes = Array.from({
        length: 41
      }, (_, t) => {
        const point = path.getPointAtLength(t * len / 40);
        return {
          transform: 'translate(' + point.x + 'px,' + point.y + 'px)',
          opacity: t === 40 ? 0 : 1
        };
      });
      dot.animate(keyframes, {
        duration,
        easing: 'ease-in-out',
        fill: 'forwards'
      });
    });
    plot.querySelectorAll('.state').forEach((el, j) => {
      el.classList.toggle('live', active.includes(j));
      el.classList.toggle('depart', e?.from === j);
      el.classList.toggle('arrive', e?.to === j);
      el.classList.toggle('dim', !running && !visibleNodes.has(j) && !last);
      el.querySelectorAll('circle')[1]?.classList.toggle('dim', !running && !last);
      if (active.includes(j)) motion(el.querySelector('circle'), {
        opacity: .55,
        transform: 'scale(.75)'
      }, e ? 300 : 0);
    });
    const scale = plot.offsetWidth / m.width,
      targets = e ? [e.from, e.to] : active.length ? active : [m.s];
    const xs = targets.map(j => m.nodes[j].x * scale),
      ys = targets.map(j => m.nodes[j].y * scale);
    if (vp.scrollWidth > vp.clientWidth) vp.scrollTo({
      left: (Math.max(...xs) - Math.min(...xs) > vp.clientWidth - 48 ? xs.at(-1) : (Math.min(...xs) + Math.max(...xs)) / 2) - vp.clientWidth / 2,
      behavior: playing && !reduced() ? 'smooth' : 'instant'
    });
    if (vp.scrollHeight > vp.clientHeight) vp.scrollTop = (Math.min(...ys) + Math.max(...ys)) / 2 - vp.clientHeight / 2;
    highlightPiece(m, f);
    comparePaths(m, f);
    text('focusPiece', e ? fmt(e.from) + '  —' + e.c + '→  ' + fmt(e.to) : idx === 0 ? '→ q0' : active.length ? names(active) : '∅');
    text('countN', 'Frame ' + (idx + 1) + ' / ' + machineFrames.length);
    text('headingN', f.title);
    text('whyN', f.detail);
    text('statesN', running ? (f.partial ? 'Found so far ' : 'Active ') + names(f.live) + ' · ' + f.pos + ' / ' + trialInput().length + ' read' : last ? 'Start ' + fmt(m.s) + ' · Final ' + names(m.final) : e ? 'From ' + fmt(e.from) + ' to ' + fmt(e.to) + (e.c === 'ε' ? ' without reading a symbol.' : ' on ' + e.c + '.') : 'No input used.');
    $('explainN').className = f.done ? f.ok ? 'passN' : 'failN' : '';
    $('tape').replaceChildren();
    if (running) {
      for (const [k, c] of [...(trialInput() || 'ε')].entries()) {
        const b = document.createElement('b');
        b.textContent = c;
        b.className = k < f.pos ? 'used' : k === f.pos && !f.done ? 'cursor' : '';
        $('tape').append(b);
      }
    }
    drawWalk(m, f);
    update();
  }
  $('paths6').onchange = () => resetMachine(true);
  $('repeat6').onclick = () => {
    pauseMachine();
    drawMachine();
  };
  $('finish6').onclick = () => {
    pauseMachine();
    idx = machineFrames.length - 1;
    drawMachine();
  };
  $('guidedLaunch').onclick = () => {
    returnY = scrollY;
    go('machine-' + (guidedIndex + 1));
  };
  $('start6').onclick = () => {
    if (running || idx > 0 || playing) resetMachine(false);
    $('stage').scrollIntoView();
    if (!playing && machineNow && machineFrames.length && !$('stage').hidden) toggle();
  };
  function normalizeWord(s) {
    const v = s.trim();
    return /^(?:ε|eps(?:ilon)?)$/iu.test(v) ? '' : v;
  }
  function trialInput() {
    return normalizeWord($('nword').value);
  }
  function resetMachine(run, finish = false) {
    if (!machineNow || $('stage').hidden) return;
    pauseMachine();
    running = run;
    $('work6').classList.toggle('trace8', run);
    select('mode', +run);
    visible('testN', run);
    visible('tape', run);
    const invalid = run && [...trialInput()].some(c => !machineNow.alphabet.includes(c));
    for (const id of ['repeat6', 'finish6', 'playN', 'viewport', 'explainN', 'countN', 'historyN', 'switchN']) visible(id, !invalid);
    visible('start6', !invalid);
    text('errorRE', invalid ? 'Use only ' + machineNow.alphabet.join(', ') + ' or leave the string empty.' : '');
    if (invalid) {
      visible('route8', false);
      visible('compare7', false);
      machineFrames = [];
      text('tape', '');
      text('focusPiece', '');
      text('expr6', '');
      text('part6', '');
      update();
      return;
    }
    if (run) {
      const result = runBounded(() => teachRun(machineNow, trialInput(), $('paths6').value === 'all'), step => !!step.ok);
      machineFrames = result.steps;
      if (result.message) {
        text('errorRE', result.message);
        visible('playN', false);
        update();
        return;
      }
    } else machineFrames = machineNow.beats;
    idx = finish ? machineFrames.length - 1 : 0;
    text('switchN', run ? 'Draw again' : 'Try a word →');
    $('historyN').replaceChildren();
    machineFrames.forEach((f, j) => {
      const b = document.createElement('button');
      b.textContent = j + 1 + '. ' + f.title + ' · ' + (run ? names(f.live) + ' · ' : '') + f.detail;
      b.onclick = () => {
        pauseMachine();
        idx = j;
        drawMachine();
        $('stage').scrollIntoView();
      };
      $('historyN').append(b);
    });
    drawMachine();
  }
  function compileMachine(run = false) {
    pauseMachine();
    try {
      $('pattern').value = $('pattern').value.replace(/\b(?:epsilon|eps)\b/gi, 'ε');
      machineNow = machine($('pattern').value, machineMode);
    } catch (e) {
      text('errorRE', e.message);
      visible('basics7', false);
      visible('stage', false);
      visible('start6', false);
      shadow.querySelectorAll('#lab details:not(#edit6)').forEach(x => x.hidden = true);
      machineNow = null;
      clearTimeline();
      return;
    }
    visible('stage', true);
    visible('start6', true);
    shadow.querySelectorAll('#lab details:not(#edit6)').forEach(x => x.hidden = false);
    const m = machineNow;
    visible('examplesN', $('pattern').value === labs[li][0]);
    if ($('pattern').value !== labs[li][0]) {
      text('labtitle', $('pattern').value);
      text('intuition', 'Your version of ' + labs[li][0] + '. Select Original to return to the source expression.');
    } else {
      text('labtitle', labs[li][0]);
      text('intuition', labs[li][5]);
    }
    text('methodTip', m.easy && m.mode === 'N' ? 'Each arrow reads one symbol. A loop brings us back to the same circle. A double circle shows where we may stop.' : m.compact ? 'Start at q0. A letter on an arrow reads one symbol. An ε arrow reads nothing. The star gives us a shortcut to skip and a return arrow to repeat. Double circles mark valid endings.' : machineMode === 'E' ? 'Thompson construction. A letter uses one input symbol. An ε arrow is free. A double circle is a finish.' : 'Number the letters from left to right. q0 means nothing read. Each arrow goes to the next possible letter. Double circles mark possible endings. ' + m.symbols.slice(1).map((c, j) => 'q' + (j + 1) + ' = ' + c).join('  ·  '));
    text('pin', $('pattern').value + (machineMode === 'E' ? '  ·  With ε' : '  ·  Without ε'));
    showIntroduction(m);
    renderGraph();
    resetMachine(run);
  }
  function lab(i) {
    halt();
    li = i;
    topic = 1;
    const [re, ref, method, sample, other, detail] = labs[i];
    for (const id of ['home', 'learn']) visible(id, false);
    visible('lab', true);
    visible('lessonHead', true);
    if (i === 0) wordLesson('abb');
    text('labtitle', re);
    text('intuition', detail);
    showSources('labRefs', ref);
    $('paths6').value = 'one';
    shadow.querySelectorAll('#lab details').forEach(d => d.open = false);
    text('origin', 'Regular Expression to FA');
    machineMode = method;
    select('method', method === 'E' ? 0 : 1);
    $('pattern').value = re;
    $('nword').value = sample === 'ε' ? '' : sample;
    $('examplesN').replaceChildren();
    for (const w of new Set(i === 11 ? ['10', '100', '010'] : i === 0 ? ['abb', 'aabb', 'baabb', 'abba'] : i === guidedIndex ? ['11', '111110', '10', '01'] : [sample, other])) {
      const b = document.createElement('button');
      b.textContent = 'Run ' + w;
      b.onclick = () => {
        if (i === 0) wordLesson(w);
        $('nword').value = w === 'ε' ? '' : w;
        resetMachine(true);
        $('stage').scrollIntoView();
        toggle();
      };
      $('examplesN').append(b);
    }
    const full = document.createElement('button');
    full.textContent = 'Full diagram';
    full.onclick = () => {
      resetMachine(false, true);
      $('stage').scrollIntoView();
    };
    $('examplesN').append(full);
    compileMachine();
    scrollTop();
  }
  bind('method', i => {
    machineMode = i ? 'N' : 'E';
    compileMachine(running);
  });
  bind('mode', i => {
    if ($('stage').hidden) compileMachine(!!i);else resetMachine(!!i);
  });
  $('customRE').onsubmit = e => {
    e.preventDefault();
    compileMachine();
    if (machineNow) {
      $('edit6').open = false;
      $('stage').scrollIntoView();
    }
  };
  $('restore').onclick = () => lab(li);
  $('pattern').oninput = () => {
    clearTimeline();
    text('pin', 'Edit expression');
    visible('stage', false);
    visible('start6', false);
    shadow.querySelectorAll('#lab details:not(#edit6)').forEach(x => x.hidden = true);
    visible('basics7', false);
    text('errorRE', 'Select Build machine to use this expression.');
  };
  $('nword').oninput = () => resetMachine(true);
  $('emptyN').onclick = () => {
    $('nword').value = '';
    resetMachine(true);
  };
  $('switchN').onclick = () => {
    resetMachine(!running);
    $('stage').scrollIntoView();
  };
  $('less').onclick = () => {
    zoom = Math.max(.23, zoom * .8);
    resizeGraph();
  };
  $('more').onclick = () => {
    zoom = Math.min(2, zoom * 1.25);
    resizeGraph();
  };
  $('fit').onclick = () => {
    if (machineNow) {
      $('plot').style.width = Math.min($('viewport').clientWidth - 3, machineNow.width * innerHeight * .30 / machineNow.height) + 'px';
      zoom = $('plot').offsetWidth / machineNow.width;
    }
  };
  $('labList').onclick = () => go('machines');
  $('nextLab').onclick = () => go('machine-' + ((li + 1) % labs.length + 1));
  function listTopic(t, reset = true) {
    topic = t;
    visible('guidedLaunch', t === 1);
    visible('abb7', t === 1);
    if (reset) {
      filter = 0;
      select('tabs', 0);
      $('search').value = '';
      returnY = 0;
    }
    text('homeTitle', t ? 'Regular Expression to FA' : 'Building a regular expression from a language');
    text('homeHint', t ? 'Choose an expression, build its diagram and trace a word through it.' : 'Choose a question to see how the rule becomes an expression.');
    render();
  }
  function render() {
    if (topic >= 3) return listProofs();
    if (topic === 2) return listConversions();
    const tokens = $('search').value.toLowerCase().trim().split(/\s+/);
    const list = $('cards');
    list.replaceChildren();
    (topic ? labs : questions).forEach((q, i) => {
      const pyq = topic ? /(^| )\d+:/.test(q[1]) : !!refs[i];
      if (filter === 1 && pyq || filter === 2 && !pyq) return;
      const src = topic ? citations(q[1]) : sourcesFor(i);
      const title = q[0],
        desc = topic ? (q[2] === 'E' ? 'ε-NFA' : 'NFA') + ' · ' + q[5] : q[1];
      const keys = [...q, ...src, desc, i === 0 ? 'alternate' : ''].join(' ').toLowerCase();
      if (!tokens.every(t => keys.includes(t))) return;
      const b = document.createElement('button');
      b.className = 'question';
      b.style.animationDelay = Math.min(list.childElementCount * 32, 210) + 'ms';
      const sources = src.length ? src : ['Practice'];
      b.innerHTML = '<span class="number">' + String(i + 1).padStart(2, '0') + '</span><span><strong>' + escapeHtml(title) + '</strong><span class="desc">' + escapeHtml(desc) + '</span><span class="src">' + escapeHtml(sources[0]) + (sources.length > 1 ? ' · +' + (sources.length - 1) + (sources.length === 2 ? ' source' : ' sources') : '') + '</span></span><span class="open">→</span>';
      b.onclick = () => {
        returnY = scrollY;
        go((topic ? 'machine-' : 'lesson-') + (i + 1));
      };
      list.append(b);
    });
    const count = list.childElementCount;
    text('total', count + ' questions');
    if (!count) list.textContent = 'No matches. Try a shorter search or change the filter.';
  }
  $('search').oninput = render;
  bind('tabs', i => {
    filter = i;
    render();
  });
  const sizePin = new ResizeObserver(() => {
    root.style.setProperty('--bar', $('lessonHead').offsetHeight + 'px');
    root.style.setProperty('--nav', $('jump').offsetHeight + 'px');
  });
  sizePin.observe($('lessonHead'));
  sizePin.observe($('jump'));
  let current = 0,
    frames = [],
    position = 0,
    word = '',
    sectionWatch;
  const reduced = () => typeof Element.prototype.animate !== 'function' || matchMedia('(prefers-reduced-motion:reduce)').matches;
  const stopLesson = () => {
    clearTimeout(timer);
    timer = null;
    if ($('startPlay')) text('startPlay', current === 3 ? '↻ Replay' : '▶ Play');
  };
  function stopWord() {
    pause();
    update();
  }
  function halt() {
    stopConversion();
    pauseMachine();
    stopLesson();
    stopWord();
  }
  function motion(el, style, delay = 0, duration = 450) {
    if (!el || reduced()) return;
    el.getAnimations().forEach(a => a.cancel());
    el.animate([style, {
      opacity: 1,
      transform: 'none'
    }], {
      duration,
      delay,
      easing: 'cubic-bezier(.18,.85,.26,1)',
      fill: 'backwards'
    });
  }
  function pointer(j, total) {
    const left = j === 0,
      right = j === total - 1;
    const path = left ? 'M12 43 Q13 23 46 5 M34 5 L46 5 L43 17' : right ? 'M46 43 Q45 23 12 5 M24 5 L12 5 L15 17' : 'M29 43 V5 M20 15 L29 5 L38 15';
    return '<svg class="pointer" viewBox="0 0 58 48" aria-hidden="true"><path d="' + path + '"/></svg>';
  }
  function diagram(row) {
    const tokens = row[2].split('|'),
      labels = row[3].split('|');
    return '<div class="diagram">' + tokens.map((v, j) => '<div class="atom ' + (v.length > 9 ? 'longer' : v.length >= 4 ? 'wide' : '') + '"><span class="token ' + (v === '＿' ? 'slot' : '') + '">' + v + '</span>' + pointer(j, tokens.length) + '<b>' + labels[j] + '</b></div>').join('') + '</div>';
  }
  function animateStep(i) {
    const el = frames[i];
    el.querySelectorAll('.atom').forEach((cell, k) => {
      motion(cell.querySelector('.token'), {
        opacity: 0,
        transform: 'translateY(-16px) scale(.83)'
      }, k * 260);
      motion(cell.querySelector('b'), {
        opacity: 0,
        transform: 'translateY(7px)'
      }, k * 260 + 230);
      const path = cell.querySelector('path');
      if (!reduced()) {
        path.getAnimations().forEach(a => a.cancel());
        path.animate([{
          strokeDasharray: '105',
          strokeDashoffset: 105
        }, {
          strokeDasharray: '105',
          strokeDashoffset: 0
        }], {
          duration: 510,
          delay: k * 260 + 120,
          fill: 'backwards',
          easing: 'ease-out'
        });
      }
    });
    motion(el.querySelector('.miniFormula'), {
      opacity: 0,
      transform: 'translateY(-10px)'
    }, 950);
    motion(el.querySelector('.liveExample'), {
      opacity: 0,
      transform: 'translateY(8px)'
    }, 800);
  }
  function focusStep(i, scroll = false) {
    current = i;
    frames.forEach((f, j) => f.classList.toggle('focused', j === i));
    text('stepNo', 'Step ' + (i + 1) + ' / 4');
    $('previous').disabled = i === 0;
    text('forward', i === 3 ? 'Answer ↓' : 'Next ↓');
    [...$('dots').children].forEach((btn, j) => {
      btn.className = j === i ? 'now' : j < i ? 'played' : '';
      btn.setAttribute('aria-pressed', j === i);
    });
    if (!timer) text('startPlay', current === 3 ? '↻ Replay' : '▶ Play');
    if (scroll) {
      frames[i].scrollIntoView({
        block: 'start',
        behavior: reduced() ? 'instant' : 'smooth'
      });
      animateStep(i);
    }
  }
  function playLesson() {
    if (timer) {
      stopLesson();
      return;
    }
    stopWord();
    function run(i) {
      focusStep(i, true);
      text('startPlay', 'Ⅱ Pause');
      timer = setTimeout(() => {
        if (i === 3) {
          stopLesson();
          $('answer').scrollIntoView();
        } else run(i + 1);
      }, Math.max(5200, stories[selected][i][1].split(' ').length * 240));
    }
    run(current === 3 ? 0 : current);
  }
  function setExample(el, options, index = 0) {
    const row = document.createElement('div'),
      out = document.createElement('div');
    row.className = 'row';
    out.className = 'liveExample';
    out.setAttribute('aria-live', 'polite');
    el.append(out, row);
    options.forEach(([name, pieces], i) => {
      const btn = document.createElement('button');
      btn.className = 'pick';
      btn.textContent = name;
      btn.onclick = () => {
        if (btn.isConnected) stopLesson();
        [...row.children].forEach(b => b.setAttribute('aria-pressed', b === btn));
        out.innerHTML = pieces.map(v => '<span>' + (v || 'ε') + '</span>').join('') + ' → ' + (pieces.join('') || 'ε');
        out.querySelectorAll('span').forEach((s, k) => motion(s, {
          opacity: 0,
          transform: 'translateY(-10px)'
        }, 100 * k));
      };
      row.append(btn);
    });
    row.children[index].click();
  }
  function breakdown(i, w) {
    const parts = partsFor(i, w);
    if (!parts) return '';
    return '<div class="pieces">' + parts.map(([token, v], k) => '<div style="animation-delay:' + k * 165 + 'ms"><b>' + token + '</b><span>↓</span><code>' + (v || 'ε') + '</code></div>').join('') + '</div>';
  }
  function showGuide(i) {
    const steps = $('steps');
    steps.replaceChildren();
    frames = stories[i].map((row, j) => {
      const el = document.createElement('article');
      el.innerHTML = '<div class="instruction"><div class="cap">Step 0' + (j + 1) + '</div><h3>' + row[0] + '</h3><p>' + row[1] + '</p><button class="replay">↻ Replay this step</button></div><div class="board">' + diagram(row) + (row[4] ? '<div class="miniFormula">' + row[4] + '</div>' : '') + '</div>';
      el.querySelector('.replay').onclick = () => {
        stopLesson();
        focusStep(j);
        animateStep(j);
      };
      const board = el.querySelector('.board');
      if (i === 8 && j === 1) setExample(board, [['Try a', ['a', 'a', 'b']], ['Try b', ['a', 'b', 'b']]]);
      if (i === 8 && j === 3) setExample(board, [['None', ['a', '', 'b']], ['One', ['a', 'b', 'b']], ['Many', ['a', 'ba', 'b']]]);
      if (i === 0 && j === 1) setExample(board, [['0 pairs', ['']], ['1 pair', ['ab']], ['2 pairs', ['ab', 'ab']], ['3 pairs', ['ab', 'ab', 'ab']]], 2);
      if (i === 0 && j === 2) setExample(board, [['Skip b', ['', 'ab']], ['Add b', ['b', 'ab']]], 1);
      if (i === 0 && j === 3) setExample(board, [['bab', ['b', 'ab', '']], ['baba', ['b', 'ab', 'a']], ['ba', ['b', '', 'a']]], 1);
      if (i === 0 && j === 0) setExample(board, [['Start with a', ['a', 'b', 'a']], ['Start with b', ['b', 'a', 'b']]]);
      if (j === 3 && i !== 0 && i !== 8) {
        const out = document.createElement('div'),
          row = document.createElement('div');
        out.className = 'liveExample';
        row.className = 'row';
        board.append(out, row);
        branches[i].forEach(w => {
          const b = document.createElement('button');
          b.className = 'pick';
          b.textContent = w || 'ε';
          b.onclick = () => {
            if (b.isConnected) stopLesson();
            out.innerHTML = breakdown(i, w);
            for (const child of row.children) child.setAttribute('aria-pressed', child === b);
          };
          row.append(b);
        });
        row.children[1].click();
      }
      steps.append(el);
      return el;
    });
    steps.insertAdjacentHTML('beforeend', '<div id="deck"><button id="startPlay">▶ Play</button><span id="stepNo"></span><div id="dots"></div><button id="previous">↑ Previous</button><button id="forward">Next ↓</button></div>');
    steps.prepend($('deck'));
    for (let j = 0; j < 4; j++) {
      const b = document.createElement('button');
      b.setAttribute('aria-label', 'Show step ' + (j + 1));
      b.onclick = () => {
        stopLesson();
        focusStep(j, true);
      };
      $('dots').append(b);
    }
    $('previous').onclick = () => {
      stopLesson();
      focusStep(Math.max(0, current - 1), true);
    };
    $('forward').onclick = () => {
      stopLesson();
      if (current === 3) $('answer').scrollIntoView();else focusStep(current + 1, true);
    };
    $('startPlay').onclick = playLesson;
    focusStep(0);
  }
  function drawWord() {
    const done = position === word.length,
      prefix = word.slice(0, position);
    const {
      match,
      bad,
      why
    } = inspectWord(selected, word);
    const box = $('verifier');
    if (box.dataset.word !== word || !box.querySelector('.ribbon')) {
      box.dataset.word = word;
      box.innerHTML = '<div class="ribbon">' + [...(word || 'ε')].map(c => '<i>' + escapeHtml(c) + '</i>').join('') + '</div><strong></strong><p></p>';
    }
    box.querySelectorAll('i').forEach((el, k) => {
      el.className = (k < position ? 'past ' : '') + (position === k + 1 ? 'current ' : '') + (done && bad.includes(k) ? 'problem' : '');
    });
    box.querySelector('.pieces')?.remove();
    if (done && match) box.insertAdjacentHTML('beforeend', breakdown(selected, word));
    const status = box.querySelector('strong');
    status.textContent = done ? match ? '✓ Accepted' : '× Rejected' : prefix ? 'Read “' + prefix + '”' : 'Ready';
    status.className = done ? match ? 'ok' : 'no' : '';
    box.querySelector('p').textContent = done ? why : reading(selected, word, position);
    if (done) {
      pause();
      motion(status, {
        opacity: 0,
        transform: 'translateY(5px)'
      });
    }
    update();
  }
  function checkWord() {
    halt();
    const raw = $('inputWord').value;
    word = normalizeWord(raw);
    const bad = [...word].findIndex(c => !alphabet(selected).includes(c));
    visible('playWord', bad === -1 && !!word);
    $('verifier').className = bad >= 0 ? 'no' : '';
    if (bad !== -1) {
      text('verifier', 'Position ' + (bad + 1) + ' is outside the alphabet. Use only ' + alphabet(selected).split('').join(' and ') + ', or leave the box empty for ε.');
      clearTimeline();
      return;
    }
    position = word.length;
    drawWord();
  }
  function loadWord(w) {
    $('inputWord').value = w;
    checkWord();
  }
  $('inputWord').oninput = checkWord;
  $('verifyForm').onsubmit = e => {
    e.preventDefault();
    checkWord();
  };
  function follow() {
    if ($('learn').hidden) return;
    const threshold = $('lessonHead').offsetHeight + $('jump').offsetHeight + 106;
    const links = [...shadow.querySelectorAll('#jump a')];
    let n = 0;
    links.forEach((l, k) => {
      if ($(l.hash.slice(1)).getBoundingClientRect().top <= threshold) n = k;
    });
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2) n = 3;
    links.forEach((l, k) => {
      if (k === n) l.setAttribute('aria-current', 'step');else l.removeAttribute('aria-current');
    });
    if (!timer && frames.length) {
      let nearest = 0;
      frames.forEach((f, k) => {
        if (f.getBoundingClientRect().top <= threshold + 82) nearest = k;
      });
      if (nearest !== current) focusStep(nearest);
    }
  }
  function observe() {
    sectionWatch?.disconnect();
    sectionWatch = new IntersectionObserver(entries => entries.forEach(e => {
      if (!e.isIntersecting) return;
      const i = frames.indexOf(e.target);
      if (i !== -1) {
        if (!timer) animateStep(i);
      } else {
        const paths = $('fork').querySelectorAll('g path');
        if (!reduced()) paths.forEach(p => p.animate([{
          strokeDasharray: '240',
          strokeDashoffset: 240
        }, {
          strokeDasharray: '240',
          strokeDashoffset: 0
        }], {
          duration: 800,
          fill: 'backwards'
        }));
        [...$('branch').children].forEach((b, k) => motion(b, {
          opacity: 0,
          transform: 'translateY(-10px)'
        }, 400 + 100 * k));
      }
      sectionWatch.unobserve(e.target);
    }), {
      threshold: .28
    });
    for (const el of [...frames, $('answer')]) sectionWatch.observe(el);
  }
  function lesson(i) {
    halt();
    selected = i;
    const q = questions[i];
    visible('home', false);
    visible('learn', true);
    visible('lessonHead', true);
    text('pin', [10, 11, 12, 17, 20, 29, 32].includes(i) ? q[1] : q[0]);
    text('origin', 'Question ' + (i + 1));
    showSources('sourceList', refs[i]);
    predict(i);
    text('title', q[0]);
    text('languageQuestion', languageQuestions[i]);
    text('eyebrow', 'Regular expressions  /  Question ' + String(i + 1).padStart(2, '0') + '  /  {' + (alphabet(i).length > 5 ? 'a … z' : alphabet(i).split('').join(', ')) + '}');
    $('requirements').innerHTML = rules[i].map(s => '<p><b>✓</b>' + s + '</p>').join('');
    $('legend').innerHTML = [['+', 'choose either'], ['*', 'zero or more'], ['( )', 'keep together'], ['ε', 'empty string'], [alphabet(i).slice(0, 2), 'write in order']].map(([a, b]) => '<span><i>' + a + '</i>' + b + '</span>').join('');
    showGuide(i);
    $('equation').innerHTML = formulas[i].split('|').map(t => '<span>' + t + '</span>').join('');
    $('branch').replaceChildren();
    $('samples').replaceChildren();
    function example(w, box, scroll) {
      const b = document.createElement('button');
      b.textContent = w || 'ε';
      b.onclick = () => {
        loadWord(w);
        if (scroll) $('checker').scrollIntoView();
      };
      box.append(b);
    }
    branches[i].forEach(w => example(w, $('branch'), true));
    for (const w of new Set([q[4], q[5], ...branches[i], '', ...(i === 0 ? ['abb', 'bab'] : [])])) example(w, $('samples'), false);
    loadWord(q[4]);
    observe();
    text('following', i === questions.length - 1 ? 'First question →' : 'Next question →');
    scrollTop();
    follow();
    motion($('learn').querySelector('.top'), {
      opacity: .4,
      transform: 'translateY(7px)'
    });
  }
  function originalGraph(m) {
    if (m.names[m.s] === 'S') {
      const starts = m.edges.filter(e => e.from === m.s).map(e => e.to);
      const a = Object.fromEntries(Object.entries(m.a).filter(([k]) => +k.split(',')[0] !== m.s));
      return {
        ids: m.order.filter(v => v !== m.s),
        names: m.names,
        a,
        start: starts[0],
        other: starts[1],
        ends: m.final,
        hot: []
      };
    }
    return {
      ids: m.order,
      names: m.names,
      a: m.a,
      start: m.s,
      ends: m.final,
      hot: []
    };
  }
  // Build a fresh graph from the elimination or Kleene snapshot.
  function renderAutomaton(f, prefix = 'arr9') {
    const {
        names,
        ids,
        a,
        hot,
        focus
      } = f,
      links = Object.entries(a).map(([key, label]) => {
        const [i, j] = key.split(',').map(Number);
        const dist = ids.indexOf(j) - ids.indexOf(i);
        return {
          i,
          j,
          label,
          dist,
          on: hot.some(([u, v]) => u === i && v === j)
        };
      });
    const span = ids.length,
      space = span === 2 ? 310 : innerWidth <= 540 ? span === 3 ? 134 : span === 4 ? 115 : 109 : span === 3 ? 187 : span === 4 ? 155 : 128;
    const x = i => 74 + ids.indexOf(i) * space,
      W = 74 + (span - 1) * space + 58;
    const loops = links.some(t => !t.dist);
    const upper = links.filter(t => t.dist > 1 && links.some(r => r.dist < 0 || r.j === t.j && r.dist > 1 && r.i !== t.i && r.dist < t.dist));
    const height10 = d => (loops ? 157 : 82) + 41 * (d - 2);
    const y = Math.max(loops ? 127 : 73, ...upper.map(t => height10(t.dist) + 38));
    const legend = [],
      lines = [],
      labels = [],
      states = [],
      palette = ['var(--sub)', 'var(--accent)', 'var(--yes)', 'var(--no)'];
    let bottom = 67;
    const defs = palette.map((c, k) => `<marker id="${prefix}-${k}" markerWidth="10" markerHeight="10" refX="9" refY="5" orient="auto" markerUnits="userSpaceOnUse"><path d="M0 0 L10 5 L0 10 L2 5 Z" fill="${c}"/></marker>`).join('');
    function line(d, type, width = 2.2) {
      const c = palette[type];
      return `<path d="${d}" stroke="${c}" stroke-width="${width}" fill="none" marker-end="url(#${prefix}-${type})" stroke-linecap="round" />`;
    }
    for (const {
      i,
      j,
      dist,
      label,
      on
    } of links) {
      const u = x(i),
        v = x(j),
        k = on ? 1 : 0,
        ink = palette[k];
      let d,
        lx = (u + v) / 2,
        ly = y - 19,
        max = space - 73;
      if (dist === 0) {
        d = `M${u - 16} ${y - 23} C${u - 69} ${y - 108} ${u + 69} ${y - 108} ${u + 16} ${y - 24}`;
        ly = y - 102;
        max = 104;
      } else if (dist === 1) {
        d = `M${u + 28} ${y} L${v - 30} ${y}`;
      } else {
        const sign = Math.sign(dist),
          delta = Math.abs(dist);
        if (upper.some(r => r.i === i && r.j === j)) {
          const h = height10(dist),
            top = y - h,
            mid = (u + v) / 2;
          d = `M${u + 21} ${y - 19} C${u + 73} ${y - 60} ${u + 38} ${top} ${mid} ${top} S${v - 73} ${y - 60} ${v - 22} ${y - 20}`;
          ly = top - 16;
          max = Math.min(186, space * dist - 85);
        } else {
          const h = dist === -1 ? 56 : 66 + 31 * (delta - 2) + (dist > 0 && links.some(t => t.dist === -delta) ? 36 : 0);
          const off = delta === 1 ? 21 : 14,
            base = delta === 1 ? 19 : 25;
          d = `M${u + sign * off} ${y + base} Q${lx} ${y + 2 * h - base} ${v - sign * off} ${y + base}`;
          ly = y + h + 15;
          max = Math.min(200, space * delta - 60);
          bottom = Math.max(bottom, h + 36);
        }
      }
      let txt = label;
      if (label.length * 10.9 > max) {
        txt = 'R' + (legend.length + 1);
        legend.push(`<div>${txt} = ${label}</div>`);
      }
      const w = txt.length * (innerWidth <= 540 ? 13 : 10.9) + 15;
      const timing = hot.findIndex(([r, s]) => r === i && s === j) * .45;
      lines.push(`<g opacity="${hot.length && !on ? .48 : 1}"><title>${names[i]} → ${names[j]} on ${label}</title>${line(d, k, on ? 3.8 : 2.25)}${on && !reduced() ? `<circle r="5" opacity="0" fill="var(--accent)"><set attributeName="opacity" to="1" begin="${timing}s" dur=".78s"/><animateMotion path="${d}" begin="${timing}s" dur=".78s" repeatCount="1" fill="remove"/></circle>` : ''}</g>`);
      labels.push(`<g><rect x="${lx - w / 2}" y="${ly - 14}" width="${w}" height="28" rx="8" fill="${on ? 'var(--stroke)' : 'var(--sheet)'}"/><text class="edgeLabel9" x="${lx}" y="${ly}" fill="${ink}">${txt}</text></g>`);
    }
    for (const i of ids) {
      const end = f.ends.includes(i),
        lit = focus === i,
        c = lit ? f.cut || f.ok === false ? 3 : f.ok ? 2 : 1 : end ? 2 : 0;
      const fill = lit ? c === 3 ? 'var(--warm)' : c === 2 ? 'var(--good)' : 'var(--stroke)' : end ? 'var(--stroke)' : 'var(--sheet)';
      const u = x(i);
      if (i === f.other) lines.push(line(`M${u} ${y - 66} L${u} ${y - 30}`, 0));
      if (i === f.start) lines.push(line(`M${u - 66} ${y} L${u - 30} ${y}`, 0));
      states.push(`<g transform="translate(${u},${y})">${lit ? `<circle r="34" fill="${palette[c]}" opacity=".10"/>` : ''}<circle r="27" fill="${fill}" stroke="${palette[c]}" stroke-width="${lit ? 3 : 2.4}"/>${end ? `<circle r="21.7" fill="none" stroke="var(--yes)" stroke-width="2"/>` : ''}<text x="0" y="0" fill="${palette[c]}">${names[i]}</text></g>`);
    }
    const descr = links.map(e => names[e.i] + ' to ' + names[e.j] + ' on ' + e.label).join('. ');
    const svg10 = `<svg viewBox="0 0 ${W} ${y + bottom}" role="img" aria-label="Start at ${names[f.start]}${f.other === undefined ? '' : ' or ' + names[f.other]}. Final states ${f.ends.map(v => names[v]).join(', ')}. ${descr}"><defs>${defs}</defs>${lines.join('')}${labels.join('')}${states.join('')}</svg>`;
    if (prefix !== 'arr9') return svg10;
    $('drawing9').innerHTML = svg10;
    $('legend9').innerHTML = legend.join('');
  }
  function renderGrid(f) {
    const {
      grid,
      cell,
      cells,
      names
    } = f;
    const cls = (i, j) => {
      if (cells?.some(([u, v]) => i === u && j === v)) return 'target9';
      if (!cell) return '';
      const [u, v, k] = cell;
      return i === u && j === v ? 'target9' : i === u && j === k || i === k && j === k || i === k && j === v ? 'input9' : '';
    };
    return `<table><thead><tr><th>${f.gridLabel}</th>${names.map(n => '<th>' + n + '</th>').join('')}</tr></thead><tbody>${grid.map((row, i) => `<tr><th>${names[i]}</th>${row.map((t, j) => `<td class="${cls(i, j)}">${t}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  }
  let problemIndex = 0,
    conversionMode = 0,
    conversionIndex = 0,
    conversionSteps = [],
    elimination,
    solution,
    verification,
    model,
    trialWord = '';
  function listConversions() {
    text('homeTitle', 'FA to RE (State Elimination Method)');
    text('homeHint', 'Choose a diagram to see how each arrow becomes part of the final expression.');
    const list = $('cards'),
      tokens = $('search').value.toLowerCase().trim().split(/\s+/);
    list.replaceChildren();
    conversionProblems.forEach((q, i) => {
      const pyq = /(^| )\d+:/.test(q.ref);
      if (filter === 1 && pyq || filter === 2 && !pyq) return;
      const refs = citations(q.ref);
      const method = q.kleene ? 'Kleene’s method · State elimination' : 'State elimination';
      const model = buildAutomaton(q),
        solution = eliminateStates(model),
        sample = q.words[0];
      const hay = [q.title, q.hint, method, q.names, q.ref, solution.answer, sample, ...refs].join(' ').toLowerCase();
      if (!tokens.every(t => hay.includes(t))) return;
      const b = document.createElement('button');
      b.className = 'question preview10';
      const diagram = renderAutomaton(originalGraph(model), 'thumb10-' + i);
      b.innerHTML = `<span class="mini10">${diagram}</span><span class="info10"><span class="id10"><span>Question ${String(i + 1).padStart(2, '0')}</span><span>See steps →</span></span><strong>${q.title}</strong><span class="src">${refs[0] || (i === 0 ? 'Guided example' : 'Practice')}${refs.length > 1 ? ' · +' + (refs.length - 1) + ' more' : ''}${q.kleene ? ' · Kleene also available' : ''}</span><span class="out10"><small>Final RE${q.choices ? ' · Both start arrows' : ''}</small><code>${solution.answer}</code></span><span class="example10">Accepted string &nbsp; <b>${sample || epsilon}</b></span></span>`;
      b.onclick = () => {
        returnY = scrollY;
        go('reverse-' + (i + 1));
      };
      list.append(b);
    });
    text('total', list.childElementCount + ' questions');
    if (!list.childElementCount) list.textContent = 'No matches. Try a shorter search or change the filter.';
  }
  function stopConversion() {
    pause();
    update();
  }
  function seekConversion(i) {
    stopConversion();
    conversionIndex = Math.max(0, Math.min(i, conversionSteps.length - 1));
    drawConversion();
  }
  function drawConversion() {
    const f = conversionSteps[conversionIndex],
      last = conversionIndex === conversionSteps.length - 1;
    if (last) pause();
    text('count9', 'Step ' + (conversionIndex + 1) + ' of ' + conversionSteps.length);
    update();
    if (conversionMode === 3) return drawProof(f);
    $('view9').disabled = conversionMode !== 0;
    $('view9').setAttribute('aria-pressed', 'false');
    text('view9', conversionMode === 2 ? 'Original FA' : conversionMode === 1 ? 'Kleene’s method' : 'View original FA');
    $('arrows10').innerHTML = (f.arrows || []).map(([i, j]) => '<span>' + i + ' <b>ε</b> ' + j + '</span>').join('');
    text('key9', '◎  Final state');
    text('phase9', f.tag);
    text('title9', f.title);
    text('desc9', f.desc);
    $('player9').classList.toggle('tableView9', !!f.grid);
    renderAutomaton(f);
    $('matrix9').innerHTML = f.grid ? renderGrid(f) + (f.cell ? '<p>Green marks the entry we are updating. Purple marks the other entries we use.</p>' : '') : '';
    explainCell(f);
    const parts = f.parts || [],
      labels = parts.length === 2 ? ['Rᵢⱼ', 'Rᵢₖ(Rₖₖ)*Rₖⱼ'] : ['Rᵢₖ', '(Rₖₖ)*', 'Rₖⱼ'];
    $('pieces9').innerHTML = parts.map((t, i) => `<div><span>${labels[i]}</span><strong>${t || '…'}</strong></div>`).join('');
    const val = f.formula || f.changes?.join(' · ') || (conversionMode === 2 ? solution.answer : '');
    visible('result9', !!val);
    text('subtitle9', f.caption || (f.changes ? 'Updated arrows' : conversionMode === 2 ? 'Regular expression' : 'So far'));
    text('math9', val);
    visible('try9', last && conversionMode !== 2);
    $('verdict9').innerHTML = conversionMode === 2 && last ? ['FA', 'RE'].map((t, i) => {
      const ok = i ? f.re : f.fa;
      return `<span class="${ok ? '' : 'fail9'}">${t} · ${ok ? 'Accepted' : 'Rejected'}</span>`;
    }).join('') : '';
    if (conversionMode === 2) {
      $('tape9').innerHTML = [...(trialWord || epsilon)].map((c, j) => `<span class="${j < f.pos ? 'read9' : j === f.pos ? 'now9' : ''}">${escapeHtml(c)}</span>`).join('');
      const t = $('tape9'),
        target = t.children[Math.min(t.children.length - 1, f.pos)];
      if (target) t.scrollLeft += target.getBoundingClientRect().left - t.getBoundingClientRect().left - t.offsetWidth / 2 + 15;
    }
    motion($('desc9'), {
      opacity: 0,
      transform: 'translateY(6px)'
    }, 0, 230);
    if (val) motion($('result9'), {
      opacity: 0,
      transform: 'translateY(7px)'
    }, 40, 235);
  }
  $('view9').onclick = () => {
    stopConversion();
    const before = $('view9').getAttribute('aria-pressed') !== 'true';
    $('view9').setAttribute('aria-pressed', String(before));
    text('view9', before ? 'Return to step ' + (conversionIndex + 1) : 'View original FA');
    renderAutomaton(before ? originalGraph(model) : conversionSteps[conversionIndex]);
    text('key9', before ? 'Original FA' : '◎  Final state');
  };
  function showCalculation() {
    const sections = [];
    if (conversionMode === 1) {
      sections.push('<p>Read each table from the row state to the column state. At round k, either keep the old path or go through state k.</p><code>Rᵏᵢⱼ = Rᵏ⁻¹ᵢⱼ + Rᵏ⁻¹ᵢₖ (Rᵏ⁻¹ₖₖ)* Rᵏ⁻¹ₖⱼ</code>');
      for (const f of solution.frames) {
        if (f.summary) sections.push(renderGrid(f));
        if (f.entry) sections.push('<details><summary>' + f.formula + '</summary>' + (f.math || []).map(v => '<code>' + v + '</code>').join('') + '<p>' + f.desc + '</p></details>');
      }
    } else {
      for (const f of elimination.frames) {
        if (f.arrows) sections.push('<p><b>1. Add S and F.</b> ' + f.desc + '</p><code>' + f.arrows.map(([i, j]) => i + ' —ε→ ' + j).join(' &nbsp; · &nbsp; ') + '</code><p><b>2. Remove the original states.</b> Join the incoming arrow, the loop with a star, and the outgoing arrow. Keep any existing path with +.</p>');
        if (f.cut) sections.push('<p>' + f.desc + '</p>');
        if (f.parts && f.parts.length === 3 && f.parts.every(Boolean) && f.tag.startsWith('Remove')) sections.push(`<p><b>${f.title}</b> &nbsp; <code>${f.parts.filter(t => t !== '—').map(groupExpression).join(' · ')} = ${f.formula}</code></p>`);
        if (f.parts?.length === 2) sections.push(`<p>Keep both choices &nbsp; <code>${f.parts.join(' + ')} = ${f.formula}</code></p>`);
      }
    }
    if (solution.raw && solution.answer !== solution.raw) sections.push('<p>Last arrow &nbsp; <code>' + solution.raw + '</code></p><p>' + model.q.why + '</p>');
    if (!model.q.partial || conversionMode !== 1) sections.push('<p><b>Regular expression</b> &nbsp; <code>' + solution.answer + '</code></p>');
    if (conversionMode === 1 && model.q.partial) sections.push('<p>Q3(b) ends here. The string checker uses the complete expression from state elimination.</p>');
    $('lines9').innerHTML = sections.join('');
  }
  function switchMethod(k, autoplay = false) {
    stopConversion();
    conversionMode = k;
    visible('jump11', k === 1);
    select('modes9', k);
    visible('wordbox9', k === 2);
    text('last9', k === 2 ? 'Show result ↓' : 'Show answer ↓');
    text('error9', '');
    if (k === 2) {
      trialWord = normalizeWord($('word9').value);
      if ([...trialWord].some(c => !model.alphabet.includes(c))) {
        text('error9', 'Use only ' + model.alphabet.join(' or ') + '. Leave the box empty for ε.');
        $('word9').focus();
        visible('player9', false);
        text('tape9', '');
        $('last9').disabled = true;
        clearTimeline();
        return;
      }
      const result = runBounded(() => traceConversion(model, trialWord, verification), step => !!step.ok);
      if (result.message) {
        text('error9', result.message);
        visible('player9', false);
        conversionSteps = [];
        update();
        return;
      }
      conversionSteps = result.steps;
    } else {
      solution = k ? kleeneTables(model, elimination.answer) : elimination;
      verification = verifyEquivalence(model, solution.answer);
      if (solution.raw && solution.raw !== solution.answer) verifyEquivalence(model, solution.raw);
      conversionSteps = solution.frames;
      showCalculation();
    }
    visible('player9', true);
    $('last9').disabled = false;
    seekConversion(0);
    if (autoplay) {
      playConversion();
      if (innerWidth < 800) window.scrollTo({
        top: scrollY + $('wordbox9').getBoundingClientRect().top - $('lessonHead').offsetHeight - 10,
        behavior: reduced() ? 'instant' : 'smooth'
      });
    }
  }
  function prepareCalculation() {
    const q = conversionProblems[problemIndex];
    model = buildAutomaton(q, +$('choice9').value);
    elimination = eliminateStates(model);
    $('table9').innerHTML = '<table><thead><tr><th>State</th>' + model.alphabet.concat(model.edges.some(e => e.c === epsilon) ? [epsilon] : []).map(c => '<th>' + c + '</th>').join('') + '</tr></thead><tbody>' + model.order.map(i => '<tr><th>' + (model.s === i ? '→ ' : '') + (model.final.includes(i) ? '★ ' : '') + model.names[i] + '</th>' + model.alphabet.concat(model.edges.some(e => e.c === epsilon) ? [epsilon] : []).map(c => '<td>' + (model.edges.filter(e => e.from === i && e.c === c).map(e => model.names[e.to]).join(', ') || emptySet) + '</td>').join('') + '</tr>').join('') + '</tbody></table><p>→ Start &nbsp; ★ Final &nbsp; ∅ No move</p>';
    switchMethod(topic === 3 ? 1 : 0);
  }
  function reverseLesson(i) {
    openProblem(2, i);
  }
  bind('modes9', k => switchMethod(k));
  $('try9').onclick = () => {
    switchMethod(2, true);
    if (innerWidth >= 800) $('wordbox9').scrollIntoView({
      block: 'nearest'
    });
  };
  $('form9').onsubmit = e => {
    e.preventDefault();
    switchMethod(2, true);
  };
  $('word9').oninput = () => switchMethod(2);
  $('last9').onclick = () => seekConversion(conversionSteps.length - 1);
  shadow.addEventListener('keydown', e => {
    if (!active || $('reverse').hidden || $('player9').hidden || shadow.querySelector('dialog[open]') || e.target.matches('input,select,textarea') || e.ctrlKey || e.altKey || e.metaKey) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      seekConversion(conversionIndex + (e.key === 'ArrowRight' ? 1 : -1));
    }
  }, {
    signal
  });

  // A question is the optional fourth segment of the shared hash route.
  function route() {
    if (!active && !signal.aborted) {
      if ($('sourceScan').open) $('sourceScan').close();
      if ($('uploadDialog').open) $('uploadDialog').close();
      return;
    }
    const wasInside = $('home').hidden;
    const hash = currentLesson(initialTopic, window.location.hash);
    if (!hash || signal.aborted) return;
    if ($('sourceScan').open) $('sourceScan').close();
    if ($('uploadDialog').open) $('uploadDialog').close();
    pause();
    stopConversion();
    visible('reverse', false);
    const f11 = hash.match(/^#(closure|proof)-([0-9]+)$/);
    if (f11) {
      const cat = f11[1] === 'closure' ? 3 : 4,
        index = +f11[2] - 1;
      if (problemGroups[cat][index]) {
        openProblem(cat, index);
        return;
      }
    }
    const r9 = hash.match(/^#reverse-([0-9]+)$/);
    if (r9 && +r9[1] >= 1 && +r9[1] <= conversionProblems.length) {
      reverseLesson(+r9[1] - 1);
      return;
    }
    const m = hash.match(/^#machine-(\d+)$/);
    if (m && +m[1] >= 1 && +m[1] <= labs.length) {
      lab(+m[1] - 1);
      return;
    }
    visible('lab', false);
    const match = hash.match(/^#lesson-(\d+)$/);
    if (match && +match[1] > 0 && +match[1] <= questions.length) {
      topic = 0;
      lesson(+match[1] - 1);
      return;
    }
    halt();
    sectionWatch?.disconnect();
    const bankIdx = hash ? bankNames.indexOf(hash.slice(1)) : -1;
    const t = bankIdx >= 0 ? bankIdx : initialTopic;
    listTopic(t, t !== topic);
    visible('home', true);
    visible('learn', false);
    visible('lessonHead', false);
    update();
    if (returnY) {
      const targetY = returnY;
      returnY = 0;
      window.scrollTo({
        top: targetY,
        behavior: 'instant'
      });
    } else if (wasInside) scrollTop();
  }
  $('back').onclick = $('list').onclick = () => {
    go(bankNames[topic]);
  };
  $('topicNext').onclick = () => go('machines');
  $('following').onclick = () => {
    go('lesson-' + ((selected + 1) % questions.length + 1));
  };
  $('exitScan').onclick = () => $('sourceScan').close();
  $('sourceScan').addEventListener('click', e => {
    if (e.target === $('sourceScan')) $('sourceScan').close();
  });
  $('uploadDialog').addEventListener('click', e => {
    if (e.target === $('uploadDialog')) $('uploadDialog').close();
  });
  for (const a of shadow.querySelectorAll('#jump a')) a.onclick = e => {
    e.preventDefault();
    halt();
    $(a.hash.slice(1)).scrollIntoView();
  };
  window.addEventListener('scroll', () => {
    if (active) follow();
  }, {
    passive: true,
    signal
  });
  window.addEventListener('hashchange', route, {
    signal
  });
  window.addEventListener('wheel', stopLesson, {
    passive: true,
    signal
  });
  window.addEventListener('touchmove', stopLesson, {
    passive: true,
    signal
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) halt();
  }, {
    signal
  });
  $('attach').onclick = () => $('uploadDialog').showModal();
  $('dismiss').onclick = () => $('uploadDialog').close();
  $('imageButton').onclick = () => $('imageFile').click();
  $('docButton').onclick = () => $('docFile').click();
  function clearFile() {
    if (fileURL) URL.revokeObjectURL(fileURL);
    visible('picture', false);
    visible('pdfLink', false);
    visible('attachment', false);
    text('fileContent', '');
    $('picture').removeAttribute('src');
    $('pdfLink').removeAttribute('href');
  }
  const proofSection = (heading, ...rows) => `<section><h3>${heading}</h3>${rows.map(s => s.startsWith('<') ? s : '<p>' + s + '</p>').join('')}</section>`;
  const formulaBlock = s => '<div class="formula12">' + s + '</div>';
  const statement = proofSection('Statement of the pumping lemma', 'If L is regular, there exists an integer p ≥ 1, called a <b>pumping length</b>, such that every w ∈ L with |w| ≥ p has a decomposition w = xyz satisfying all three conditions.', '<ol><li><b>|y| ≥ 1.</b> The repeated part contains at least one symbol.</li><li><b>|xy| ≤ p.</b> The repeated part ends within the first p symbols.</li><li><b>xy<sup>i</sup>z ∈ L for every integer i ≥ 0.</b> The same split must work for every number of copies.</li></ol>', 'Here x and z may be empty. By definition y⁰ = ε, so i = 0 gives xz, i = 1 gives xyz and i = 2 gives xyyz.');
  function proofDiagram(markerId = 'tipPath12') {
    return `<svg class="path12" viewBox="0 0 520 162" role="img" aria-label="An accepting run starts at q0, reads x to q, reads y back to q, and reads z to a final state f."><defs><marker id="${escapeHtml(markerId)}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path fill="currentColor" d="M0 0L10 5 0 10Z"/></marker></defs><g stroke="currentColor" stroke-width="2.6" fill="none"><path d="M10 97H42 M101 97H230 M290 97H438" marker-end="url(#${escapeHtml(markerId)})"/><path d="M101 97H230" marker-end="url(#${escapeHtml(markerId)})"/><path d="M10 97H42" marker-end="url(#${escapeHtml(markerId)})"/><circle cx="72" cy="97" r="28"/><circle cx="260" cy="97" r="28"/><circle cx="468" cy="97" r="28"/><circle cx="468" cy="97" r="23"/><path d="M241 76C176 0 344 0 279 76" stroke="var(--accent)" marker-end="url(#${escapeHtml(markerId)})"/></g><g text-anchor="middle" fill="currentColor" font-size="20"><text x="72" y="104">q₀</text><text x="260" y="104">q</text><text x="468" y="104">f</text><text x="165" y="85">x</text><text x="260" y="18">y</text><text x="365" y="85">z</text><text x="260" y="150" font-size="15">Same state before and after y</text></g></svg>`;
  }
  const pumpingProof = () => statement + proofSection('Proof from a finite automaton', 'Let M = (Q, Σ, δ, q₀, F) be a DFA accepting L. Set p = |Q|. Choose an arbitrary accepted word w = a₁a₂…aₘ with m ≥ p. If there is no such word, the statement holds automatically.', 'Let rⱼ be the state reached after reading j symbols. Before reading anything r₀ = q₀. The first p symbols therefore give the following p + 1 state visits.', formulaBlock('r₀, r₁, r₂, …, rₚ'), 'There are only p distinct states available. By the <b>pigeonhole principle</b>, two visits must be to the same state. Thus rⱼ = rₖ = q for some 0 ≤ j &lt; k ≤ p.') + proofSection('Choose the three parts', formulaBlock('x = a₁…aⱼ &nbsp; &nbsp; y = aⱼ₊₁…aₖ &nbsp; &nbsp; z = aₖ₊₁…aₘ'), 'Then w = xyz. Since k &gt; j, |y| = k − j ≥ 1. Also |xy| = k ≤ p. These prove the first two conditions.', proofDiagram('tipPath12-exam'), 'Let δ̂ denote the transition function extended to whole strings. Reading x reaches q. Reading y returns to that very same q. Reading z from q reaches a final state f because w is accepted.', formulaBlock('δ̂(q₀, x) = q &nbsp; &nbsp; δ̂(q, y) = q &nbsp; &nbsp; δ̂(q, z) = f ∈ F')) + proofSection('Prove that every repetition works', 'For i = 0, δ̂(q, ε) = q. If i copies of y return to q, one more copy also returns to q because δ̂(q, y) = q. Hence δ̂(q, yⁱ) = q for every i ≥ 0.', formulaBlock('δ̂(q₀, xyⁱz) = δ̂(δ̂(q, yⁱ), z) = δ̂(q, z) = f ∈ F'), 'Thus xyⁱz ∈ L for every i ≥ 0. All three conditions hold for the same split. Since w was arbitrary, the lemma is proved.') + proofSection('How to use the lemma', 'If a language is regular it must pass this test. To disprove regularity, assume a pumping length exists, choose a suitable word and show that <b>every</b> allowed split fails for some i. Finding just one bad split is insufficient. Passing this test alone does not establish regularity.');
  function applicationProof(q) {
    const [language, len, why, out, violation, s, split, result, comment] = witnessArguments[q.id];
    const c = q.make(3)[0],
      i = q.id === 'prime' ? 'q + 1' : q.i;
    return proofSection('Question', 'Use the pumping lemma to prove that ' + language + ' is not regular.') + proofSection('1. Assume regularity', 'Suppose L is regular. By the pumping lemma there is a length p ≥ 1. Every s ∈ L with |s| ≥ p must admit at least one split s = xyz such that', formulaBlock('|xy| ≤ p, &nbsp; |y| ≥ 1, &nbsp; xy<sup>r</sup>z ∈ L for all integers r ≥ 0.')) + proofSection('2. Choose an accepted string', why, formulaBlock('s = ' + (q.id === 'prime' ? 'a<sup>q</sup>' : q.word) + ' ∈ L, &nbsp; |s| = ' + len + ' ≥ p.')) + proofSection('3. Consider every legal split', 'Take any decomposition s = xyz satisfying |xy| ≤ p and |y| ≥ 1. The first p symbols are all ' + c + '. Neither x nor y can extend beyond this prefix. Thus, for some integers h and t,', formulaBlock('x = ' + c + '<sup>h</sup>, &nbsp; y = ' + c + '<sup>t</sup>, &nbsp; h ≥ 0, &nbsp; t ≥ 1, &nbsp; h + t ≤ p.'), 'Everything after y is z. Wherever y starts, it lies entirely inside the first block.') + proofSection('4. Pump y and check the rule', 'Choose r = ' + i + '. ' + (i === 0 ? 'Taking no copies deletes t symbols.' : i === 2 ? 'A second copy contributes t more zeros.' : 'The number of extra copies is q.'), formulaBlock('xy<sup>' + i + '</sup>z = ' + out + ' ∉ L'), violation) + proofSection('5. Conclude by contradiction', 'For every legal choice of x, y and z, this value of r produces a string outside L. There is no split satisfying the third condition of the lemma. This contradicts our assumption. <b>Therefore L is not regular.</b>') + proofSection('Illustration only · p = 3', formulaBlock(s + ' &nbsp; → &nbsp; ' + split + ' &nbsp; → &nbsp; ' + result), comment + ' This one example shows the change. The argument with arbitrary h and t proves the result.');
  }
  function kleeneProof(q) {
    if (q === kleeneTheorems[0]) return proofSection('Statement', 'Every language accepted by a finite automaton can be described by a regular expression. This is the FA to RE direction of Kleene’s theorem.') + proofSection('1. Define the paths', 'Take a DFA M = (Q, Σ, δ, qₛ, F) with states numbered 1 to n. Let Rᵏᵢⱼ denote an expression for strings taking state i to state j whose intermediate states are drawn from {1, …, k}. Only the middle states are restricted. The endpoints may be any states.') + proofSection('2. Base case · k = 0', 'No intermediate state is allowed. Take the union of all direct labels from i to j. When i = j include ε, since we can stay there without reading a symbol. If there is no choice, use ∅. This gives a regular expression for every ordered pair.', formulaBlock('Example with a loop on 1 and a direct 0 to state 2<br>R⁰₁₁ = ε + 1 &nbsp; &nbsp; R⁰₁₂ = 0')) + proofSection('3. Induction step', 'Assume expressions exist for all pairs with intermediate states up to k − 1. Allow state k as well. There are two cases.', '<ol><li><b>Avoid k in the middle.</b> Use the old expression Rᵏ⁻¹ᵢⱼ.</li><li><b>Visit k in the middle.</b> Split at the first and last such visits. Travel from i to k, take zero or more trips from k back to k and then travel from k to j. Between consecutive visits, only states numbered below k are allowed.</li></ol>', formulaBlock('Rᵏᵢⱼ = Rᵏ⁻¹ᵢⱼ + Rᵏ⁻¹ᵢₖ (Rᵏ⁻¹ₖₖ)* Rᵏ⁻¹ₖⱼ'), 'The + takes either case. Concatenation keeps the order. The star permits any number of return trips. Conversely every string constructed on the right describes an allowed path. Hence the two sides represent exactly the same set.') + proofSection('4. Obtain the language of the machine', 'After round n, every state is allowed as an intermediate state. Read row s for the start and take the union over every final column f.', formulaBlock('R = ⋃<sub>f ∈ F</sub> R<sup>n</sup><sub>s,f</sub>'), 'If there are no final states, use ∅. Every term describes exactly paths from the start to a final state. Thus L(R) = L(M). For a nondeterministic machine one may first form its equivalent DFA. Hence the result holds for every finite automaton.');
    return proofSection('Statement', 'For every regular expression R over Σ there exists a finite automaton M such that L(M) = L(R). We prove this direction of Kleene’s theorem by structural induction.') + proofSection('1. Basic expressions', 'Build an ε-NFA with a single start and a single finish for each base expression.', '<ol><li><b>∅</b> Keep the start and finish separate with no path between them. No word is accepted.</li><li><b>ε</b> Connect the start to the finish by ε. Only the empty word is accepted.</li><li><b>a ∈ Σ</b> Connect the start to the finish by an arrow labelled a. Exactly the word a is accepted.</li></ol>') + proofSection('2. Induction hypothesis', 'Assume expressions A and B have correct machines with disjoint states. In each of the following constructions use a fresh start S and a fresh final F. Only F is marked final. Added connections are ε moves unless stated otherwise.') + proofSection('3. Union · A + B', formulaBlock('S → start of A … end of A → F<br>S → start of B … end of B → F'), 'Choose either machine at S, then connect each old finish to F. A successful path reads a word of A or a word of B. Every such word has a path. Thus the language is L(A) ∪ L(B).') + proofSection('4. Concatenation · AB', formulaBlock('S → start of A … end of A → start of B … end of B → F'), 'Run A first and B second. Every accepted word splits into a word of A followed by a word of B. Conversely any such pair gives an accepting run. The language is L(A)L(B).') + proofSection('5. Kleene star · A*', formulaBlock('S → F &nbsp; or &nbsp; S → start of A … end of A → F<br>end of A → start of A'), 'The direct edge accepts ε. The return edge permits another complete trip through A. Consequently exactly zero or more concatenated words from L(A) are accepted.') + proofSection('6. Conclusion', 'The basic cases and all three operators have machines. Every RE is built from these cases, so structural induction gives an ε-NFA for every RE. Using ε-closures and subset construction yields an equivalent DFA. Hence every language denoted by an RE is regular.');
  }
  function examAnswer(q) {
    return q === pumpingTheorem ? pumpingProof() : q.make ? applicationProof(q) : kleeneProof(q);
  }
  let copies = 0;
  function exampleDFA(step) {
    const read = step <= 1 ? 0 : step === 2 ? 1 : step === 3 ? 2 : 3;
    const odd = read === 1;
    const col = n => n === read ? 'var(--accent)' : 'var(--sub)';
    const route = ['M153 105 Q250 10 347 105', 'M347 146 Q250 241 153 146', 'M77 100 C-3 5 15 229 77 151'];
    const arrow = (d, n, label, x, y) => `<path d="${d}" stroke="${col(n)}" stroke-width="${n === read ? 4 : 2.5}" marker-end="url(#exHead12)"/><text x="${x}" y="${y}" fill="${col(n)}">${label}</text>${n === read && !reduced() ? `<circle r="7" fill="var(--accent)"><animateMotion dur=".93s" path="${d}" fill="freeze"/></circle>` : ''}`;
    return `<div class="even12"><small>Accept an even number of a’s</small><div class="tape12">${[...'aab'].map((v, i) => `<span class="${i < read ? 'used12' : ''}">${v}</span>`).join('')}</div><svg viewBox="0 0 500 222" aria-label="Even and odd states. Every a switches states, and b keeps the current state."><defs><marker id="exHead12" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path fill="var(--sub)" d="M0 0L10 5 0 10Z"/></marker></defs><g fill="none" font-size="24" text-anchor="middle" font-weight="600"><path d="M115 17V79" stroke="var(--sub)" stroke-width="3" marker-end="url(#exHead12)"/>${arrow(route[0], 1, 'a', 250, 43)}${arrow(route[1], 2, 'a', 250, 217)}${arrow(route[2], 3, 'b', 27, 60)}${arrow('M423 100 C503 5 485 229 423 151', 5, 'b', 469, 60)}<circle cx="115" cy="125" r="41" stroke="var(--yes)" stroke-width="3" fill="${odd ? 'var(--sheet)' : 'var(--good)'}"/><circle cx="115" cy="125" r="34" stroke="var(--yes)" stroke-width="2"/><circle cx="385" cy="125" r="41" stroke="var(--accent)" stroke-width="3" fill="${odd ? 'var(--tint)' : 'var(--sheet)'}"/><text x="115" y="133" fill="var(--yes)">E</text><text x="385" y="133" fill="var(--accent)">O</text></g></svg><div class="visits12">${['E', 'O', 'E', 'E'].slice(0, read + 1).map((s, i) => `<span class="${i === read ? 'here12' : ''}"><small>${i ? 'After ' + i : 'Start'}</small><b>${s}</b></span>`).join('')}</div></div>`;
  }
  function repeatButtons() {
    return `<div class="buttons12">${[0, 1, 2, 3].map(i => `<button aria-pressed="${copies === i}" data-copy="${i}">i = ${i}</button>`).join('')}</div>`;
  }
  function drawTheorem(f) {
    const s = conversionIndex,
      host = $('drawing9');
    text('view9', s < 8 ? 'See the idea' : 'General proof');
    text('key9', s < 8 ? 'Two-state example' : 'Any number of states');
    text('phase9', f.tag);
    let html = '';
    if (s === 0) html = '<div class="chain11"><div>Only a few states</div><div>Many letters to read</div><div>A state must repeat</div><div>A part we can skip or repeat</div></div>';else if (s < 5) html = exampleDFA(s);else if (s === 5) html = `<div class="lab11"><small>Two cuts · three parts</small><div class="split12"><span>x<b>ε</b>Before</span><span>y<b>aa</b>Round trip</span><span>z<b>b</b>After</span></div>${proofDiagram('tipPath12-stage').replace('>q₀<', '>E<').replace('>q<', '>E<').replace('>f<', '>E<').replace('>x<', '>ε<').replace('>y<', '>aa<').replace('>z<', '>b<')}<p>All three visits labelled E are the same state.</p></div>`;else if (s === 6) html = `<div class="lab11"><small>How many copies of y = aa?</small>${repeatButtons()}${wordChips('aa'.repeat(copies) + 'b', 0, 2 * copies)}<strong>${2 * copies} a’s · Even · Accepted</strong><div class="trail12">E${' → O → E'.repeat(copies)} → E</div><p>${copies === 0 ? 'Delete aa. Only b remains.' : copies === 1 ? 'One copy gives the original word.' : 'Every extra aa adds two a’s. The count stays even.'}</p></div>`;else if (s === 7) html = `<div class="lab11"><small>Same word · two different cuts</small><div class="compare12">x = ε, y = a, z = ab${wordChips('aab', 0, 1)}<b class="bad12">Delete y → ab → odd → rejected</b></div><div class="compare12">x = ε, y = aa, z = b${wordChips('aab', 0, 2)}<b class="yes12">Delete y → b → even → accepted</b></div></div>`;else if (s === 8) html = '<div class="lab11"><small>Example with p = 3 states</small><div class="visits12"><span class="here12"><small>Start</small>A</span><span><small>1</small>B</span><span><small>2</small>C</span><span class="here12"><small>3</small>A</span></div><b>4 visits, only 3 different states</b><p>Here A repeats. In another machine, a different state might repeat sooner.</p></div>';else if (s < 12) html = `<div class="lab11">${proofDiagram('tipPath12-stage')}<div class="split12"><span>x<b>j</b>symbols</span><span>y<b>k − j</b>symbols</span><span>z<b>m − k</b>symbols</span></div><p>0 ≤ j &lt; k ≤ p ≤ m &nbsp; · &nbsp; m = |w|</p></div>`;else if (s === 12) html = '<div class="chain11"><div>y has at least one letter</div><div>xy fits within the first p letters</div><div>Every number of copies of y works</div></div>';else html = '<div class="chain11"><div>The lemma gives p</div><div>You choose a long word</div><div>Allow every legal split</div><div>Choose a repeat count that breaks it</div></div>';
    host.innerHTML = html;
    for (const b of host.querySelectorAll('[data-copy]')) b.onclick = () => {
      copies = +b.dataset.copy;
      seekConversion(6);
    };
    motion(host.firstElementChild, {
      opacity: 0,
      transform: 'translateY(5px)'
    }, 0, 240);
  }
  function showSplits(q, force = false) {
    const i = standardExponent(q);
    const cuts = [];
    for (let x = 0; x < pumpLength; x++) for (let t = 1; t <= pumpLength - x; t++) {
      const e = pumpWord(q, pumpLength, x, t, i);
      cuts.push({
        x,
        t,
        ...e
      });
    }
    const ok = cuts.filter(e => e.ok).length;
    const summaryText = `Check every split for p = ${pumpLength} · ${cuts.length - ok} of ${cuts.length} fail at i = ${i}`;
    const box = $('cutsBox12');
    const existingSummary = box.querySelector('summary');
    if (!force && !box.open && existingSummary) {
      existingSummary.textContent = summaryText;
      return;
    }
    box.innerHTML = `<summary>${escapeHtml(summaryText)}</summary><p>Each row uses the same word. Pick a row to see where y sits. For this p we can list every split. The exam proof below covers every possible p.</p><div class="wrap12"><table><thead><tr><th>Choose</th><th>x</th><th>y</th><th>z</th><th>After pumping</th><th>In L?</th></tr></thead><tbody>${cuts.map((e, j) => `<tr><td><button data-cut="${j}" aria-pressed="${e.x === prefixLength && e.t === loopLength}">${j + 1}</button></td><td>${escapeHtml(e.a || 'ε')}</td><td>${escapeHtml(e.b)}</td><td>${escapeHtml(e.c || 'ε')}</td><td>${escapeHtml(e.u.length < 23 ? e.u : 'length ' + e.u.length)}</td><td>${e.ok ? 'Yes' : 'No'}</td></tr>`).join('')}</tbody></table></div>`;
    for (const b of box.querySelectorAll('button')) b.onclick = () => {
      const e = cuts[+b.dataset.cut];
      prefixLength = e.x;
      loopLength = e.t;
      exponent = i;
      seekConversion(4);
      $('player9').scrollIntoView({
        block: 'start'
      });
    };
  }
  $('cutsBox12').addEventListener('toggle', () => {
    if ($('cutsBox12').open && currentProof?.make) showSplits(currentProof, true);
  });
  function prepareProof(q) {
    copies = 0;
    visible('examBar12', true);
    visible('exam12', true);
    visible('work9', false);
    text('last9', 'Conclusion ↓');
    $('exam12').innerHTML = `<div class="examTop12"><div class="cap">VTU · BCS503 · Module 2</div><h2>${escapeHtml(q.title)}</h2></div>${examAnswer(q)}<div class="actions12"><button id="print12">Print answer</button><button id="up12">Back to walkthrough ↑</button>${q.make ? '<button id="th12">Study the theorem →</button>' : q === pumpingTheorem ? '<button id="th12">Apply it to aⁿbⁿ →</button>' : ''}</div>`;
    $('print12').onclick = () => {
      stopConversion();
      window.print();
    };
    $('up12').onclick = () => $('reverse').scrollIntoView({
      block: 'start'
    });
    if ($('th12')) $('th12').onclick = () => go(q.make ? 'proof-1' : 'proof-2');
    if (q.make) {
      visible('cutsBox12', true);
      $('cutsBox12').open = false;
    }
  }
  $('jumpExam12').onclick = () => {
    stopConversion();
    $('exam12').scrollIntoView({
      behavior: reduced() ? 'instant' : 'smooth',
      block: 'start'
    });
  };
  $('walk12').onclick = () => {
    stopConversion();
    copies = 0;
    seekConversion(0);
    $('player9').scrollIntoView({
      block: 'start'
    });
  };
  function explainRepetition(q, e) {
    const box = $('explainMore12');
    if (conversionIndex < 3) {
      text('explainMore12', conversionIndex === 0 ? 'The example below uses p = ' + pumpLength + ' so you can count the letters. The proof must work for any p.' : '');
      return;
    }
    const rule = 'The highlighted y has ' + e.b.length + ' symbol' + (e.b.length === 1 ? '' : 's') + '. ';
    if (conversionIndex === 3) {
      box.textContent = rule + 'Its exact starting position does not matter. Try changing |x| or |y|.';
      return;
    }
    const custom = exponent !== standardExponent(q);
    if (custom && conversionIndex === 4) {
      text('title9', 'Try ' + exponent + ' ' + (exponent === 1 ? 'copy' : 'copies') + ' of y.');
      text('desc9', exponent === 1 ? 'One copy gives the original word. Every legal split passes this case. To contradict the lemma we need a repeat count that fails.' : e.ok ? 'This choice keeps the word inside L. The lemma requires every choice to work. Try the proof value.' : 'This particular split fails. To prove the result we must break all legal splits. Use the proof value to see the general argument.');
      text('subtitle9', 'Your experiment');
      text('math9', 'i = ' + exponent + ' · ' + (e.ok ? 'Still in L' : 'Outside L'));
    }
    const size = e.u.length - e.w.length;
    box.textContent = 'With p = ' + pumpLength + ' and t = ' + loopLength + ', ' + (size === 0 ? 'the word is unchanged.' : (size < 0 ? 'we remove ' : 'we add ') + Math.abs(size) + ' symbol' + (Math.abs(size) === 1 ? '' : 's') + '.') + ' ' + (e.ok ? 'The word passes.' : 'The word fails.');
  }
  const topicNames = ['Language to RE', 'Regular Expression to FA', 'FA to RE (State Elimination Method)', 'FA to RE (Kleene Closure Method)', 'Pumping Lemma for Regular Languages'];
  const tableProblems = conversionProblems.filter(q => q.kleene);
  const problemGroups = [[], [], conversionProblems, [tableProblems[0], tableProblems[3], tableProblems[1], tableProblems[2], ...kleeneTheorems], pumpingProblems];
  const lessonKey = t => ['', '', 'reverse', 'closure', 'proof'][t];
  let currentProof = null,
    pumpLength = 4,
    prefixLength = 1,
    loopLength = 2,
    exponent = 0;
  function listProofs() {
    const t = topic;
    text('homeTitle', topicNames[t]);
    text('homeHint', t === 3 ? 'Build the tables, one cell at a time. Select any entry to see how it was calculated.' : 'Start with a two-state machine. Watch a loop repeat, then use the same idea to prove a language is not regular.');
    const list = $('cards'),
      tokens = $('search').value.trim().toLowerCase().split(/\s+/);
    list.replaceChildren();
    problemGroups[t].forEach((q, i) => {
      if (filter === 1 && q.ref || filter === 2 && !q.ref) return;
      const src = q.ref ? citations(q.ref) : ['Practice'];
      const m = q.links ? buildAutomaton(q) : null;
      const result = m ? q.partial ? 'R⁽⁰⁾ and R⁽¹⁾' : kleeneTables(m, eliminateStates(m).answer).answer : q.steps ? 'Statement and proof' : 'Not regular';
      const keys = [q.title, q.rule, q.ref, q.hint, ...src, result, q.word].join(' ').toLowerCase().normalize('NFKC');
      if (!tokens.every(k => keys.includes(k.normalize('NFKC')))) return;
      const b = document.createElement('button');
      b.className = 'question preview10';
      const diagram = m ? renderAutomaton(originalGraph(m), 'thumb11-' + i) : q.steps ? `<span class="chalk11">${t === 3 ? q === kleeneTheorems[0] ? 'FA → RE' : 'RE → FA' : 'x · yⁱ · z'}</span>` : `<span class="example11"><small>Example with p = 4</small>${wordChips(q.make(4), 1, 2)}<span>${q.word}</span></span>`;
      b.innerHTML = `<span class="mini10">${diagram}</span><span class="info10"><span class="id10"><span>${q.steps ? 'Theorem' : 'Problem'} · ${String(i + 1).padStart(2, '0')}</span><span>See steps →</span></span><strong>${q.title}</strong><span class="src">${src[0]}${src.length > 1 ? ' · +' + (src.length - 1) + ' more' : ''}</span>${q.rule ? '<span class="rule11">' + q.rule + '</span>' : ''}<span class="out10"><small>${m && !q.partial ? 'Final RE' : 'Answer'}</small><code>${result}</code></span>${m ? '<span class="example10">Accepted string &nbsp; <b>' + q.words[0] + '</b></span>' : ''}</span>`;
      b.onclick = () => {
        returnY = scrollY;
        go(lessonKey(t) + '-' + (i + 1));
      };
      list.append(b);
    });
    text('total', list.childElementCount + ' questions');
    if (!list.childElementCount) list.textContent = 'No matching questions. Try a shorter search.';
  }
  function wordChips(w, x, t) {
    return '<span class="chips11">' + [...w].map((v, i) => `<b class="${i >= x && i < x + t ? 'middle11' : ''}">${v}</b>`).join('') + '</span>';
  }
  function openProblem(t, i) {
    for (const key of ['examBar12', 'exam12', 'cutsBox12']) visible(key, false);
    text('explainMore12', '');
    visible('work9', true);
    halt();
    sectionWatch?.disconnect();
    const group = problemGroups[t],
      q = group[i];
    topic = t;
    currentProof = null;
    for (const id of ['learn', 'home', 'lab', 'warning9', 'wordbox9']) visible(id, false);
    for (const id of ['lessonHead', 'reverse', 'player9']) visible(id, true);
    $('select9').replaceChildren(...group.map((v, index) => new Option(String(index + 1).padStart(2, '0') + ' · ' + v.title, index)));
    $('select9').value = i;
    text('chapter11', 'Module 02  /  Experiment ' + (t + 1));
    text('title11', topicNames[t]);
    text('pin', q.title);
    text('origin', (t === 3 ? 'Kleene' : t === 4 ? 'Pumping lemma' : 'Elimination') + ' · ' + (i + 1) + ' / ' + group.length);
    $('last9').disabled = false;
    $('work9').open = false;
    $('raw9').open = false;
    text('label9', q.ref ? 'View the original question' : 'Guided example');
    showSources('source9', q.ref);
    const hasFA = !!q.links;
    for (const id of ['raw9', 'rule9', 'modes9']) visible(id, hasFA);
    $('reverse').classList.toggle('proof11', !hasFA);
    visible('pumpControls11', !!q.make);
    visible('jump11', t === 3 && hasFA);
    text('other9', i < group.length - 1 ? 'Next question →' : t === 2 ? 'Kleene closure →' : t === 3 ? 'Pumping lemma →' : 'All questions →');
    $('other9').onclick = () => go(i < group.length - 1 ? lessonKey(t) + '-' + (i + 2) : bankNames[Math.min(4, t + 1)]);
    if (hasFA) {
      problemIndex = conversionProblems.indexOf(q);
      $('choice9').replaceChildren();
      $('modes9').children[1].hidden = !q.kleene;
      $('modes9').children[0].hidden = t === 3;
      $('modes9').children[1].textContent = t === 3 ? 'Step by step' : 'Kleene’s method';
      $('word9').value = q.words[0];
      $('trials9').replaceChildren();
      q.words.forEach(w => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = w || epsilon;
        b.onclick = () => {
          $('word9').value = w;
          switchMethod(2, true);
        };
        $('trials9').append(b);
      });
      prepareCalculation();
    } else {
      currentProof = q;
      conversionMode = 3;
      text('last9', 'Conclusion ↓');
      pumpLength = 4;
      prefixLength = 1;
      loopLength = 2;
      exponent = standardExponent(q);
      conversionSteps = proofFrames(q);
      prepareProof(q);
      seekConversion(0);
    }
    scrollTop();
  }
  function standardExponent(q) {
    return q.id === 'prime' ? nextPrime(pumpLength) + 1 : q.i || 0;
  }
  function drawProof(f) {
    text('explainMore12', '');
    const q = currentProof;
    $('player9').classList.remove('tableView9');
    for (const id of ['arrows10', 'pieces9', 'legend9', 'matrix9', 'verdict9', 'details11']) $(id).replaceChildren();
    $('view9').disabled = true;
    $('view9').setAttribute('aria-pressed', 'false');
    text('view9', q.make ? 'Try a split' : 'Follow the proof');
    text('key9', q.make ? 'Example · p = ' + pumpLength : 'Step ' + (conversionIndex + 1));
    text('title9', f.title);
    text('phase9', f.tag);
    text('desc9', f.desc);
    visible('try9', false);
    visible('result9', true);
    text('math9', f.formula);
    text('subtitle9', f.caption);
    if (q === pumpingTheorem) return drawTheorem(f);
    if (q.steps) {
      $('drawing9').innerHTML = '<div class="chain11">' + f.lines.map((s, i) => `<div>${s}</div>`).join('') + '</div>';
      Array.from($('drawing9').querySelectorAll('.chain11 div')).forEach((node, i) => motion(node, {
        opacity: 0,
        transform: 'translateY(9px)'
      }, 140 * i));
      return;
    }
    if (conversionIndex >= 5) exponent = standardExponent(q);
    showSplits(q);
    const ex = pumpWord(q, pumpLength, prefixLength, loopLength, exponent);
    const {
      w,
      a,
      b,
      c,
      u,
      ok
    } = ex;
    explainRepetition(q, ex);
    const split = conversionIndex >= 3,
      pumped = conversionIndex >= 4;
    const counts = s => [...new Set(w)].map(v => symbolCount(s, v) + ' × ' + v).join('  ·  ');
    const choices = [...new Set([0, 1, 2, standardExponent(q)])];
    const compare = choices.map(i => {
      const v = pumpWord(q, pumpLength, prefixLength, loopLength, i);
      return '<button class="case11" data-count="' + i + '" aria-pressed="' + (exponent === i) + '"><b>i = ' + i + '</b><span>' + (['Skip y', 'Keep y', 'Repeat y'][i] || 'Proof value') + '</span><em>' + (v.ok ? 'In L' : 'Outside L') + '</em></button>';
    }).join('');
    const info = q.id === 'prime' ? 'q = ' + w.length + ' · ' : '';
    const panel = `<div class="lab11"><p>${q.rule}</p><small>${info}Original · ${counts(w)}</small>${wordChips(w, split ? a.length : 0, split ? b.length : 0)}${split ? `<div class="split11"><span>x = ${a || 'ε'}</span><span>y = ${b}</span><span>z = ${c || 'ε'}</span></div><p>|xy| = ${a.length + b.length} ≤ ${pumpLength} &nbsp; · &nbsp; |y| = ${b.length} ≥ 1</p>` : ''}${pumped ? `<div class="change11"><div class="cases11">${compare}</div><small>${exponent} copies of y · ${counts(u)}</small>${wordChips(u, a.length, b.length * exponent)}<b class="${ok ? 'yes11' : 'no11'}">${ok ? 'Still in L' : 'Outside L'} · length ${u.length}</b><p>${exponent === standardExponent(q) ? 'This example uses the proof’s value of i.' : ok ? 'This choice works. Try the proof’s value of i to break the rule.' : 'This choice also breaks the rule.'}</p></div>` : ''}</div>`;
    $('drawing9').innerHTML = panel;
    for (const b of $('drawing9').querySelectorAll('.case11')) b.onclick = () => {
      exponent = +b.dataset.count;
      seekConversion(4);
    };
    if (pumped) {
      const nodes = $('drawing9').querySelectorAll('.change11 .middle11');
      nodes.forEach((node, i) => motion(node, {
        opacity: 0,
        transform: 'translateY(-8px)'
      }, Math.min(i * 48, 500), 240));
    }
    motion($('drawing9').querySelector('.change11') || $('drawing9').firstChild, {
      opacity: 0,
      transform: 'translateY(6px)'
    });
    for (const [id, v, min, max] of [['length11', pumpLength, 2, 7], ['left11', prefixLength, 0, pumpLength - 1], ['size11', loopLength, 1, pumpLength - prefixLength], ['power11', exponent, 0, Math.max(3, standardExponent(q))]]) {
      const el = $(id);
      el.min = min;
      el.max = max;
      el.value = v;
      text(id + 'out', v);
    }
    text('standard11', 'Use proof value · i = ' + standardExponent(q));
  }
  for (const id of ['length11', 'left11', 'size11', 'power11']) $(id).oninput = e => {
    if (!currentProof?.make) return;
    const v = Number(e.target.value);
    if (id === 'length11') pumpLength = v;
    if (id === 'left11') prefixLength = v;
    if (id === 'size11') loopLength = v;
    prefixLength = Math.min(prefixLength, pumpLength - 1);
    loopLength = Math.min(loopLength, pumpLength - prefixLength);
    exponent = id === 'power11' ? v : standardExponent(currentProof);
    seekConversion(4);
  };
  $('standard11').onclick = () => {
    exponent = standardExponent(currentProof);
    seekConversion(4);
  };
  function explainCell(f) {
    const box = $('details11');
    box.replaceChildren();
    visible('jump11', conversionMode === 1);
    if (conversionMode !== 1) return;
    const jump = $('jump11');
    if (jump.options.length !== conversionSteps.length || jump.dataset.question !== String(problemIndex)) {
      jump.dataset.question = problemIndex;
      jump.replaceChildren(...conversionSteps.map((s, index) => new Option(index + 1 + ' · ' + s.tag + ' · ' + s.title, index)));
    }
    jump.value = conversionIndex;
    if (f.math) {
      const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
      const SUB = '₀₁₂₃₄₅₆₇₈₉';
      const toSup = n => String(n).split('').map(d => SUP[Number(d)] ?? d).join('');
      const toSub = n => String(n).split('').map(d => SUB[Number(d)] ?? d).join('');
      const [ci = 0, cj = 0, ck = 0] = f.cell || [];
      const prev = 'R⁽' + toSup(ck) + '⁾';
      const termLabels = [
        prev + toSub(ci + 1) + toSub(cj + 1),
        prev + toSub(ci + 1) + toSub(ck + 1),
        '(' + prev + toSub(ck + 1) + toSub(ck + 1) + ')*',
        prev + toSub(ck + 1) + toSub(cj + 1)
      ];
      const parts = f.values.map((v, i) => '<span>' + escapeHtml(termLabels[i]) + '<b>' + escapeHtml(v) + '</b></span>').join('');
      box.innerHTML = '<div class="four11">' + parts + '</div>' + f.math.map((v, i) => `<div><small>${['Formula', 'Substitute', 'Combine'][i]}</small><code>${escapeHtml(v)}</code></div>`).join('') + '<p>' + escapeHtml(f.why) + '</p>';
    }
    if (f.grid) {
      const round = ['R⁽⁰⁾', 'R⁽¹⁾', 'R⁽²⁾', 'R⁽³⁾'].indexOf(f.gridLabel);
      $('matrix9').querySelectorAll('tbody tr').forEach((row, i) => row.querySelectorAll('td').forEach((td, j) => {
        const idx = conversionSteps.findIndex(x => x.entry?.join() === [round, i, j].join());
        if (idx < 0) return;
        const b = document.createElement('button');
        b.textContent = td.textContent;
        b.title = 'Explain row ' + (i + 1) + ', column ' + (j + 1) + ' in ' + f.gridLabel;
        b.onclick = () => seekConversion(idx);
        td.replaceChildren(b);
      }));
    }
  }
  $('jump11').onchange = e => seekConversion(+e.target.value);
  $('select9').onchange = e => go(lessonKey(topic) + '-' + (+e.target.value + 1));
  // Native option menus don't expose hovered rows. Keep the native picker on
  // touch devices, for keyboard entry, and when there isn't room for a diagram.
  const picker = $('select9');
  const popup = $('questionPopup');
  const options = $('questionOptions');
  const preview = $('questionPreview');
  const closePicker = () => {
    if (popup.matches(':popover-open')) popup.hidePopover();
  };
  if (popup.showPopover && (initialTopic === 2 || initialTopic === 3)) {
    const gap = 12;
    let active = -1;
    function highlight(index, keyboard = false) {
      const row = options.children[index];
      if (!row) return;
      options.children[active]?.classList.remove('hovered');
      active = index;
      row.classList.add('hovered');
      options.setAttribute('aria-activedescendant', row.id);
      if (keyboard) row.scrollIntoView({ block: 'nearest' });
      const question = problemGroups[topic][index];
      preview.hidden = !question.links;
      if (preview.hidden) return;
      preview.firstElementChild.textContent = row.textContent;
      const graph = originalGraph(buildAutomaton(question));
      preview.lastElementChild.innerHTML = renderAutomaton(graph, 'preview9');
      const y = row.getBoundingClientRect().top - 6;
      preview.style.top = Math.max(gap, Math.min(y, innerHeight - preview.offsetHeight - gap)) + 'px';
    }
    function choose(index) {
      closePicker();
      picker.focus({ preventScroll: true });
      if (index === picker.selectedIndex) return;
      picker.selectedIndex = index;
      picker.dispatchEvent(new Event('change', { bubbles: true }));
    }
    picker.addEventListener('mousedown', e => {
      if (e.button !== 0 || !matchMedia('(hover: hover)').matches || e.sourceCapabilities?.firesTouchEvents) return;
      const box = picker.getBoundingClientRect();
      const left = box.left - 2 * gap;
      const right = innerWidth - box.right - 2 * gap;
      const width = Math.min(390, Math.max(left, right));
      if (width < 255) return;
      e.preventDefault();
      active = -1;
      preview.hidden = true;
      preview.style.width = width + 'px';
      preview.style.left = (left >= width ? box.left - width - gap : box.right + gap) + 'px';
      options.replaceChildren(...Array.from(picker.options, (item, i) => {
        const row = document.createElement('div');
        row.textContent = item.text;
        row.id = 'questionOption' + i;
        row.setAttribute('role', 'option');
        row.setAttribute('aria-selected', String(item.selected));
        row.onmouseenter = () => highlight(i);
        row.onclick = () => choose(i);
        return row;
      }));
      const below = innerHeight - box.bottom;
      const above = box.top;
      const up = below < picker.length * 36 && above > below;
      popup.style.left = box.left + 'px';
      popup.style.width = box.width + 'px';
      options.style.maxHeight = Math.max(80, (up ? above : below) - gap) + 'px';
      popup.showPopover();
      popup.style.top = (up ? box.top - popup.offsetHeight : box.bottom) + 'px';
      options.focus({ preventScroll: true });
      options.scrollTop = 0;
      if (picker.selectedIndex >= 0 && options.children[picker.selectedIndex]) {
        options.children[picker.selectedIndex].classList.add('hovered');
        active = picker.selectedIndex;
        options.setAttribute('aria-activedescendant', options.children[active].id);
      }
    }, { signal });
    options.onmouseleave = () => { preview.hidden = true; };
    options.onscroll = () => {
      if (!preview.hidden) highlight(active);
    };
    options.onkeydown = e => {
      e.stopPropagation();
      if (e.key === 'Tab' || e.key === 'Escape') {
        closePicker();
        picker.focus({ preventScroll: true });
        return;
      }
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        choose(active);
        return;
      }
      const index = { ArrowUp: active - 1, ArrowDown: active + 1, Home: 0, End: picker.length - 1 }[e.key];
      if (index !== undefined) {
        e.preventDefault();
        highlight(index, true);
      }
    };
    window.addEventListener('resize', closePicker, { signal });
    window.addEventListener('scroll', closePicker, { signal });
    window.addEventListener('hashchange', closePicker, { signal });
  }
  const surface = root;
  function switchTheme(dark) {
    surface.dataset.theme = dark ? 'night' : 'day';
    const label = dark ? 'Switch to day mode' : 'Switch to night mode';
    $('theme11').title = label;
    $('theme11').setAttribute('aria-label', label);
    try {
      localStorage.setItem('automataTheme', surface.dataset.theme);
    } catch {}
  }
  try {
    switchTheme(localStorage.getItem('automataTheme') === 'night');
  } catch {
    switchTheme(false);
  }
  $('theme11').onclick = () => {
    const night = surface.dataset.theme !== 'night';
    switchTheme(night);
    if (!reduced()) {
      const r = $('theme11').getBoundingClientRect(),
        b = root.getBoundingClientRect();
      const center = r.left + r.width / 2 - b.left + 'px ' + (r.top + r.height / 2 - b.top) + 'px';
      root.animate([{
        clipPath: 'circle(25px at ' + center + ')'
      }, {
        clipPath: 'circle(150% at ' + center + ')'
      }], {
        duration: 480,
        easing: 'ease-out'
      });
    }
  };
  let attachments = [],
    attachmentIndex = 0,
    dragDepth = 0;
  function previewFile(i) {
    attachmentIndex = i;
    clearFile();
    $('files11').replaceChildren();
    visible('files11', attachments.length > 1);
    if (!attachments.length) return;
    attachments.forEach(({
      name
    }, idx) => $('files11').add(new Option(idx + 1 + ' · ' + name, idx)));
    $('files11').value = i;
    const file = attachments[i];
    text('fileName', file.name);
    if (file.kind === 'image') {
      $('picture').src = fileURL = URL.createObjectURL(file.f);
      visible('picture', true);
    } else if (file.kind === 'pdf') {
      $('pdfLink').href = fileURL = URL.createObjectURL(new Blob([file.f], { type: 'application/pdf' }));
      visible('pdfLink', true);
    } else text('fileContent', file.content);
    visible('attachment', true);
  }
  $('files11').onchange = e => previewFile(+e.target.value);
  $('removeFile').onclick = () => {
    attachments.splice(attachmentIndex, 1);
    previewFile(Math.max(0, attachmentIndex - 1));
  };
  async function addFiles(input) {
    const before = attachments.length,
      errors = [];
    for (const f of input) {
      try {
        if (f.size > 33554432) throw Error('File exceeds 32 MB.');
        const kind = ['image/png', 'image/jpeg', 'image/webp'].includes(f.type) ? 'image' : f.type === 'application/pdf' ? 'pdf' : /\.(md|txt)$/i.test(f.name) ? 'text' : '';
        if (!kind) throw Error('Use PNG, JPG, WebP, PDF, TXT or MD.');
        if (kind === 'text' && f.size > 200000) throw Error('Text files must be under 200 KB.');
        if (kind === 'image') {
          const tmp = URL.createObjectURL(f),
            im = new Image();
          try {
            im.src = tmp;
            await im.decode();
          } catch {
            throw Error('Cannot read this image.');
          } finally {
            URL.revokeObjectURL(tmp);
          }
        }
        if (kind === 'pdf') {
          const header = new Uint8Array(await f.slice(0, 5).arrayBuffer());
          const isPdf = header.length === 5 && header[0] === 0x25 && header[1] === 0x50 && header[2] === 0x44 && header[3] === 0x46 && header[4] === 0x2d;
          if (!isPdf) throw Error('Cannot read this PDF.');
        }
        attachments.push({
          name: f.name,
          kind,
          f,
          content: kind === 'text' ? await f.text() : ''
        });
      } catch (err) {
        errors.push(f.name + ' — ' + err.message);
      }
    }
    if (signal.aborted) return;
    if (attachments.length > before) {
      if ($('home').hidden) {
        go(bankNames[topic]);
        returnY = 0;
      }
      previewFile(before);
      clearTimeout(task);
      task = window.setTimeout(() => $('attachment').scrollIntoView({
        block: 'nearest',
        behavior: reduced() ? 'instant' : 'smooth'
      }), 70);
    }
    text('fileError', errors.join(' · '));
    if (errors.length) {
      if (!$('uploadDialog').open) $('uploadDialog').showModal();
    } else $('uploadDialog').close();
  }
  for (const id of ['imageFile', 'docFile']) $(id).onchange = e => {
    const files = Array.from(e.target.files);
    e.target.value = '';
    addFiles(files);
  };
  $('drop11').onclick = () => $('any11').click();
  $('any11').onchange = e => {
    const files = Array.from(e.target.files);
    e.target.value = '';
    addFiles(files);
  };
  function isFileDrop(e) {
    return Array.from(e.dataTransfer?.types || []).includes('Files');
  }
  function clearDrop() {
    dragDepth = 0;
    surface.classList.remove('drag11');
  }
  document.addEventListener('dragenter', e => {
    if (active && isFileDrop(e)) {
      e.preventDefault();
      dragDepth++;
      surface.classList.add('drag11');
    }
  }, {
    signal
  });
  document.addEventListener('dragleave', () => {
    if (!active) return;
    if (--dragDepth <= 0) clearDrop();
  }, {
    signal
  });
  document.addEventListener('dragover', e => {
    if (active && isFileDrop(e)) {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'copy';
    }
  }, {
    signal
  });
  document.addEventListener('drop', e => {
    if (!active || !isFileDrop(e)) return;
    e.preventDefault();
    clearDrop();
    if ($('sourceScan').open) $('sourceScan').close();
    addFiles(Array.from(e.dataTransfer.files));
  }, {
    signal
  });
  window.addEventListener('dragend', clearDrop, {
    signal
  });
  window.addEventListener('blur', clearDrop, {
    signal
  });
  route();
  return {
    seek,
    toggle,
    setActive(next) {
      active = Boolean(next);
      if (!active) {
        halt();
        clearDrop();
        closePicker();
      }
    },
    destroy() {
      events.abort();
      pause();
      clearTimeout(timer);
      clearTimeout(task);
      sizePin.disconnect();
      sectionWatch?.disconnect();
      clearFile();
      shadow.replaceChildren();
    }
  };
}
