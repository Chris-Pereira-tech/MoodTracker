import { Chart, LineController, LineElement, PointElement, LinearScale, Title, CategoryScale, BarController, BarElement, Filler } from 'chart.js';

Chart.register(LineController, LineElement, PointElement, LinearScale, Title, CategoryScale);
Chart.register(BarController, BarElement, CategoryScale, LinearScale);
Chart.register(Filler);

/* ============================================================
   Mood metadata
   ============================================================ */
const moodNames = {1: 'Heavy', 2: 'Low', 3: 'Steady', 4: 'Bright', 5: 'Radiant'};

/* Resolve CSS custom properties to real color strings for Chart.js (canvas can't read var()) */
function resolveMoodColors() {
    const style = getComputedStyle(document.documentElement);
    const colors = {};
    const colorsLight = {};
    for (let m = 1; m <= 5; m++) {
        colors[m]      = style.getPropertyValue('--mood-' + m).trim() || '#888';
        colorsLight[m] = style.getPropertyValue('--mood-' + m + '-l').trim() || '#ccc';
    }
    colors.ink     = style.getPropertyValue('--ink').trim() || '#2B2640';
    colors.inkSoft = style.getPropertyValue('--ink-soft').trim() || '#6E6680';
    colors.line    = style.getPropertyValue('--line').trim() || '#E6E0F0';
    colors.bg      = style.getPropertyValue('--bg').trim() || '#F7F4FB';
    return { colors, colorsLight };
}

/* ============================================================
   State
   ============================================================ */
let currentPeriod = 'month';
let linearChart = null;
let histogramChart = null;
let palette = null;

/* ============================================================
   Data fetching
   ============================================================ */
function fetchMoodData(period) {
    fetch(`/insights/data?period=${period}`)
        .then(response => {
            if (!response.ok) throw new Error('Network response was not ok');
            return response.json();
        })
        .then(data => {
            updateAll(data);
        })
        .catch(error => {
            console.error('Error fetching mood data:', error);
        });
}

function fetchAdminMoodData(period) {
    fetch(`/admin/insights/data?period=${period}`)
        .then(response => {
            if (!response.ok) throw new Error('Network response was not ok');
            return response.json();
        })
        .then(data => {
            updateAll(data);
        })
        .catch(error => {
            console.error('Error fetching admin mood data:', error);
        });
}

/* ============================================================
   Median sampling for long ranges
   ============================================================ */
function calculateMedian(values) {
    if (values.length === 0) return null;
    values.sort((a, b) => a - b);
    const middle = Math.floor(values.length / 2);
    return values.length % 2 === 0
        ? (values[middle - 1] + values[middle]) / 2
        : values[middle];
}

function sampleDataWithMedian(dates, moods, period) {
    const sampledDates = [];
    const sampledMoods = [];
    let segmentSize;

    switch (period) {
        case 'week':     segmentSize = 1; break;
        case 'month':    segmentSize = 7; break;
        case 'quarter':  segmentSize = Math.ceil(dates.length / 12); break;
        case 'semester': segmentSize = Math.ceil(dates.length / 6); break;
        case 'year':     segmentSize = Math.ceil(dates.length / 12); break;
        default:         segmentSize = Math.ceil(dates.length / 24);
    }

    for (let i = 0; i < dates.length; i += segmentSize) {
        const dateSegment = dates.slice(i, i + segmentSize);
        const moodSegment = moods.slice(i, i + segmentSize);
        if (moodSegment.length > 0) {
            sampledDates.push(dateSegment[0]);
            sampledMoods.push(calculateMedian(moodSegment));
        }
    }

    return { dates: sampledDates, moods: sampledMoods };
}

/* ============================================================
   Update everything from a data payload
   ============================================================ */
function updateAll(data) {
    updateCharts(data);
    updateStats(data);
    updateRhythm(data);
}

/* ============================================================
   Chart updates (line + bar only, radar + pie removed)
   ============================================================ */
