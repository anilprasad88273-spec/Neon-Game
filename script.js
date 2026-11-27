
'use strict';

// ========================================
// NEON WILDLIFE V5.0
// ========================================

const $ = id => document.getElementById(id);

// CORRECT IMAGE FOLDER

const ASSETS = './assets/';

// ALL 22 ANIMALS

const animals = [
    'lion',
    'elephant',
    'tiger',
    'deer',
    'wolf',
    'fox',
    'panda',
    'rabbit',
    'bear',
    'giraffe',
    'zebra',
    'monkey',
    'leopard',
    'rhino',
    'hippopotamus',
    'buffalo',
    'eagle',
    'owl',
    'peacock',
    'kangaroo',
    'snow-leopard',
    'polar-bear'
];

// LEVEL CONFIGURATION

const levels = {

    1: {
        pairs: 6,
        cols: 4,
        rows: 3
    },

    2: {
        pairs: 8,
        cols: 4,
        rows: 4
    },

    3: {
        pairs: 10,
        cols: 5,
        rows: 4
    }

};

// GAME VARIABLES

let level = 1;

let first = null;
let locked = false;

let moves = 0;
let score = 0;
let combo = 0;
let matched = 0;

let start = 0;
let timer;
let pending;
let audio;
let muted = false;
let confetti;

const records = {};

// ========================================
// SHUFFLE CARDS
// ========================================

function shuffle(list) {

    const a = [...list];

    for (let i = a.length - 1; i > 0; i--) {

        const j = Math.floor(
            Math.random() * (i + 1)
        );

        [a[i], a[j]] = [a[j], a[i]];

    }

    return a;

}

// ========================================
// GAME TIMER
// ========================================

function timeText(s) {

    return String(
        Math.floor(s / 60)
    ).padStart(2, '0') +

    ':' +

    String(s % 60).padStart(2, '0');

}

function elapsed() {

    return start
        ? Math.floor((Date.now() - start) / 1000)
        : 0;

}

function clock() {

    $('time').textContent =
        timeText(elapsed());

}

// ========================================
// SOUND EFFECTS
// ========================================

function sound(type) {

    if (muted) return;

    try {

        const Audio =
            window.AudioContext ||
            window.webkitAudioContext;

        if (!Audio) return;

        audio ||= new Audio();

        audio.resume().catch(() => {});

        const notes = type === 'win'
            ? [523, 659, 784, 1047]
            : type === 'match'
            ? [523, 784]
            : [300];

        notes.forEach((f, i) => {

            const o = audio.createOscillator();

            const g = audio.createGain();

            const t =
                audio.currentTime + i * .12;

            o.frequency.value = f;

            g.gain.setValueAtTime(.001, t);

            g.gain.exponentialRampToValueAtTime(
                .08, t + .02
            );

            g.gain.exponentialRampToValueAtTime(
                .001, t + .18
            );

            o.connect(g);

            g.connect(audio.destination);

            o.start(t);

            o.stop(t + .2);

        });

    } catch (e) {

        console.warn('Audio unavailable', e);

    }

}

// ========================================
// UPDATE STATISTICS
// ========================================

function update() {

    const total = levels[level].pairs;

    $('moves').textContent = moves;

    $('score').textContent = score;

    $('combo').textContent = '×' + combo;

    $('pairs').textContent =
        `${matched}/${total} pairs`;

    $('bar').style.width =
        `${matched / total * 100}%`;

    $('best').textContent =
        '🏆 High score: ' +
        (getScores(level)[0]?.score || 0);

}

// ========================================
// RESPONSIVE BOARD SIZE
// ========================================

function fitBoard() {

    const shell =
        document.querySelector('.board-shell');

    const { cols, rows } = levels[level];

    const gap =
        shell.clientWidth < 450 ? 6 : 10;

    const ratio = .75;

    const w = Math.max(

        1,

        Math.min(

            140,

            (
                shell.clientWidth -
                (cols - 1) * gap
            ) / cols,

            (
                shell.clientHeight -
                (rows - 1) * gap
            ) / rows * ratio

        )

    );

    const b = $('board');

    b.style.setProperty('--cols', cols);

    b.style.setProperty('--rows', rows);

    b.style.setProperty('--gap', gap + 'px');

    b.style.width =
        w * cols + (cols - 1) * gap + 'px';

    b.style.height =
        w / ratio * rows +
        (rows - 1) * gap + 'px';

}

// ========================================
// LOAD ANIMAL IMAGES
// ========================================

