// Ruang Mabar module: 13-season-event.js
// Event Natal: game dodge arena, saldo permen, dan penukaran hadiah.

const seasonEventRewards = [
    { id: 'christmas_ice_shiny', name: 'Frost Noel Shiny', type: 'hiasan_nama', itemType: 'Hiasan Nama', price: 50, icon: '❄️', description: 'Hiasan nama Natal permanen.' },
    { id: 'christmas_snow_box', name: 'Kotak Frost Noel', type: 'kotak_nama', itemType: 'Kotak Nama', price: 100, icon: '🎁', description: 'Kotak nama bertema Natal bersalju.' },
    { id: 'christmas_village_frame', name: 'Desa Natal Bersalju', type: 'hiasan_profil', itemType: 'Hiasan Profil', price: 300, icon: '🏘️', description: 'Hiasan profil Natal permanen.' },
    { id: 'christmas_forest_detail', name: 'Hutan Natal Bersalju', type: 'hiasan_detail_profil', itemType: 'Hiasan Detail Profil', price: 500, icon: '🌲', description: 'Hiasan detail profil Natal permanen.' }
];

let seasonEventGameStartedAt = 0;
let seasonEventPlayer = { x: 450, y: 365, radius: 22, speed: 300, hitCooldown: 0 };
let seasonEventJoystickState = { x: 0, y: 0 };
let seasonEventJoystickPointerId = null;
let seasonEventLastCandySpawn = 0;
let seasonEventKeyHandlersBound = false;
let seasonEventCanvasContext = null;
let seasonEventBackgroundCanvas = null;
let seasonEventAudioContext = null;
let seasonEventLastHudUpdate = 0;
let christmasWheelSpinInProgress = false;

function seasonEventPrepareAudio() {
    if (seasonEventAudioContext) {
        if (seasonEventAudioContext.state === 'suspended') seasonEventAudioContext.resume().catch(() => {});
        return;
    }
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    try {
        seasonEventAudioContext = new AudioContextClass();
        if (seasonEventAudioContext.state === 'suspended') seasonEventAudioContext.resume().catch(() => {});
    } catch (error) {
        seasonEventAudioContext = null;
    }
}

function seasonEventPlayTone(frequency, endFrequency, duration, waveform, volume, startAt = 0) {
    const audio = seasonEventAudioContext;
    if (!audio || audio.state !== 'running') return;
    const now = audio.currentTime + startAt;
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = waveform;
    oscillator.frequency.setValueAtTime(frequency, now);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(1, endFrequency), now + duration);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    oscillator.connect(gain);
    gain.connect(audio.destination);
    oscillator.start(now);
    oscillator.stop(now + duration + 0.015);
}

function seasonEventPlaySound(type) {
    if (!seasonEventAudioContext || seasonEventAudioContext.state !== 'running') return;
    if (type === 'candy') {
        seasonEventPlayTone(740, 1040, 0.11, 'sine', 0.5);
        seasonEventPlayTone(1040, 1320, 0.13, 'sine', 0.5, 0.075);
    } else if (type === 'hit') {
        seasonEventPlayTone(190, 78, 0.2, 'triangle', 1.0);
    }
}

function toggleSeasonEventHowTo() {
    const modal = document.getElementById('season-game-howto-modal');
    const button = document.getElementById('season-game-howto');
    if (!modal || !button) return;
    const opening = modal.style.display !== 'flex';
    modal.style.display = opening ? 'flex' : 'none';
    modal.setAttribute('aria-hidden', String(!opening));
    button.setAttribute('aria-expanded', String(opening));
}

function switchSeasonEventView(view) {
    const game = view === 'game';
    const shop = view === 'shop';
    const wheel = view === 'wheel';
    document.getElementById('season-event-game-view').style.display = game ? 'block' : 'none';
    document.getElementById('season-event-shop-view').style.display = shop ? 'block' : 'none';
    document.getElementById('season-event-wheel-view').style.display = wheel ? 'block' : 'none';
    document.getElementById('season-event-game-tab').classList.toggle('active', game);
    document.getElementById('season-event-shop-tab').classList.toggle('active', shop);
    document.getElementById('season-event-wheel-tab').classList.toggle('active', wheel);
    if (!game) refreshSeasonEventCoins();
    if (wheel) renderSeasonEventWheel();
}

function renderSeasonEvent() {
    const empty = document.getElementById('season-event-empty');
    const ended = document.getElementById('season-event-ended');
    const main = document.getElementById('season-event-main');
    if (!empty || !ended || !main) return;
    if (seasonEventCountdownTimer) { clearInterval(seasonEventCountdownTimer); seasonEventCountdownTimer = null; }
    if (!globalSeasonEventData || !globalSeasonEventData.startAt || !globalSeasonEventData.endsAt) {
        empty.style.display = 'block'; ended.style.display = 'none'; main.style.display = 'none'; activeSeasonEventKey = null;
        empty.textContent = 'Belum ada event Natal yang tersedia. Nantikan update selanjutnya ya!';
        return;
    }
    activeSeasonEventKey = globalSeasonEventData.id || 'season';
    const updateStatus = () => {
        const now = Date.now();
        const expired = now >= Number(globalSeasonEventData.endsAt);
        empty.style.display = 'none'; ended.style.display = expired ? 'block' : 'none'; main.style.display = expired ? 'none' : 'block';
        if (expired) { stopSeasonEventGame(false); return; }
        const remain = Math.max(0, Number(globalSeasonEventData.endsAt) - now);
        const d = Math.floor(remain / 86400000), h = Math.floor((remain % 86400000) / 3600000), m = Math.floor((remain % 3600000) / 60000);
        const title = document.getElementById('season-event-title');
        const countdown = document.getElementById('season-event-countdown');
        if (title) title.textContent = '🎄 ' + (globalSeasonEventData.title || 'Event Natal');
        if (countdown) countdown.textContent = `Event berakhir dalam ${d} hari ${h} jam ${m} menit.`;
    };
    updateStatus();
    seasonEventCountdownTimer = setInterval(updateStatus, 30000);
    renderSeasonEventShop();
    refreshSeasonEventCoins();
    renderSeasonEventWheel();
}