function updateCharts(data) {
    let sampledData;
    if (currentPeriod !== 'week') {
        sampledData = sampleDataWithMedian(data.dates, data.moods, currentPeriod);
    } else {
        sampledData = { dates: data.dates, moods: data.moods };
    }

    const trendSub = document.getElementById('trendSub');
    if (trendSub) {
        if (sampledData.dates.length === 0) {
            trendSub.textContent = 'No data for this period';
        } else {
            trendSub.textContent = `Showing trends for ${currentPeriod}`;
        }
    }

    if (linearChart) {
        linearChart.data.labels = sampledData.dates;
        linearChart.data.datasets[0].data = sampledData.moods;
        linearChart.update();
    }

    if (histogramChart) {
        histogramChart.data.datasets[0].data = data.moodFrequency;
        histogramChart.update();
    }
}

/* ============================================================
   Stat strip
   ============================================================ */
function updateStats(data) {
    const strip = document.getElementById('statStrip');
    if (!strip) return;

    const { moods, moodFrequency } = data;
    const total = moods.length;

    if (total === 0) {
        strip.innerHTML = `
            <div class="card stat">
                <div class="orb empty" style="width:40px;height:40px;"></div>
                <div><div class="stat__value">&mdash;</div><div class="stat__label">Average mood</div></div>
            </div>
            <div class="card stat">
                <div class="orb empty" style="width:40px;height:40px;"></div>
                <div><div class="stat__value">0</div><div class="stat__label">Days logged</div></div>
            </div>
            <div class="card stat">
                <div class="orb empty" style="width:40px;height:40px;"></div>
                <div><div class="stat__value">&mdash;</div><div class="stat__label">Most common mood</div></div>
            </div>`;
        return;
    }

    const avg = moods.reduce((s, m) => s + m, 0) / total;
    const nearest = Math.round(avg);

    // Find mode (most common mood) from frequency array [index 0=mood1, ..., index 4=mood5]
    let maxFreq = 0, modeMood = 1;
    for (let i = 0; i < moodFrequency.length; i++) {
        if (moodFrequency[i] > maxFreq) {
            maxFreq = moodFrequency[i];
            modeMood = i + 1;
        }
    }

    strip.innerHTML = `
        <div class="card stat">
            <div class="orb m${nearest}" style="width:40px;height:40px;"></div>
            <div><div class="stat__value">${avg.toFixed(1)}</div><div class="stat__label">Average mood</div></div>
        </div>
        <div class="card stat">
            <div class="orb m3" style="width:40px;height:40px;background:var(--ink);"></div>
            <div><div class="stat__value">${total}</div><div class="stat__label">Days logged</div></div>
        </div>
        <div class="card stat">
            <div class="orb m${modeMood}" style="width:40px;height:40px;"></div>
            <div><div class="stat__value">${moodNames[modeMood]}</div><div class="stat__label">Most common mood</div></div>
        </div>`;
}

/* ============================================================
   Weekly rhythm (plain HTML/CSS orbs, no canvas)
   ============================================================ */
function updateRhythm(data) {
    const grid = document.getElementById('rhythmGrid');
    if (!grid) return;

    const wdNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const sums = [0, 0, 0, 0, 0, 0, 0];
    const counts = [0, 0, 0, 0, 0, 0, 0];

    data.dates.forEach((dateStr, i) => {
        const d = new Date(dateStr + 'T00:00:00');
        let dow = d.getDay(); // 0=Sun, 1=Mon, ... 6=Sat
        // Convert to Mon=0 ... Sun=6
        dow = dow === 0 ? 6 : dow - 1;
        sums[dow] += data.moods[i];
        counts[dow]++;
    });

    grid.innerHTML = wdNames.map((name, i) => {
        if (counts[i] === 0) {
            return `<div class="rhythm-day">
                <div class="wd">${name}</div>
                <div class="orb empty" style="width:32px;height:32px;"></div>
                <div class="avg">&mdash;</div>
            </div>`;
        }
        const avg = sums[i] / counts[i];
        const size = Math.round(28 + (avg - 1) / 4 * 36);
        const nearest = Math.round(avg);
        return `<div class="rhythm-day">
            <div class="wd">${name}</div>
            <div class="orb m${nearest}" style="width:${size}px;height:${size}px;"></div>
            <div class="avg">${avg.toFixed(1)}</div>
        </div>`;
    }).join('');
}