function face(name, side) {

    const el =
        document.createElement('span');

    el.className = 'face ' + side;

    const img = new Image();

    img.alt = '';

    img.draggable = false;

    // Missing image fallback

    img.onerror = () => {

        const fallback =
            document.createElement('span');

        fallback.className = 'fallback';

        fallback.textContent = name === 'back'
            ? '🐾'
            : name.replaceAll('-', ' ');

        img.replaceWith(fallback);

        console.warn(
            'Missing image:',
            img.src
        );

    };

    el.append(img);

    // Correct assets folder path

    img.src = ASSETS + name + '.webp';

    return el;

}

// ========================================
// CREATE MEMORY CARD
// ========================================

function makeCard(name, i) {

    const card =
        document.createElement('button');

    card.type = 'button';

    card.className = 'card';

    card.dataset.animal = name;

    card.style.setProperty('--i', i);

    card.setAttribute(
        'aria-label',
        'Hidden card ' + (i + 1)
    );

    const inner =
        document.createElement('span');

    inner.className = 'inner';

    inner.append(

        face('back', 'back'),

        face(name, 'front')

    );

    card.append(inner);

    card.onclick = () => flip(card);

    return card;

}

// ========================================
// RESET GAME
// ========================================

function reset() {

    clearInterval(timer);

    clearTimeout(pending);

    cancelAnimationFrame(confetti);

    if ($('victory').open) {

        $('victory').close();

    }

    if ($('leaderboard').open) {

        $('leaderboard').close();

    }

    first = null;

    locked = false;

    moves = score = combo = matched = start = 0;

    // Randomly select animals

    const selected = shuffle(animals)

        .slice(0, levels[level].pairs);

    // Create matching pairs

    const deck = shuffle([

        ...selected,

        ...selected

    ]);

    $('board').replaceChildren(

        ...deck.map(makeCard)

    );

    // Highlight selected level

    document.querySelectorAll('[data-level]')

        .forEach(b => {

            const active =
                Number(b.dataset.level) === level;

            b.classList.toggle(
                'active',
                active
            );

            b.setAttribute(
                'aria-pressed',
                String(active)
            );

        });

    clock();

    update();

    fitBoard();

    $('status').textContent =
        'Find the matching animals!';

}

// ========================================
// FLIP CARD
// ========================================

function flip(card) {

    if (

        locked ||

        card.classList.contains('flipped')

    ) return;

    if (!start) {

        start = Date.now();

        timer = setInterval(clock, 250);

    }

    sound('flip');

    card.classList.add('flipped');

    card.setAttribute(
        'aria-label',
        card.dataset.animal
    );

    if (!first) {

        first = card;

        $('status').textContent =
            'Choose another card.';

        return;

    }

    const a = first;

    first = null;

    locked = true;

    moves++;

    // CORRECT MATCH

    if (

        a.dataset.animal ===
        card.dataset.animal

    ) {

        matched++;

        combo++;

        score += 100 * combo;

        [a, card].forEach(c => {

            c.classList.add('matched');

            c.disabled = true;

        });

        sound('match');

        $('status').textContent =
            'Perfect match! +' + 100 * combo;

        locked = false;

        update();

        // CHECK VICTORY

        if (matched === levels[level].pairs) {

            clearInterval(timer);

            const seconds = elapsed();

            $('time').textContent =
                timeText(seconds);

            locked = true;

            pending = setTimeout(

                () => win(seconds),

                450

            );

        }

    } else {

        // WRONG MATCH

        combo = 0;

        update();

        $('status').textContent =
            'Not a match — try again.';

        pending = setTimeout(() => {

            [a, card].forEach(c => {

                c.classList.add('wrong');

            });

            pending = setTimeout(() => {

                [a, card].forEach(c => {

                    c.classList.remove(
                        'wrong',
                        'flipped'
                    );

                    c.setAttribute(

                        'aria-label',

                        'Hidden card ' +

                        (
                            Array.from(
                                $('board').children
                            ).indexOf(c) + 1
                        )

                    );

                });

                locked = false;

            }, 300);

        }, 600);

    }

}

// ========================================
// HIGH SCORE SYSTEM
// ========================================

const key = l =>
    'wildlife-top5-v1-' + levels[l].pairs;

const compare = (a, b) =>

    b.score - a.score ||

    a.moves - b.moves ||

    a.seconds - b.seconds;

// GET SAVED SCORES

function getScores(l) {

    if (records[l]) return records[l];

    let rows = [];

    try {

        const raw = JSON.parse(

            localStorage.getItem(key(l))

        );

        if (Array.isArray(raw)) {

            rows = raw;

        }

    } catch {}

    return records[l] = rows.filter(r =>

        r &&

        Number.isFinite(r.score) &&

        Number.isFinite(r.moves) &&

        Number.isFinite(r.seconds) &&

        r.score >= 0 &&

        r.moves >= levels[l].pairs &&

        r.seconds >= 0

    ).sort(compare).slice(0, 5);

}