function renderSeasonEventShop() {
    const list = document.getElementById('season-event-shop-items');
    if (!list) return;
    list.innerHTML = '';
    seasonEventRewards.forEach(reward => {
        const card = document.createElement('div');
        card.className = 'shop-item card-box';
        card.style.cssText = 'margin-bottom:12px;border:1px solid #bfdbfe;background:linear-gradient(135deg,#fff,#eff6ff);';
        card.innerHTML = `<div style="display:flex;align-items:center;gap:12px;"><div style="font-size:2rem;">${reward.icon}</div><div style="flex:1;min-width:0;"><h3 style="font-size:1rem;color:#1e3a8a;margin:0 0 4px;">${escapeHTML(reward.name)}</h3><p style="font-size:.8rem;color:#64748b;margin:0 0 6px;">${escapeHTML(reward.description)}</p><strong style="color:#1d4ed8;">🍬 ${reward.price.toLocaleString('id-ID')} Permen</strong></div></div><button type="button" class="btn-action" style="margin-top:12px;background:#2563eb;width:100%;" onclick="redeemSeasonEventReward('${reward.id}')">Tukarkan</button>`;
        list.appendChild(card);
    });
}

async function refreshSeasonEventCoins() {
    const gameCoins = document.getElementById('season-game-candy');
    const shopCoins = document.getElementById('season-shop-coins');
    const wheelCoins = document.getElementById('season-wheel-coins');
    if (!activeLoggedInMemberKey || !activeSeasonEventKey) {
        if (gameCoins) gameCoins.textContent = 'Login dulu';
        if (shopCoins) shopCoins.textContent = 'Login dulu';
        if (wheelCoins) wheelCoins.textContent = 'Login dulu';
        return 0;
    }
    try {
        const snap = await seasonEventRef.child('coinBalances').child(activeLoggedInMemberKey).once('value');
        const amount = Number(snap.val() || 0);
        if (gameCoins) gameCoins.textContent = amount.toLocaleString('id-ID');
        if (shopCoins) shopCoins.textContent = amount.toLocaleString('id-ID');
        if (wheelCoins) wheelCoins.textContent = amount.toLocaleString('id-ID');
        const spinButton = document.getElementById('season-wheel-spin');
        if (spinButton && !christmasWheelSpinInProgress) spinButton.disabled = amount < 25;
        return amount;
    } catch (e) { console.error('Gagal memuat saldo permen Natal:', e); return 0; }
}

function seasonEventResizeCanvas() {
    const canvas = document.getElementById('season-game-canvas');
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(1.5, window.devicePixelRatio || 1);
    const width = Math.max(1, Math.round(rect.width * dpr));
    const height = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
    }
    seasonEventCanvasContext = canvas.getContext('2d');
    seasonEventCanvasContext.setTransform(canvas.width / 900, 0, 0, canvas.height / 500, 0, 0);
}