/* ============================================================
   Init
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
    palette = resolveMoodColors();
    const { colors, colorsLight } = palette;

    const insightsPage = document.getElementById('insights-page');
    const adminInsightsPage = document.getElementById('admin-insights-page');

    const ctx1 = document.getElementById('linearChart');
    const ctx2 = document.getElementById('histogramChart');

    if (ctx1) {
        linearChart = new Chart(ctx1.getContext('2d'), {
            type: 'line',
            data: {
                labels: [],
                datasets: [{
                    label: 'Daily Mood',
                    backgroundColor: 'rgba(239,178,59,0.10)',
                    borderColor: colors.inkSoft,
                    pointBackgroundColor: colors[4],
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    pointRadius: 5,
                    data: [],
                    tension: 0.35,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: false,
                        ticks: {
                            stepSize: 1,
                            callback: function(value) {
                                return Number.isInteger(value) ? value : null;
                            },
                            color: colors.inkSoft,
                            font: { family: "'IBM Plex Mono', monospace", size: 11 }
                        },
                        suggestedMin: 1,
                        suggestedMax: 5,
                        grid: { color: colors.line }
                    },
                    x: {
                        ticks: {
                            color: colors.inkSoft,
                            font: { family: "'IBM Plex Mono', monospace", size: 11 },
                            maxRotation: 45
                        },
                        grid: { display: false }
                    }
                },
                plugins: {
                    legend: { display: false }
                }
            }
        });
    }

    if (ctx2) {
        histogramChart = new Chart(ctx2.getContext('2d'), {
            type: 'bar',
            data: {
                labels: ['Heavy', 'Low', 'Steady', 'Bright', 'Radiant'],
                datasets: [{
                    label: 'Frequency',
                    backgroundColor: [colors[1], colors[2], colors[3], colors[4], colors[5]],
                    borderRadius: 6,
                    data: []
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            stepSize: 1,
                            color: colors.inkSoft,
                            font: { family: "'IBM Plex Mono', monospace", size: 11 }
                        },
                        grid: { color: colors.line }
                    },
                    x: {
                        ticks: {
                            color: colors.inkSoft,
                            font: { size: 11 }
                        },
                        grid: { display: false }
                    }
                },
                plugins: {
                    legend: { display: false }
                }
            }
        });
    }

    // Default active button
    const defaultButton = document.querySelector('.pill[data-period="month"]');
    if (defaultButton) {
        defaultButton.classList.add('is-active');
    }

    // Initial fetch
    if (insightsPage) {
        fetchMoodData(currentPeriod);
    } else if (adminInsightsPage) {
        fetchAdminMoodData(currentPeriod);
    }

    // Period switching
    document.querySelectorAll('.pill[data-period]').forEach(button => {
        button.addEventListener('click', () => {
            currentPeriod = button.getAttribute('data-period');

            document.querySelectorAll('.pill[data-period]').forEach(btn => btn.classList.remove('is-active'));
            button.classList.add('is-active');

            if (insightsPage) {
                fetchMoodData(currentPeriod);
            } else if (adminInsightsPage) {
                fetchAdminMoodData(currentPeriod);
            }
        });
    });

    /* Also handle legacy .period-button for admin page */
    document.querySelectorAll('.period-button').forEach(button => {
        button.addEventListener('click', () => {
            currentPeriod = button.getAttribute('data-period');
            document.querySelectorAll('.period-button').forEach(btn => btn.classList.remove('bg-blue-700'));
            button.classList.add('bg-blue-700');
            if (adminInsightsPage) {
                fetchAdminMoodData(currentPeriod);
            }
        });
    });
});
