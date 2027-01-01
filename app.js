// The address of your deployed Apps Script web app (see "Set it up" in the README).
const APPS_SCRIPT_WEB_APP_URL = 'https://script.google.com/macros/s/AKfycbzZ8INKCb6gKecHVel0pl-qXnmFWBtNjYV2jAzufkuteVUZsjA24IKK51bVTVoOUXBy/exec';

const $ = (id) => document.getElementById(id);
const scene = $('scene');
const lamp = $('lamp');
const log = $('log');
const prompt = $('prompt');
const starters = $('starters');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
let turns = [];

/* ---------- Smoke ---------- */
const canvas = $('smoke');
const ink = canvas.getContext('2d');
const COLORS = ['255,143,199', '255,255,255', '186,160,255', '53,211,201'];
let puffs = [];
let running = false;

function resize() {
    const ratio = Math.min(devicePixelRatio, 2);
    canvas.width = innerWidth * ratio;
    canvas.height = innerHeight * ratio;
    ink.setTransform(ratio, 0, 0, ratio, 0, 0);
}
addEventListener('resize', resize);
resize();

/** Smoke leaves from the tip of the lamp's spout. */
function smoke(count) {
    if (calm.matches) return;
    const box = scene.getScreenCTM();
    const x = box.a * 95 + box.e;
    const y = box.d * 446 + box.f;
    for (let i = 0; i < count && puffs.length < 180; i++) {
        puffs.push({
            x, y, r: 5 + Math.random() * 9, life: 1,
            vx: 0.5 + Math.random() * 1.8, vy: -1.2 - Math.random() * 2.2,
            spin: Math.random() * 7, color: COLORS[Math.floor(Math.random() * COLORS.length)]
        });
    }
    if (!running) { running = true; requestAnimationFrame(drift); }
}

function drift() {
    ink.clearRect(0, 0, innerWidth, innerHeight);
    puffs = puffs.filter((p) => (p.life -= 0.011) > 0);
    for (const p of puffs) {
        p.spin += 0.06;
        p.x += p.vx + Math.sin(p.spin) * 1.3;
        p.y += p.vy;
        p.r += 0.5;
        const shade = ink.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
        shade.addColorStop(0, `rgba(${p.color},${p.life * 0.5})`);
        shade.addColorStop(1, `rgba(${p.color},0)`);
        ink.fillStyle = shade;
        ink.beginPath();
        ink.arc(p.x, p.y, p.r, 0, 7);
        ink.fill();
    }
    running = puffs.length > 0;
    if (running) requestAnimationFrame(drift);
}

/* ---------- Lamp and genie ---------- */
let rubbed = 0;
function appear() {
    if (scene.classList.contains('out')) return;
    smoke(70);
    scene.classList.add('out');
}
lamp.addEventListener('pointermove', () => {
    rubbed += 1;
    lamp.classList.add('rub');
    clearTimeout(lamp.timer);
    lamp.timer = setTimeout(() => lamp.classList.remove('rub'), 200);
    if (rubbed % 3 === 0) smoke(2);
    if (rubbed > 12) appear();
});
function toggleGenie() {
    if (scene.classList.contains('out') && !scene.classList.contains('thinking')) {
        scene.classList.remove('out');
        rubbed = -20;
        smoke(40);
    } else appear();
}
lamp.addEventListener('click', toggleGenie);
lamp.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); toggleGenie(); }
});
addEventListener('pointermove', ({ clientX, clientY }) => {
    const box = scene.getBoundingClientRect();
    const x = Math.max(-1, Math.min(1, (clientX - box.x - box.width / 2) / 300));
    const y = Math.max(-1, Math.min(1, (clientY - box.y - box.height / 4) / 300));
    $('pupils').style.transform = `translate(${x * 5}px, ${y * 6}px)`;
});
setTimeout(appear, 900);

/* ---------- Conversation ---------- */
function say(className, content) {
    const bubble = document.createElement('div');
    bubble.className = `said ${className}`;
    bubble.append(content);
    log.append(bubble);
    log.scrollTop = log.scrollHeight;
    return bubble;
}