function seasonEventDrawBackground(ctx) {

    // Langit musim dingin dibuat lebih cerah dengan aurora dan lapisan salju.
    const sky = ctx.createLinearGradient(0, 0, 0, 500);
    sky.addColorStop(0, '#38bdf8');
    sky.addColorStop(.42, '#93c5fd');
    sky.addColorStop(1, '#effaff');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 900, 500);

    const aurora = ctx.createLinearGradient(0, 35, 900, 190);
    aurora.addColorStop(0, 'rgba(45,212,191,.06)');
    aurora.addColorStop(.35, 'rgba(167,243,208,.55)');
    aurora.addColorStop(.7, 'rgba(196,181,253,.45)');
    aurora.addColorStop(1, 'rgba(56,189,248,.08)');
    ctx.fillStyle = aurora;
    ctx.beginPath();
    ctx.moveTo(0, 115);
    ctx.bezierCurveTo(180, 15, 300, 180, 470, 95);
    ctx.bezierCurveTo(620, 20, 760, 150, 900, 70);
    ctx.lineTo(900, 205);
    ctx.bezierCurveTo(710, 250, 600, 120, 430, 205);
    ctx.bezierCurveTo(250, 270, 120, 130, 0, 225);
    ctx.closePath();
    ctx.fill();

    // Bintang dan serpihan salju dekoratif.
    for (let i = 0; i < 58; i++) {
        const x = (i * 137 + 31) % 900;
        const y = (i * 83 + 19) % 315;
        const r = 1.2 + (i % 4) * .65;
        ctx.fillStyle = i % 3 === 0 ? 'rgba(255,255,255,.95)' : 'rgba(224,247,255,.8)';
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
        if (i % 7 === 0) {
            ctx.strokeStyle = 'rgba(255,255,255,.72)'; ctx.lineWidth = 1.5;
            ctx.beginPath(); ctx.moveTo(x - 5, y); ctx.lineTo(x + 5, y); ctx.moveTo(x, y - 5); ctx.lineTo(x, y + 5); ctx.stroke();
        }
    }

    // Pegunungan bersalju di kejauhan.
    ctx.fillStyle = '#dbeafe';
    ctx.beginPath(); ctx.moveTo(0, 345); ctx.lineTo(115, 185); ctx.lineTo(215, 330); ctx.lineTo(345, 165); ctx.lineTo(500, 345); ctx.lineTo(650, 205); ctx.lineTo(790, 340); ctx.lineTo(900, 205); ctx.lineTo(900, 500); ctx.lineTo(0, 500); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffffff';
    [[115,185,82,280,150,260],[345,165,295,265,390,260],[650,205,600,285,700,280],[900,205,850,285,900,270]].forEach(p => {
        ctx.beginPath(); ctx.moveTo(p[0],p[1]); ctx.lineTo(p[2],p[3]); ctx.lineTo(p[4],p[5]); ctx.closePath(); ctx.fill();
    });

    // Lapangan es dan bukit salju di bagian bawah.
    const snow = ctx.createLinearGradient(0, 330, 0, 500);
    snow.addColorStop(0, '#f0f9ff'); snow.addColorStop(1, '#bae6fd');
    ctx.fillStyle = snow;
    ctx.beginPath(); ctx.moveTo(0, 390); ctx.quadraticCurveTo(210, 345, 410, 405); ctx.quadraticCurveTo(665, 465, 900, 375); ctx.lineTo(900, 500); ctx.lineTo(0, 500); ctx.closePath(); ctx.fill();

    // Pohon cemara dan pondok kecil di tepi arena.
    const drawTree = (x, y, scale) => {
        ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
        ctx.fillStyle = '#8b5e3c'; ctx.fillRect(-5, 10, 10, 24);
        ctx.fillStyle = '#0f766e';
        for (let layer = 0; layer < 3; layer++) {
            ctx.beginPath(); ctx.moveTo(0, -48 + layer * 19); ctx.lineTo(-24 + layer * 5, 4 + layer * 15); ctx.lineTo(24 - layer * 5, 4 + layer * 15); ctx.closePath(); ctx.fill();
        }
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-13, -20); ctx.lineTo(0, -37); ctx.lineTo(13, -20); ctx.stroke();
        ctx.restore();
    };
    drawTree(38, 400, 1.25); drawTree(105, 420, .82); drawTree(858, 405, 1.2); drawTree(790, 423, .78);
    ctx.fillStyle = '#fef3c7'; ctx.fillRect(710, 352, 62, 48);
    ctx.fillStyle = '#b91c1c'; ctx.beginPath(); ctx.moveTo(700, 354); ctx.lineTo(741, 320); ctx.lineTo(782, 354); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#7c2d12'; ctx.fillRect(735, 372, 15, 28);
    ctx.fillStyle = '#fde68a'; ctx.fillRect(716, 364, 11, 12); ctx.fillRect(755, 364, 11, 12);

    ctx.fillStyle = '#164e63'; ctx.font = 'bold 19px system-ui'; ctx.fillText('❄  WINTER DODGE  ❄', 24, 34);
    ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.font = 'bold 12px system-ui'; ctx.fillText('CHRISTMAS SNOW ARENA', 26, 53);

}