// SAVE NEW SCORE

function saveScore(seconds) {

    const entry = {
        score,
        moves,
        seconds
    };

    const rows = [

        ...getScores(level),

        entry

    ].sort(compare).slice(0, 5);

    records[level] = rows;

    try {

        localStorage.setItem(

            key(level),

            JSON.stringify(rows)

        );

    } catch {}

    return rows.indexOf(entry) + 1;

}

// ========================================
// LEADERBOARD
// ========================================

function renderRanks() {

    const rows = getScores(

        Number($('rank-level').value)

    );

    $('rank-body').replaceChildren();

    rows.forEach((r, i) => {

        const tr =
            document.createElement('tr');

        const values = [

            ['🥇', '🥈', '🥉'][i] ||
                '#' + (i + 1),

            r.score,

            r.moves,

            timeText(r.seconds)

        ];

        values.forEach(v => {

            const td =
                document.createElement('td');

            td.textContent = v;

            tr.append(td);

        });

        $('rank-body').append(tr);

    });

    $('empty').hidden = rows.length > 0;

}

// ========================================
// VICTORY SCREEN
// ========================================

function win(seconds) {

    const n = levels[level].pairs;

    const stars =

        moves <= n * 1.5 ? 3 :

        moves <= n * 2.5 ? 2 : 1;

    $('stars').textContent =

        '★'.repeat(stars) +

        '☆'.repeat(3 - stars);

    $('result').textContent =

        `${moves} moves · ` +

        `${timeText(seconds)} · ` +

        `${score} points`;

    const rank = saveScore(seconds);

    $('record').textContent =

        rank === 1

            ? '✦ New top record!'

            : rank

            ? 'Top 5 — Rank #' + rank

            : 'Try again to improve your score!';

    $('next').hidden = level === 3;

    update();

    if ($('leaderboard').open) {

        $('leaderboard').close();

    }

    $('victory').showModal();

    sound('win');

    burst();

}

// ========================================
// VICTORY CONFETTI
// ========================================

function burst() {

    if (

        matchMedia(
            '(prefers-reduced-motion: reduce)'
        ).matches

    ) return;

    const c = $('confetti');

    const ctx = c.getContext('2d');

    if (!ctx) return;

    c.width = innerWidth;

    c.height = innerHeight;

    const ps = Array.from(

        { length: 120 },

        () => ({

            x: Math.random() * c.width,

            y: -Math.random() * c.height,

            v: 2 + Math.random() * 5,

            h: Math.random() * 360

        })

    );

    let frame = 0;

    function draw() {

        ctx.clearRect(
            0, 0, c.width, c.height
        );

        if (

            frame++ > 180 ||

            !$('victory').open

        ) return;

        ps.forEach(p => {

            p.y += p.v;

            ctx.fillStyle =
                `hsl(${p.h},90%,65%)`;

            ctx.fillRect(
                p.x,
                p.y,
                5,
                8
            );

        });

        confetti =
            requestAnimationFrame(draw);

    }

    draw();

}

// ========================================
// LEVEL SELECTION
// ========================================

document.querySelectorAll('[data-level]')

    .forEach(b => {

        b.onclick = () => {

            level = Number(b.dataset.level);

            reset();

        };

    });

// RESTART GAME

$('restart').onclick = reset;

// PLAY AGAIN

$('again').onclick = reset;

// NEXT LEVEL

$('next').onclick = () => {

    if (level < 3) {

        level++;

        reset();

    }

};

// SOUND TOGGLE

$('mute').onclick = () => {

    muted = !muted;

    $('mute').textContent = muted

        ? '♫ Sound off'

        : '♫ Sound on';

    $('mute').setAttribute(

        'aria-pressed',

        String(muted)

    );

};

// OPEN LEADERBOARD

$('top').onclick = () => {

    $('rank-level').value = String(level);

    renderRanks();

    $('leaderboard').showModal();

};

$('rank-level').onchange = renderRanks;

$('close').onclick = () => {

    $('leaderboard').close();

};

// PREVENT ACCIDENTAL VICTORY CLOSE

$('victory').addEventListener(

    'cancel',

    e => e.preventDefault()

);

// RESPONSIVE BOARD

window.addEventListener(

    'resize',

    fitBoard

);

if (window.ResizeObserver) {

    new ResizeObserver(fitBoard).observe(

        document.querySelector('.board-shell')

    );

}

// ========================================
// START GAME
// ========================================

reset();