/** Turns the simple Markdown Gemini sends into elements. Text is never read as HTML. */
function format(text) {
    const page = document.createDocumentFragment();
    const inline = (parent, line) => line.split(/(\*\*[^*]+\*\*|`[^`]+`)/).forEach((part) => {
        const tag = part.startsWith('**') && part.length > 4 ? 'strong' : part.startsWith('`') && part.length > 2 ? 'code' : null;
        if (!tag) return parent.append(part);
        const element = document.createElement(tag);
        element.textContent = tag === 'strong' ? part.slice(2, -2) : part.slice(1, -1);
        parent.append(element);
    });
    text.split(/```(?:\w*\n)?/).forEach((block, i) => {
        if (i % 2) {
            const pre = document.createElement('pre');
            pre.textContent = block.trimEnd();
            page.append(pre);
            return;
        }
        let list = null;
        for (const line of block.split('\n')) {
            const item = line.match(/^\s*(?:([-*])|(\d+)\.)\s+(.*)/);
            if (item) {
                const kind = item[1] ? 'UL' : 'OL';
                if (list?.tagName !== kind) {
                    list = document.createElement(kind);
                    if (item[2]) list.start = Number(item[2]);
                    page.append(list);
                }
                const li = document.createElement('li');
                inline(li, item[3]);
                list.append(li);
            } else if (line.trim()) {
                list = null;
                const heading = line.match(/^#{1,6}\s+(.*)/);
                const element = document.createElement(heading ? 'h3' : 'p');
                inline(element, heading ? heading[1] : line);
                page.append(element);
            }
        }
    });
    return page;
}

async function ask(question) {
    const body = new URLSearchParams({ prompt: question, history: JSON.stringify(turns.slice(-10)) });
    let response;
    try {
        response = await fetch(APPS_SCRIPT_WEB_APP_URL, { method: 'POST', body, signal: AbortSignal.timeout(60000) });
    } catch (error) {
        throw new Error(error.name === 'TimeoutError'
            ? 'The answer took too long. Please try again.'
            : 'The genie\'s server cannot be reached. Check your connection. If that is fine, the server is switched off.');
    }
    const data = await response.json().catch(() => {
        throw new Error('The genie\'s server is not set up yet, so there is no answer.');
    });
    if (data.error) throw new Error(data.error);
    if (!data.response) throw new Error('No answer came back. Please try again.');
    return data.response;
}

$('ask').addEventListener('submit', async (event) => {
    event.preventDefault();
    const question = prompt.value.trim();
    if (!question || $('send').disabled) return;

    starters.remove();
    $('clear').hidden = false;
    say('me', question);
    prompt.value = '';
    $('send').disabled = true;
    appear();
    scene.classList.add('thinking');
    const wait = document.createElement('div');
    wait.className = 'wait';
    wait.setAttribute('aria-label', 'The genie is thinking');
    wait.innerHTML = '<i></i><i></i><i></i>';
    const waiting = say('', wait);
    const puffing = setInterval(() => smoke(3), 160);

    try {
        const answer = await ask(question);
        turns.push({ role: 'user', text: question }, { role: 'model', text: answer });
        waiting.remove();
        const bubble = say('', format(answer));
        log.scrollTop = bubble.offsetTop - log.offsetTop - 20;
        smoke(30);
        scene.classList.add('talking');
        setTimeout(() => scene.classList.remove('talking'), Math.min(6000, answer.length * 25));
    } catch (error) {
        waiting.remove();
        say('sorry', error.message);
        prompt.value = question;
    } finally {
        clearInterval(puffing);
        scene.classList.remove('thinking');
        $('send').disabled = false;
        prompt.focus();
    }
});

prompt.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
        event.preventDefault();
        $('ask').requestSubmit();
    }
});
starters.addEventListener('click', ({ target }) => {
    if (target.tagName !== 'BUTTON') return;
    prompt.value = target.textContent;
    $('ask').requestSubmit();
});
$('clear').addEventListener('click', () => {
    turns = [];
    log.replaceChildren(starters);
    $('clear').hidden = true;
    prompt.focus();
});