function seasonEventDrawArena(timestamp = 0) {
    const ctx = seasonEventCanvasContext;
    if (!ctx) return;
    if (!seasonEventBackgroundCanvas) {
        seasonEventBackgroundCanvas = document.createElement('canvas');
        seasonEventBackgroundCanvas.width = 900;
        seasonEventBackgroundCanvas.height = 500;
        const backgroundContext = seasonEventBackgroundCanvas.getContext('2d');
        seasonEventDrawBackground(backgroundContext);
    }
    ctx.drawImage(seasonEventBackgroundCanvas, 0, 0, 900, 500);

    seasonEventCandyItems.forEach(actor => {
        if (actor.kind === 'candy') {
            ctx.save();
            ctx.shadowColor = '#facc15'; ctx.shadowBlur = 24;
            ctx.fillStyle = '#fff7ad'; ctx.beginPath(); ctx.arc(actor.x, actor.y, 25, 0, Math.PI * 2); ctx.fill();
            ctx.lineWidth = 4; ctx.strokeStyle = '#f59e0b'; ctx.stroke();
            ctx.shadowColor = '#ec4899'; ctx.shadowBlur = 10;
            ctx.font = 'bold 34px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.lineWidth = 2.5; ctx.strokeStyle = '#ffffff'; ctx.strokeText(actor.icon, actor.x, actor.y + 1);
            ctx.fillText(actor.icon, actor.x, actor.y + 1);
            ctx.restore();
        } else {
            ctx.save();
            ctx.shadowColor = '#991b1b'; ctx.shadowBlur = 17;
            ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(actor.x, actor.y, 28, 0, Math.PI * 2); ctx.fill();
            ctx.lineWidth = 4; ctx.strokeStyle = '#fef08a'; ctx.stroke();
            ctx.fillStyle = '#7f1d1d'; ctx.beginPath(); ctx.arc(actor.x, actor.y, 21, 0, Math.PI * 2); ctx.fill();
            ctx.font = `${actor.size + 2}px system-ui`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.lineWidth = 3; ctx.strokeStyle = '#ffffff'; ctx.strokeText(actor.icon, actor.x, actor.y + 1);
            ctx.fillText(actor.icon, actor.x, actor.y + 1);
            ctx.fillStyle = '#fef08a'; ctx.font = 'bold 12px system-ui'; ctx.fillText('!', actor.x + 22, actor.y - 22);
            ctx.restore();
        }
    });

    const player = seasonEventPlayer;
    ctx.save();
    if (player.hitCooldown > 0 && Math.floor(timestamp / 90) % 2 === 0) ctx.globalAlpha = .35;
    ctx.shadowColor = '#0284c7'; ctx.shadowBlur = 22;
    ctx.fillStyle = 'rgba(255,255,255,.88)'; ctx.beginPath(); ctx.arc(player.x, player.y, 30, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = '#0ea5e9'; ctx.stroke();
    ctx.font = '40px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('🧑‍🎄', player.x, player.y + 1);
    ctx.restore();
}

function spawnSeasonEventActor(kind) {
    if (seasonEventCandyItems.length >= 36) return;
    const fromLeft = Math.random() < .5;
    const x = fromLeft ? -35 : 935;
    const y = 80 + Math.random() * 365;
    const direction = fromLeft ? 1 : -1;
    if (kind === 'candy') {
        seasonEventCandyItems.push({ kind, x, y, direction, baseSpeed: 75, vy: (Math.random() - .5) * 18, radius: 19, icon: Math.random() < .5 ? '🍬' : '🍭' });
    } else {
        const hazards = ['🪨', '🧊', '🌲', '☄️'];
        seasonEventCandyItems.push({ kind, x, y, direction, baseSpeed: 105 + Math.random() * 25, vy: (Math.random() - .5) * 24, radius: 24, size: 38 + Math.random() * 8, icon: hazards[Math.floor(Math.random() * hazards.length)] });
    }
}

function spawnSeasonCandy() {
    spawnSeasonEventActor('candy');
}

function updateSeasonEventHud(elapsed) {
    const score = document.getElementById('season-game-score');
    const candy = document.getElementById('season-game-candy-count');
    const lives = document.getElementById('season-game-lives');
    if (score) score.textContent = String(Math.floor(elapsed * 10) + seasonEventGameScore * 10);
    if (candy) candy.textContent = String(seasonEventGameScore);
    if (lives) lives.textContent = '❤️'.repeat(Math.max(0, 3 - seasonEventCandyMisses)) + '🖤'.repeat(seasonEventCandyMisses);
}

function seasonCandyFrame(timestamp) {
    if (!seasonEventGameRunning) return;
    const delta = Math.min(.05, Math.max(0, (timestamp - (seasonEventCandyLastFrame || timestamp)) / 1000));
    seasonEventCandyLastFrame = timestamp;
    const elapsed = Math.max(0, (timestamp - seasonEventGameStartedAt) / 1000);
    const currentScore = Math.floor(elapsed * 10) + seasonEventGameScore * 10;
    // Kepadatan rintangan naik setiap 100 skor setelah melewati 500.
    const densitySteps = Math.max(0, Math.floor((currentScore - 500) / 100));
    let densityMultiplier = 1 + densitySteps * 0.12;
    // Kecepatan rintangan dan permen naik setiap 100 skor setelah melewati 1.000.
    const speedSteps = Math.max(0, Math.floor((currentScore - 1000) / 100));
    let speedMultiplier = 1 + speedSteps * 0.08;
    // Setelah 50 permen terkumpul, gandakan tingkat kepadatan dan kecepatan yang aktif.
    const candyMilestoneMultiplier = seasonEventGameScore >= 50 ? 2 : 1;
    densityMultiplier *= candyMilestoneMultiplier;
    speedMultiplier *= candyMilestoneMultiplier;
    const player = seasonEventPlayer;
    const moveLength = Math.hypot(seasonEventJoystickState.x, seasonEventJoystickState.y) || 1;
    player.x += (seasonEventJoystickState.x / moveLength) * player.speed * delta;
    player.y += (seasonEventJoystickState.y / moveLength) * player.speed * delta;
    player.x = Math.max(38, Math.min(862, player.x));
    player.y = Math.max(68, Math.min(455, player.y));
    player.hitCooldown = Math.max(0, player.hitCooldown - delta);

    const obstacleInterval = Math.max(300, 2800 / densityMultiplier);
    const candyInterval = 3800;
    const obstacleCount = seasonEventCandyItems.filter(actor => actor.kind !== 'candy').length;
    const candyCount = seasonEventCandyItems.length - obstacleCount;
    const obstacleLimit = Math.min(32, Math.ceil(8 * densityMultiplier));
    const candyLimit = 4;
    if (obstacleCount < obstacleLimit && seasonEventCandyItems.length < 36 && timestamp - seasonEventCandyLastSpawn >= obstacleInterval) {
        spawnSeasonEventActor('obstacle');
        seasonEventCandyLastSpawn = timestamp;
    }
    if (candyCount < candyLimit && seasonEventCandyItems.length < 36 && timestamp - seasonEventLastCandySpawn >= candyInterval) {
        spawnSeasonCandy();
        seasonEventLastCandySpawn = timestamp;
    }

    for (let i = seasonEventCandyItems.length - 1; i >= 0; i--) {
        const actor = seasonEventCandyItems[i];
        actor.vx = actor.direction * actor.baseSpeed * speedMultiplier;
        actor.x += actor.vx * delta; actor.y += actor.vy * delta;
        const distance = Math.hypot(actor.x - player.x, actor.y - player.y);
        if (distance < actor.radius + player.radius * .72) {
            if (actor.kind === 'candy') {
                seasonEventGameScore++;
                seasonEventPlaySound('candy');
            } else if (player.hitCooldown <= 0) {
                seasonEventCandyMisses++;
                player.hitCooldown = 1.05;
                seasonEventPlaySound('hit');
                if (seasonEventCandyMisses >= 3) {
                    seasonEventCandyItems.splice(i, 1);
                    seasonEventDrawArena(timestamp);
                    updateSeasonEventHud(elapsed);
                    stopSeasonEventGame(true, '💥 Game Over! Tiga kali tertabrak.');
                    return;
                }
            }
            seasonEventCandyItems.splice(i, 1);
            continue;
        }
        if (actor.x < -70 || actor.x > 970 || actor.y < -70 || actor.y > 570) seasonEventCandyItems.splice(i, 1);
    }
    if (timestamp - seasonEventLastHudUpdate > 100) {
        updateSeasonEventHud(elapsed);
        seasonEventLastHudUpdate = timestamp;
    }
    seasonEventDrawArena(timestamp);
    seasonEventCandyFrame = requestAnimationFrame(seasonCandyFrame);
}

function bindSeasonCandyControls() {
    if (seasonEventCandyPointerBound) return;
    const pad = document.getElementById('season-game-joystick');
    const knob = document.getElementById('season-game-joystick-knob');
    if (!pad || !knob) return;
    const reset = () => {
        seasonEventJoystickPointerId = null;
        seasonEventJoystickState = { x: 0, y: 0 };
        knob.style.transform = 'translate(-50%, -50%)';
    };
    const move = event => {
        if (seasonEventJoystickPointerId !== event.pointerId) return;
        const rect = pad.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2, centerY = rect.top + rect.height / 2;
        const dx = event.clientX - centerX, dy = event.clientY - centerY;
        const max = Math.max(1, rect.width * .34), length = Math.hypot(dx, dy), ratio = length > max ? max / length : 1;
        const x = dx * ratio, y = dy * ratio;
        seasonEventJoystickState = { x: x / max, y: y / max };
        knob.style.transform = `translate(calc(-50% + ${x}px), calc(-50% + ${y}px))`;
        if (event.cancelable) event.preventDefault();
    };
    pad.addEventListener('pointerdown', event => {
        if (!seasonEventGameRunning) return;
        seasonEventJoystickPointerId = event.pointerId;
        if (pad.setPointerCapture) pad.setPointerCapture(event.pointerId);
        move(event);
        if (event.cancelable) event.preventDefault();
    });
    pad.addEventListener('pointermove', move);
    pad.addEventListener('pointerup', event => { if (seasonEventJoystickPointerId === event.pointerId) reset(); });
    pad.addEventListener('pointercancel', reset);
    if (!seasonEventKeyHandlersBound) {
        window.addEventListener('keydown', event => {
            if (!seasonEventGameRunning) return;
            const keys = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd'];
            if (!keys.includes(event.key)) return;
            if (event.cancelable) event.preventDefault();
            seasonEventJoystickState = {
                x: (event.key === 'ArrowRight' || event.key.toLowerCase() === 'd' ? 1 : 0) - (event.key === 'ArrowLeft' || event.key.toLowerCase() === 'a' ? 1 : 0),
                y: (event.key === 'ArrowDown' || event.key.toLowerCase() === 's' ? 1 : 0) - (event.key === 'ArrowUp' || event.key.toLowerCase() === 'w' ? 1 : 0)
            };
        });
        window.addEventListener('keyup', event => {
            if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','w','a','s','d'].includes(event.key)) seasonEventJoystickState = { x: 0, y: 0 };
        });
        seasonEventKeyHandlersBound = true;
    }
    window.addEventListener('resize', seasonEventResizeCanvas, { passive: true });
    seasonEventCandyPointerBound = true;
}

async function startSeasonEventGame() {
    if (!activeLoggedInMemberKey) { alert('Login member dulu di Personalisasi untuk bermain dan menyimpan permen.'); switchTab('personal'); return; }
    if (!globalSeasonEventData || Date.now() < Number(globalSeasonEventData.startAt || 0) || Date.now() >= Number(globalSeasonEventData.endsAt)) { renderSeasonEvent(); return; }
    if (seasonEventGameRunning) return;
    seasonEventPrepareAudio();
    const memberKey = activeLoggedInMemberKey;
    const ticketResult = await database.ref(`members/${memberKey}/playTickets`).transaction(current => {
        const count = Number(current || 0);
        if (count < 1) return;
        return count - 1;
    });
    if (!ticketResult.committed) { alert('Play Tiket belum cukup! Selesaikan Quest Khusus atau dapatkan dari Lucky Royale.'); return; }
    if (globalMembersData[memberKey]) globalMembersData[memberKey].playTickets = Number(ticketResult.snapshot.val() || 0);
    updateMemberPersonalView(globalMembersData[memberKey] || {});
    renderQuestUI();

    seasonEventGameRunning = true;
    seasonEventGameScore = 0;
    seasonEventCandyMisses = 0;
    seasonEventCandyItems = [];
    // Mulai hitung jeda spawn dari waktu awal game agar tidak ada objek yang muncul serentak di frame pertama.
    const gameStartTimestamp = performance.now();
    seasonEventCandyLastSpawn = gameStartTimestamp;
    seasonEventLastCandySpawn = gameStartTimestamp;
    seasonEventCandyLastFrame = 0;
    seasonEventGameStartedAt = performance.now();
    seasonEventLastHudUpdate = 0;
    seasonEventBackgroundCanvas = null;
    seasonEventPlayer = { x: 450, y: 365, radius: 22, speed: 300, hitCooldown: 0 };
    seasonEventJoystickState = { x: 0, y: 0 };

    const overlay = document.getElementById('season-game-overlay');
    const button = document.getElementById('season-game-start');
    if (overlay) overlay.style.display = 'none';
    if (button) button.disabled = true;
    bindSeasonCandyControls();
    seasonEventResizeCanvas();
    updateSeasonEventHud(0);
    seasonEventDrawArena();
    seasonEventCandyFrame = requestAnimationFrame(seasonCandyFrame);
}

async function stopSeasonEventGame(saveScore, reason = 'Permainan selesai!') {
    if (seasonEventCandyFrame) { cancelAnimationFrame(seasonEventCandyFrame); seasonEventCandyFrame = null; }
    const wasRunning = seasonEventGameRunning;
    seasonEventGameRunning = false;
    seasonEventCandyItems = [];
    seasonEventJoystickState = { x: 0, y: 0 };
    const button = document.getElementById('season-game-start');
    const overlay = document.getElementById('season-game-overlay');
    const elapsed = Math.max(0, (performance.now() - seasonEventGameStartedAt) / 1000);
    const finalScore = Math.floor(elapsed * 10) + seasonEventGameScore * 10;
    const finalCandy = seasonEventGameScore;
    if (button) button.disabled = false;
    if (overlay) {
        overlay.style.display = 'flex';
        overlay.innerHTML = `${escapeHTML(reason)}<br><span style="font-size:.9rem;font-weight:650;">Skor: ${finalScore.toLocaleString('id-ID')} · Permen: ${finalCandy}</span>`;
    }
    if (!saveScore || !wasRunning || !activeLoggedInMemberKey || !activeSeasonEventKey) return;
    if (!globalSeasonEventData || Date.now() >= Number(globalSeasonEventData.endsAt)) { renderSeasonEvent(); return; }
    const balanceRef = seasonEventRef.child('coinBalances').child(activeLoggedInMemberKey);
    try {
        await balanceRef.transaction(current => Number(current || 0) + finalCandy);
        await refreshSeasonEventCoins();
        alert(`Game Over! Skor ${finalScore.toLocaleString('id-ID')}. ${finalCandy} permen berhasil ditambahkan ke saldo event.`);
    } catch (e) { console.error('Gagal menyimpan permen Event Natal:', e); alert('Permen belum berhasil disimpan. Coba periksa koneksi lalu hubungi admin.'); }
}

async function redeemSeasonEventReward(rewardId) {
    if (!activeLoggedInMemberKey) { alert('Login member dulu di Personalisasi sebelum menukar hadiah.'); switchTab('personal'); return; }
    if (!globalSeasonEventData || Date.now() >= Number(globalSeasonEventData.endsAt)) { renderSeasonEvent(); alert('Event Natal telah berakhir.'); return; }
    const reward = seasonEventRewards.find(item => item.id === rewardId);
    if (!reward) return;
    const member = globalMembersData[activeLoggedInMemberKey];
    if (!member) { alert('Data member belum siap. Coba lagi.'); return; }
    const field = reward.type === 'hiasan_nama' ? 'unlockedHiasan' : reward.type === 'hiasan_profil' ? 'unlockedHiasanProfil' : reward.type === 'hiasan_detail_profil' ? 'unlockedHiasanDetailProfil' : 'unlockedKotakNama';
    const owned = getItemArray(member[field]);
    if (owned.includes(reward.id)) { alert('Kamu sudah memiliki item ini. Item event hanya bisa ditukarkan satu kali.'); return; }
    const balanceRef = seasonEventRef.child('coinBalances').child(activeLoggedInMemberKey);
    try {
        const snap = await balanceRef.once('value');
        const balance = Number(snap.val() || 0);
        if (balance < reward.price) { alert('Permen belum cukup!'); return; }
        const updates = {};
        if (reward.type === 'hiasan_nama' || reward.type === 'hiasan_profil') {
            addItemToInventory(updates, activeLoggedInMemberKey, member, { itemId: reward.id, itemName: reward.name, itemType: reward.itemType, count: 1 });
        } else {
            const items = getItemArray(member[field]);
            if (!items.includes(reward.id)) items.push(reward.id);
            updates[`members/${activeLoggedInMemberKey}/${field}`] = items;
        }
        updates[`members/${activeLoggedInMemberKey}/itemExpiries/${reward.id}`] = null;
        updates[`seasonEvent/coinBalances/${activeLoggedInMemberKey}`] = balance - reward.price;
        await database.ref().update(updates);
        if (globalMembersData[activeLoggedInMemberKey]) {
            globalMembersData[activeLoggedInMemberKey][field] = [...owned, reward.id];
            globalMembersData[activeLoggedInMemberKey].itemExpiries = globalMembersData[activeLoggedInMemberKey].itemExpiries || {};
            delete globalMembersData[activeLoggedInMemberKey].itemExpiries[reward.id];
        }
        await refreshSeasonEventCoins();
        alert(`Berhasil menukarkan ${reward.name} secara permanen!`);
    } catch (e) { console.error('Penukaran hadiah Event Natal gagal:', e); alert('Penukaran gagal disimpan. Coba lagi.'); }
}

async function renderSeasonEventWheel() {
    const pityEl = document.getElementById('season-wheel-pity');
    const spinButton = document.getElementById('season-wheel-spin');
    const resultEl = document.getElementById('season-wheel-result');
    if (!pityEl) return;
    if (!activeLoggedInMemberKey || !activeSeasonEventKey) {
        pityEl.innerHTML = '<div>🏘️ Pity Hiasan Profil: <strong>Login dulu</strong></div><div>🌲 Pity Hiasan Detail Profil: <strong>Login dulu</strong></div>';
        if (spinButton) spinButton.disabled = true;
        if (resultEl) resultEl.textContent = 'Login member untuk menggunakan Lucky Wheel Natal.';
        return;
    }
    try {
        const snap = await seasonEventRef.child('christmasWheel').child(activeLoggedInMemberKey).once('value');
        const state = snap.val() || {};
        const profileCount = Math.min(20, Math.max(0, Math.floor(Number(state.profilePityCount || 0))));
        const detailCount = Math.min(30, Math.max(0, Math.floor(Number(state.detailPityCount || 0))));
        pityEl.innerHTML = `<div>🏘️ Pity Hiasan Profil: <strong>${profileCount}/20 spin</strong></div><div>🌲 Pity Hiasan Detail Profil: <strong>${detailCount}/30 spin</strong></div>`;
        if (spinButton && !christmasWheelSpinInProgress) {
            const balanceSnap = await seasonEventRef.child('coinBalances').child(activeLoggedInMemberKey).once('value');
            spinButton.disabled = Number(balanceSnap.val() || 0) < 25;
        }
        if (resultEl && state.lastSpin && state.lastSpin.rewardId) {
            const reward = seasonEventRewards.find(item => item.id === state.lastSpin.rewardId);
            if (reward && resultEl.dataset.spinId !== String(state.lastSpin.spinId || '')) {
                resultEl.textContent = `Spin terakhir: ${reward.name}${state.lastSpin.pityType ? ' — hadiah Pity!' : ''}.`;
                resultEl.dataset.spinId = String(state.lastSpin.spinId || '');
            }
        }
    } catch (error) {
        console.error('Gagal memuat pity Lucky Wheel Natal:', error);
        pityEl.textContent = 'Progres pity belum dapat dimuat. Periksa koneksi lalu coba lagi.';
    }
}

async function animateChristmasWheel(rewardId) {
    const wheel = document.getElementById('season-wheel-disc');
    if (!wheel) return;
    const centers = {
        christmas_snow_box: 45,
        christmas_ice_shiny: 135,
        christmas_village_frame: 225,
        christmas_forest_detail: 315
    };
    const center = centers[rewardId] ?? 108;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    wheel.style.transition = 'none';
    wheel.style.transform = 'rotate(0deg)';
    void wheel.offsetWidth;
    wheel.style.transition = 'transform 3s cubic-bezier(.12,.72,.08,1)';
    requestAnimationFrame(() => { wheel.style.transform = `rotate(${360 * 6 + 360 - center}deg)`; });
    await new Promise(resolve => {
        let finished = false;
        const finish = () => { if (finished) return; finished = true; resolve(); };
        wheel.addEventListener('transitionend', finish, { once: true });
        setTimeout(finish, 3200);
    });
}

async function spinChristmasWheel() {
    if (christmasWheelSpinInProgress) return;
    if (!activeLoggedInMemberKey) { alert('Login member dulu di Personalisasi untuk menggunakan Lucky Wheel Natal.'); switchTab('personal'); return; }
    if (!globalSeasonEventData || Date.now() < Number(globalSeasonEventData.startAt || 0) || Date.now() >= Number(globalSeasonEventData.endsAt)) {
        renderSeasonEvent();
        alert('Lucky Wheel hanya tersedia selama Event Natal berlangsung.');
        return;
    }
    const memberKey = activeLoggedInMemberKey;
    const button = document.getElementById('season-wheel-spin');
    const resultEl = document.getElementById('season-wheel-result');
    const spinId = `${Date.now()}_${Math.floor(Math.random() * 1000000)}`;
    const roll = Math.random() * 100;
    christmasWheelSpinInProgress = true;
    if (button) { button.disabled = true; button.textContent = '⏳ Memutar...'; }
    if (resultEl) resultEl.textContent = 'Roda sedang berputar...';
    try {
        const transaction = await seasonEventRef.transaction(eventData => {
            if (!eventData || Date.now() < Number(eventData.startAt || 0) || Date.now() >= Number(eventData.endsAt || 0)) return;
            eventData.coinBalances = eventData.coinBalances || {};
            const balance = Math.max(0, Math.floor(Number(eventData.coinBalances[memberKey] || 0)));
            if (balance < 25) return;
            eventData.christmasWheel = eventData.christmasWheel || {};
            const previous = eventData.christmasWheel[memberKey] || {};
            let profilePityCount = Math.max(0, Math.floor(Number(previous.profilePityCount || 0))) + 1;
            let detailPityCount = Math.max(0, Math.floor(Number(previous.detailPityCount || 0))) + 1;
            const totalSpins = Math.max(0, Math.floor(Number(previous.totalSpins || 0))) + 1;
            let rewardId;
            let pityType = '';
            if (detailPityCount >= 30) {
                rewardId = 'christmas_forest_detail';
                detailPityCount = 0;
                pityType = 'detail';
            } else if (profilePityCount >= 20) {
                rewardId = 'christmas_village_frame';
                profilePityCount = 0;
                pityType = 'profile';
            } else if (roll < 60) rewardId = 'christmas_snow_box';
            else if (roll < 90) rewardId = 'christmas_ice_shiny';
            else if (roll < 98) { rewardId = 'christmas_village_frame'; profilePityCount = 0; }
            else { rewardId = 'christmas_forest_detail'; detailPityCount = 0; }
            eventData.coinBalances[memberKey] = balance - 25;
            eventData.christmasWheel[memberKey] = {
                totalSpins,
                profilePityCount,
                detailPityCount,
                lastSpin: { spinId, rewardId, pityType, totalSpins, timestamp: Date.now() }
            };
            return eventData;
        });
        if (!transaction.committed) {
            if (resultEl) resultEl.textContent = 'Permen belum cukup. Kamu membutuhkan 25 permen untuk satu spin.';
            return;
        }
        const committedState = transaction.snapshot.val() || {};
        const spinState = committedState.christmasWheel && committedState.christmasWheel[memberKey];
        const spin = spinState && spinState.lastSpin;
        if (!spin || spin.spinId !== spinId) throw new Error('Hasil spin tidak dapat diverifikasi.');
        const reward = seasonEventRewards.find(item => item.id === spin.rewardId);
        if (!reward) throw new Error('Hadiah Lucky Wheel tidak ditemukan.');

        const field = reward.type === 'kotak_nama' ? 'unlockedKotakNama'
            : reward.type === 'hiasan_nama' ? 'unlockedHiasan'
            : reward.type === 'hiasan_profil' ? 'unlockedHiasanProfil'
            : 'unlockedHiasanDetailProfil';
        const itemResult = await database.ref(`members/${memberKey}/${field}`).transaction(current => {
            const items = getItemArray(current);
            items.push(reward.id);
            return items;
        });
        if (!itemResult.committed) throw new Error('Hadiah belum berhasil masuk ke Inventory.');
        const member = globalMembersData[memberKey];
        if (member) {
            member[field] = getItemArray(itemResult.snapshot.val());
            member.itemExpiries = member.itemExpiries || {};
            delete member.itemExpiries[reward.id];
            await database.ref(`members/${memberKey}/itemExpiries/${reward.id}`).remove();
            updateMemberPersonalView(member);
        }
        await animateChristmasWheel(reward.id);
        if (resultEl) { resultEl.textContent = `🎉 Kamu mendapatkan ${reward.name}!${spin.pityType ? ' Hadiah Pity berhasil didapatkan.' : ''} Item sudah masuk ke Inventory.`; resultEl.dataset.spinId = String(spin.spinId); }
        await refreshSeasonEventCoins();
        await renderSeasonEventWheel();
    } catch (error) {
        console.error('Lucky Wheel Natal gagal:', error);
        if (resultEl) resultEl.textContent = 'Spin mengalami kendala. Jika permen sudah terpotong, periksa Inventory sebelum mencoba lagi.';
        alert('Spin belum berhasil diselesaikan. Periksa koneksi dan Inventory kamu.');
    } finally {
        christmasWheelSpinInProgress = false;
        if (button) { button.textContent = '🎡 Spin — 25 Permen'; }
        await refreshSeasonEventCoins();
        await renderSeasonEventWheel();
    }
}

async function adminStartSeasonEvent() {
    if (!isAdminLoggedIn) { alert('Login admin terlebih dahulu.'); return; }
    const snap = await seasonEventRef.once('value');
    if (snap.exists()) { alert('Sistem event masih tersimpan. Hapus sistem event lama terlebih dahulu jika ingin memulai Event Natal.'); return; }
    const startAt = Date.now();
    await seasonEventRef.set({ id: 'christmas_' + startAt, title: 'Event Natal', startAt, endsAt: startAt + 14 * 24 * 60 * 60 * 1000, coinBalances: {} });
    alert('🎄 Event Natal berhasil diaktifkan selama 14 hari!');
}

async function adminDeleteSeasonEvent() {
    if (!isAdminLoggedIn) { alert('Login admin terlebih dahulu.'); return; }
    if (!confirm('Hapus seluruh sistem Event Natal beserta saldo permen semua member?')) return;
    await seasonEventRef.remove();
    alert('Sistem Event Natal telah dihapus.');
}

function populateAdminEventList() {
    const list = document.getElementById('admin-event-delete-list');
    if (!list) return;
    list.innerHTML = '';
    Object.keys(globalEventsData).forEach(key => {
        const item = globalEventsData[key];
        const row = document.createElement('div');
        row.className = 'admin-member-row';
        row.innerHTML = `<span><strong>${escapeHTML(item.judul)}</strong></span><button class="btn-del-mini" onclick="eventsRef.child('${key}').remove()">🗑️ Hapus</button>`;
        list.appendChild(row);
    });
}

        function populateAdminCodeList() {
            const list = document.getElementById('admin-code-delete-list');
            if (!list) return;
            list.innerHTML = '';
            const keys = Object.keys(globalCodesData);
            if (!keys.length) {
                list.innerHTML = '<small style="color:#94a3b8;">Belum ada kode redeem aktif.</small>';
                return;
            }
            keys.forEach(code => {
                const data = globalCodesData[code] || {};
                const row = document.createElement('div');
                row.className = 'admin-member-row';
                const reward = data.type === 'gelar' ? (data.gelar || data.label || 'Gelar') : ((data.type === 'hiasan_nama' || data.type === 'hiasan_profil') ? (hiasanNamaMap[data.preset] || hiasanProfilMap[data.preset] || data.preset) : `${data.value || 0} ${data.type || 'reward'}`);
                const redeemModeText = (data.redeemMode || 'once') === 'unlimited' ? 'Tak Terbatas' : '1x Redeem';
                row.innerHTML = `<span><strong>${escapeHTML(code)}</strong><br><small style="color:#64748b;">🎁 ${escapeHTML(reward)} • 🔄 ${redeemModeText}</small></span><button class="btn-del-mini" onclick="adminDeleteRedeemCode('${encodeURIComponent(code)}')">🗑️ Hapus</button>`;
                list.appendChild(row);
            });
        }

        function adminDeleteRedeemCode(encodedCode) {
            const code = decodeURIComponent(encodedCode);
            if (!globalCodesData[code]) return;
            alert(`✅ Kode ${code} berhasil dihapus dari daftar redeem.`);
            codesRef.child(code).remove();
        }

        function populateAdminArcadeList() {
            const list = document.getElementById('admin-arcade-delete-list');
            if (!list) return;
            list.innerHTML = '';
            Object.keys(globalArcadeData || {}).forEach(key => {
                const item = globalArcadeData[key];
                if (!item || typeof item !== 'object') return;
                const title = String(item.judul || '').trim();
                const link = String(item.link || '').trim();
                if (!title || !/^https?:\/\//i.test(link)) return;
                const row = document.createElement('div');
                row.className = 'admin-member-row';
                row.innerHTML = `<span><strong>${escapeHTML(title)}</strong></span><button class="btn-del-mini" onclick="adminDeleteArcade('${key}')">🗑️ Hapus</button>`;
                list.appendChild(row);
            });
        }

        function populateAdminChatList() {
            const container = document.getElementById('admin-chat-delete-list');
            if (!container) return;
            container.innerHTML = '';

            const keys = Object.keys(globalChatsData);
            if (keys.length === 0) {
                container.innerHTML = '<small style="color:#94a3b8;">Belum ada pesan chat.</small>';
                return;
            }

            keys.forEach(key => {
                const c = globalChatsData[key];
                const row = document.createElement('div');
                row.className = 'admin-member-row';
                row.innerHTML = `
                    <span style="font-size:0.8rem;"><strong>${escapeHTML(c.sender)}:</strong> ${escapeHTML(c.text)}</span>
                    <button class="btn-del-mini" onclick="adminDeleteChat('${key}')">🗑️</button>
                `;
                container.appendChild(row);
            });
        }

        function adminClearAllChats() {
            if (confirm("Hapus SELURUH isi pesan chat?")) {
                alert("✅ Seluruh chat dibersihkan!");
                chatsRef.remove();
            }
        }

        function adminDeleteChat(key) {
            chatsRef.child(key).remove();
        }
