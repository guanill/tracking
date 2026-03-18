// ============================================================
// GymTracker — Full single-file app logic
// Data persisted in localStorage, works offline
// ============================================================

(() => {
    'use strict';

    // ---- Constants ----
    function mi(paths, vb = '0 0 24 24') {
        return `<svg class="muscle-icon" viewBox="${vb}" fill="currentColor" xmlns="http://www.w3.org/2000/svg">${paths}</svg>`;
    }
    const MUSCLES = [
        { id: 'legs', label: 'Legs', icon: mi(
            // Two leg silhouettes
            '<path d="M5 2h4v9l2 9H8l-1.5-6L5 20H2l2-9V2zm9 0h4v9l2 9h-3l-1.5-6L14 20h-3l2-9V2z"/>'
        )},
        { id: 'biceps', label: 'Biceps', icon: mi(
            // Flexed arm — the universal muscle symbol
            '<path d="M17 3c-2.5 0-4 2-4 5 0 1.8.7 3.3 2 4.2V21a2 2 0 002 2h1a2 2 0 002-2v-8.8c1.3-.9 2-2.4 2-4.2 0-3-1.5-5-4-5h-1zm.5 4a2.5 2 0 110 4 2.5 2 0 010-4z"/>'
        )},
        { id: 'shoulders', label: 'Shoulders', icon: mi(
            // Broad shoulders from front — wide cap shape + head
            '<circle cx="12" cy="5" r="3"/><path d="M2 14c0-5 4.5-7 10-7s10 2 10 7H2z"/>'
        )},
        { id: 'abs', label: 'Abs', icon: mi(
            // Six-pack: 2×3 grid of rounded rects
            '<rect x="3" y="1" width="8" height="6" rx="1.5"/><rect x="13" y="1" width="8" height="6" rx="1.5"/><rect x="3" y="9" width="8" height="6" rx="1.5"/><rect x="13" y="9" width="8" height="6" rx="1.5"/><rect x="3" y="17" width="8" height="6" rx="1.5"/><rect x="13" y="17" width="8" height="6" rx="1.5"/>'
        )},
        { id: 'chest', label: 'Chest', icon: mi(
            // Two pec shapes from front
            '<path d="M2 6c0-2.5 2-4 5-4 2 0 3.5 1 4.5 2.5V18c-2 0-4-.8-5.5-2.5C3 13 2 10 2 6zm20 0c0-2.5-2-4-5-4-2 0-3.5 1-4.5 2.5V18c2 0 4-.8 5.5-2.5C21 13 22 10 22 6z"/>'
        )},
        { id: 'triceps', label: 'Triceps', icon: mi(
            // Arm extended down showing tricep horseshoe
            '<path d="M7 3c2.5 0 4 2 4 5 0 1.8-.7 3.3-2 4.2V21a2 2 0 01-2 2H6a2 2 0 01-2-2v-8.8C2.7 11.3 2 9.8 2 8c0-3 1.5-5 4-5h1zm-.5 4a2.5 2 0 100 4 2.5 2 0 000-4z"/><path d="M12 6h5c1.1 0 2 .9 2 2v2c0 1.1-.9 2-2 2h-5V6z" opacity=".4"/>'
        )},
        { id: 'back', label: 'Back', icon: mi(
            // V-taper back with spine
            '<path d="M12 1L4 8v7c0 4 3.5 7 8 8 4.5-1 8-4 8-8V8L12 1zm0 3l5 4.5V15c0 2.5-2 4.5-5 5.5-3-1-5-3-5-5.5V8.5L12 4z"/><line x1="12" y1="4" x2="12" y2="20" stroke="currentColor" stroke-width="1.5" fill="none"/>'
        )},
    ];
    // Default exercises per muscle with MET values and muscle target info
    // MET = Metabolic Equivalent of Task (higher = more calories burned)
    // primary/secondary = which muscle groups are worked (for muscle map visual)
    const EXERCISE_DB = {
        legs: [
            { name: 'Barbell Squat', met: 6.0, primary: ['legs'], secondary: ['abs', 'back'] },
            { name: 'Leg Press', met: 5.0, primary: ['legs'], secondary: [] },
            { name: 'Romanian Deadlift', met: 6.0, primary: ['legs'], secondary: ['back'] },
            { name: 'Leg Extension', met: 3.5, primary: ['legs'], secondary: [] },
            { name: 'Leg Curl', met: 3.5, primary: ['legs'], secondary: [] },
            { name: 'Calf Raise', met: 3.0, primary: ['legs'], secondary: [] },
            { name: 'Bulgarian Split Squat', met: 5.5, primary: ['legs'], secondary: ['abs'] },
            { name: 'Lunges', met: 5.0, primary: ['legs'], secondary: ['abs'] },
            { name: 'Hack Squat', met: 5.5, primary: ['legs'], secondary: [] },
            { name: 'Hip Thrust', met: 5.0, primary: ['legs'], secondary: ['abs'] },
            { name: 'Seated Lunge Machine', met: 4.5, primary: ['legs'], secondary: [] },
            { name: 'Inner Thigh (Adductor)', met: 3.5, primary: ['legs'], secondary: [] },
            { name: 'Outer Thigh (Abductor)', met: 3.5, primary: ['legs'], secondary: [] },
        ],
        biceps: [
            { name: 'Barbell Curl', met: 3.5, primary: ['biceps'], secondary: [] },
            { name: 'Dumbbell Curl', met: 3.5, primary: ['biceps'], secondary: [] },
            { name: 'Hammer Curl', met: 3.5, primary: ['biceps'], secondary: [] },
            { name: 'Preacher Curl', met: 3.0, primary: ['biceps'], secondary: [] },
            { name: 'Cable Curl', met: 3.0, primary: ['biceps'], secondary: [] },
            { name: 'Incline DB Curl', met: 3.0, primary: ['biceps'], secondary: [] },
            { name: 'Concentration Curl', met: 3.0, primary: ['biceps'], secondary: [] },
        ],
        shoulders: [
            { name: 'Overhead Press', met: 5.0, primary: ['shoulders'], secondary: ['triceps'] },
            { name: 'Lateral Raise', met: 3.5, primary: ['shoulders'], secondary: [] },
            { name: 'Front Raise', met: 3.5, primary: ['shoulders'], secondary: [] },
            { name: 'Face Pull', met: 3.0, primary: ['shoulders'], secondary: ['back'] },
            { name: 'Arnold Press', met: 5.0, primary: ['shoulders'], secondary: ['triceps'] },
            { name: 'Reverse Fly', met: 3.0, primary: ['shoulders'], secondary: ['back'] },
            { name: 'Upright Row', met: 4.0, primary: ['shoulders'], secondary: ['biceps'] },
            { name: 'DB Shoulder Press', met: 5.0, primary: ['shoulders'], secondary: ['triceps'] },
        ],
        abs: [
            { name: 'Crunches', met: 3.5, primary: ['abs'], secondary: [] },
            { name: 'Plank', met: 3.0, primary: ['abs'], secondary: ['shoulders'] },
            { name: 'Hanging Leg Raise', met: 4.0, primary: ['abs'], secondary: [] },
            { name: 'Cable Crunch', met: 3.5, primary: ['abs'], secondary: [] },
            { name: 'Ab Rollout', met: 4.0, primary: ['abs'], secondary: ['shoulders'] },
            { name: 'Russian Twist', met: 3.5, primary: ['abs'], secondary: [] },
            { name: 'Bicycle Crunch', met: 3.5, primary: ['abs'], secondary: [] },
            { name: 'Decline Sit-Up', met: 3.5, primary: ['abs'], secondary: [] },
        ],
        chest: [
            { name: 'Bench Press', met: 5.0, primary: ['chest'], secondary: ['triceps', 'shoulders'] },
            { name: 'Incline Bench Press', met: 5.0, primary: ['chest'], secondary: ['shoulders', 'triceps'] },
            { name: 'DB Bench Press', met: 5.0, primary: ['chest'], secondary: ['triceps'] },
            { name: 'Incline DB Press', met: 5.0, primary: ['chest'], secondary: ['shoulders', 'triceps'] },
            { name: 'Cable Fly', met: 3.5, primary: ['chest'], secondary: [] },
            { name: 'Chest Dip', met: 5.0, primary: ['chest'], secondary: ['triceps', 'shoulders'] },
            { name: 'Push-Up', met: 3.8, primary: ['chest'], secondary: ['triceps', 'abs'] },
            { name: 'Pec Deck', met: 3.0, primary: ['chest'], secondary: [] },
            { name: 'Decline Bench Press', met: 5.0, primary: ['chest'], secondary: ['triceps'] },
        ],
        triceps: [
            { name: 'Tricep Pushdown', met: 3.5, primary: ['triceps'], secondary: [] },
            { name: 'Overhead Tricep Extension', met: 3.5, primary: ['triceps'], secondary: [] },
            { name: 'Skull Crushers', met: 3.5, primary: ['triceps'], secondary: [] },
            { name: 'Close-Grip Bench Press', met: 5.0, primary: ['triceps'], secondary: ['chest'] },
            { name: 'Tricep Dip', met: 5.0, primary: ['triceps'], secondary: ['chest', 'shoulders'] },
            { name: 'Cable Overhead Extension', met: 3.5, primary: ['triceps'], secondary: [] },
            { name: 'Kickbacks', met: 3.0, primary: ['triceps'], secondary: [] },
        ],
        back: [
            { name: 'Deadlift', met: 6.0, primary: ['back'], secondary: ['legs', 'abs'] },
            { name: 'Barbell Row', met: 5.5, primary: ['back'], secondary: ['biceps'] },
            { name: 'Pull-Up', met: 5.5, primary: ['back'], secondary: ['biceps'] },
            { name: 'Lat Pulldown', met: 4.0, primary: ['back'], secondary: ['biceps'] },
            { name: 'Seated Cable Row', met: 4.0, primary: ['back'], secondary: ['biceps'] },
            { name: 'T-Bar Row', met: 5.0, primary: ['back'], secondary: ['biceps'] },
            { name: 'DB Row', met: 4.5, primary: ['back'], secondary: ['biceps'] },
            { name: 'Face Pull', met: 3.0, primary: ['back'], secondary: ['shoulders'] },
            { name: 'Chin-Up', met: 5.5, primary: ['back'], secondary: ['biceps'] },
        ],
    };

    const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const MONTH_NAMES = ['January','February','March','April','May','June','July','August','September','October','November','December'];
    const MONTH_SHORT = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

    const STORAGE_KEY = 'gymtracker_data';
    const SETTINGS_KEY = 'gymtracker_settings';
    const NUTRITION_KEY = 'gymtracker_nutrition';
    const ROUTINES_KEY = 'gymtracker_routines';
    const WORKOUTS_KEY = 'gymtracker_workouts';

    // ---- State ----
    let data = {};       // { "2026-02-16": ["legs","chest"], ... }
    let nutrition = {};  // { "2026-02-16": { items: [{name,calories,protein},...] }, ... }
    let routines = {};   // { "chest": ["Bench Press","Incline DB Press"], "legs": ["Squat"] }
    let workouts = {};   // { "2026-02-16": [ { exercise:"Bench Press", muscle:"chest", sets:[{weight:80,reps:10},...] } ] }
    let settings = { weeklyDayGoal: 4, weeklyMuscleGoal: 2 };
    let currentFoodItems = []; // temp items being edited in modal
    let currentWorkoutExercises = []; // temp exercises being edited in modal
    let currentView = 'week';    // week | month | year | history
    let viewDate = new Date();   // reference date for navigation
    let activeRoutineMuscle = 'legs'; // currently selected muscle tab in routines modal

    // ---- Persistence ----
    function loadData() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            data = raw ? JSON.parse(raw) : {};
        } catch { data = {}; }
        try {
            const raw = localStorage.getItem(NUTRITION_KEY);
            nutrition = raw ? JSON.parse(raw) : {};
        } catch { nutrition = {}; }
        try {
            const raw = localStorage.getItem(ROUTINES_KEY);
            routines = raw ? JSON.parse(raw) : {};
        } catch { routines = {}; }
        try {
            const raw = localStorage.getItem(WORKOUTS_KEY);
            workouts = raw ? JSON.parse(raw) : {};
        } catch { workouts = {}; }
        try {
            const raw = localStorage.getItem(SETTINGS_KEY);
            if (raw) settings = { ...settings, ...JSON.parse(raw) };
        } catch { /* keep defaults */ }
        // Initialize defaults
        if (!settings.bodyWeight) settings.bodyWeight = 75;
        initDefaultRoutines();
    }
    function saveData() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    }
    function saveNutrition() {
        localStorage.setItem(NUTRITION_KEY, JSON.stringify(nutrition));
    }
    function saveRoutines() {
        localStorage.setItem(ROUTINES_KEY, JSON.stringify(routines));
    }
    function saveWorkouts() {
        localStorage.setItem(WORKOUTS_KEY, JSON.stringify(workouts));
    }
    function saveSettings() {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    }

    // ---- Initialize default routines on first load ----
    function initDefaultRoutines() {
        let changed = false;
        Object.keys(EXERCISE_DB).forEach(muscle => {
            if (!routines[muscle] || routines[muscle].length === 0) {
                routines[muscle] = EXERCISE_DB[muscle].map(e => e.name);
                changed = true;
            }
        });
        if (changed) saveRoutines();
    }

    // ---- Muscle Map SVG (mini body diagram showing targeted muscles) ----
    function muscleMapSVG(primary = [], secondary = []) {
        const b = 'rgba(255,255,255,0.06)';
        const p = '#6c5ce7';
        const s = 'rgba(108,92,231,0.35)';
        const g = (id) => primary.includes(id) ? p : secondary.includes(id) ? s : b;
        return `<svg class="muscle-map" viewBox="0 0 80 140" fill="none" xmlns="http://www.w3.org/2000/svg">
          <ellipse cx="40" cy="12" rx="7" ry="9" fill="${b}"/>
          <rect x="37" y="21" width="6" height="4" rx="1" fill="${b}"/>
          <ellipse cx="17" cy="32" rx="8" ry="5" fill="${g('shoulders')}"/>
          <ellipse cx="63" cy="32" rx="8" ry="5" fill="${g('shoulders')}"/>
          <path d="M27 27Q40 30 53 27L53 48Q40 52 27 48Z" fill="${g('chest')}"/>
          <path d="M21 34L27 34L27 52L23 52Z" fill="${g('back')}"/>
          <path d="M59 34L53 34L53 52L57 52Z" fill="${g('back')}"/>
          <rect x="31" y="48" width="18" height="20" rx="2" fill="${g('abs')}"/>
          <rect x="9" y="36" width="6" height="22" rx="3" fill="${g('biceps')}"/>
          <rect x="65" y="36" width="6" height="22" rx="3" fill="${g('biceps')}"/>
          <rect x="5" y="36" width="4" height="22" rx="2" fill="${g('triceps')}"/>
          <rect x="71" y="36" width="4" height="22" rx="2" fill="${g('triceps')}"/>
          <rect x="6" y="60" width="5" height="18" rx="2.5" fill="${b}"/>
          <rect x="69" y="60" width="5" height="18" rx="2.5" fill="${b}"/>
          <path d="M25 70L25 112Q31 116 37 112L37 70Z" fill="${g('legs')}"/>
          <path d="M43 70L43 112Q49 116 55 112L55 70Z" fill="${g('legs')}"/>
          <ellipse cx="30" cy="120" rx="4" ry="10" fill="${g('legs')}"/>
          <ellipse cx="50" cy="120" rx="4" ry="10" fill="${g('legs')}"/>
        </svg>`;
    }

    // ---- Look up exercise info from DB ----
    function getExerciseFromDB(exerciseName) {
        for (const muscle of Object.keys(EXERCISE_DB)) {
            const found = EXERCISE_DB[muscle].find(e => e.name === exerciseName);
            if (found) return { ...found, muscle };
        }
        return null;
    }

    // ---- Calorie Burn Estimation ----
    // Formula: calories = MET × bodyWeight(kg) × duration(hours)
    // We estimate duration per set: ~30-45 seconds depending on reps
    // Higher weight = more effort = slight multiplier
    // Assumes 75kg bodyweight as default (adjustable in settings)
    function getExerciseMET(exerciseName) {
        for (const muscle of Object.keys(EXERCISE_DB)) {
            const found = EXERCISE_DB[muscle].find(e => e.name === exerciseName);
            if (found) return found.met;
        }
        return 4.0; // default MET for unknown exercises
    }

    function estimateSetCalories(exerciseName, weight, reps) {
        const met = getExerciseMET(exerciseName);
        const bodyWeight = settings.bodyWeight || 75; // kg
        // Estimate time per set: base 20s + 2s per rep
        const setDurationSec = 20 + (reps * 2);
        const setDurationHours = setDurationSec / 3600;
        // Weight intensity multiplier: heavier weight = more effort
        // Scale from 1.0 (bodyweight/light) up to 1.5 (very heavy)
        const weightFactor = 1.0 + Math.min(0.5, (weight / (bodyWeight * 2)) * 0.5);
        const cal = met * bodyWeight * setDurationHours * weightFactor;
        return Math.round(cal * 10) / 10;
    }

    function estimateExerciseCalories(exerciseName, sets) {
        let total = 0;
        sets.forEach(s => {
            if (s.reps > 0) {
                total += estimateSetCalories(exerciseName, s.weight || 0, s.reps);
            }
        });
        return Math.round(total);
    }

    function estimateDayWorkoutCalories(dayExercises) {
        let total = 0;
        dayExercises.forEach(ex => {
            total += estimateExerciseCalories(ex.exercise, ex.sets);
        });
        return Math.round(total);
    }

    // ---- Nutrition Helpers ----
    function dayNutritionTotals(key) {
        const n = nutrition[key];
        if (!n || !n.items || n.items.length === 0) return { calories: 0, protein: 0, count: 0 };
        let calories = 0, protein = 0;
        n.items.forEach(it => { calories += it.calories || 0; protein += it.protein || 0; });
        return { calories, protein, count: n.items.length };
    }
    function weekNutritionTotals(monday) {
        let totalCal = 0, totalProt = 0, daysWithData = 0;
        for (let i = 0; i < 7; i++) {
            const d = new Date(monday);
            d.setDate(d.getDate() + i);
            const dt = dayNutritionTotals(dateKey(d));
            if (dt.count > 0) {
                totalCal += dt.calories;
                totalProt += dt.protein;
                daysWithData++;
            }
        }
        return { totalCal, totalProt, daysWithData, avgCal: daysWithData ? Math.round(totalCal / daysWithData) : 0, avgProt: daysWithData ? Math.round(totalProt / daysWithData) : 0 };
    }

    // ---- Date Helpers ----
    function dateKey(d) {
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const dd = String(d.getDate()).padStart(2, '0');
        return `${y}-${m}-${dd}`;
    }
    function parseKey(key) {
        const [y, m, d] = key.split('-').map(Number);
        return new Date(y, m - 1, d);
    }
    function today() {
        const n = new Date();
        return new Date(n.getFullYear(), n.getMonth(), n.getDate());
    }
    function sameDay(a, b) { return dateKey(a) === dateKey(b); }
    function isFuture(d) { return d > today(); }
    function isToday(d) { return sameDay(d, today()); }

    // Get Monday of the week containing date d (ISO week)
    function getMonday(d) {
        const dt = new Date(d);
        const day = dt.getDay();
        const diff = (day === 0 ? -6 : 1) - day;
        dt.setDate(dt.getDate() + diff);
        return new Date(dt.getFullYear(), dt.getMonth(), dt.getDate());
    }

    // Get all weeks (starting Monday) that overlap a given month
    function getMonthWeeks(year, month) {
        const first = new Date(year, month, 1);
        const last = new Date(year, month + 1, 0);
        const weeks = [];
        let mon = getMonday(first);
        while (mon <= last) {
            weeks.push(new Date(mon));
            mon.setDate(mon.getDate() + 7);
            mon = new Date(mon);
        }
        return weeks;
    }

    // ---- Week score: how many days in that week the user logged ----
    function weekDaysLogged(monday) {
        let count = 0;
        for (let i = 0; i < 7; i++) {
            const d = new Date(monday);
            d.setDate(d.getDate() + i);
            if (data[dateKey(d)] && data[dateKey(d)].length > 0) count++;
        }
        return count;
    }

    // Is the week complete (all 7 days passed)?
    function isWeekComplete(monday) {
        const sun = new Date(monday);
        sun.setDate(sun.getDate() + 6);
        return sun < today();
    }

    // Is the week in the future entirely?
    function isWeekFuture(monday) {
        return monday > today();
    }

    // Week met goal?
    function weekMetGoal(monday) {
        return weekDaysLogged(monday) >= settings.weeklyDayGoal;
    }

    // ---- Streak calc (consecutive complete weeks meeting goal) ----
    function calcStreak() {
        let streak = 0;
        let mon = getMonday(today());
        // If current week is not complete, start from previous week
        if (!isWeekComplete(mon)) {
            mon.setDate(mon.getDate() - 7);
        }
        while (true) {
            if (!isWeekComplete(mon)) break;
            if (weekMetGoal(mon)) {
                streak++;
                mon.setDate(mon.getDate() - 7);
                mon = new Date(mon);
            } else {
                break;
            }
        }
        // also check current week if it already met the goal
        const currentMon = getMonday(today());
        if (!isWeekComplete(currentMon) && weekMetGoal(currentMon)) {
            streak++;
        }
        return streak;
    }

    function calcBestStreak() {
        // gather all week mondays that are complete
        const keys = Object.keys(data).sort();
        if (keys.length === 0) return 0;
        const earliest = parseKey(keys[0]);
        let mon = getMonday(earliest);
        const endMon = getMonday(today());
        const allWeeks = [];
        while (mon <= endMon) {
            allWeeks.push(new Date(mon));
            mon.setDate(mon.getDate() + 7);
            mon = new Date(mon);
        }
        let best = 0, current = 0;
        for (const w of allWeeks) {
            if (weekMetGoal(w)) {
                current++;
                best = Math.max(best, current);
            } else {
                current = 0;
            }
        }
        return best;
    }

    // ---- Total gym days ----
    function totalDays() {
        return Object.values(data).filter(m => m && m.length > 0).length;
    }

    // ---- Month days for any given year/month ----
    function monthDays(year, month) {
        const prefix = `${year}-${String(month + 1).padStart(2, '0')}`;
        return Object.keys(data).filter(k => k.startsWith(prefix) && data[k].length > 0).length;
    }
    function thisMonthDays() {
        const now = today();
        return monthDays(now.getFullYear(), now.getMonth());
    }

    // ---- This week stats ----
    function thisWeekDays() {
        const mon = getMonday(today());
        return weekDaysLogged(mon);
    }

    // ---- Muscle balance for current week ----
    function weekMuscleCount() {
        const mon = getMonday(today());
        const counts = {};
        MUSCLES.forEach(m => counts[m.id] = 0);
        for (let i = 0; i < 7; i++) {
            const d = new Date(mon);
            d.setDate(d.getDate() + i);
            const muscles = data[dateKey(d)] || [];
            muscles.forEach(m => { if (counts[m] !== undefined) counts[m]++; });
        }
        return counts;
    }

    // ============ RENDERING ============

    const calContainer = document.getElementById('calendar-container');

    function render() {
        updateStats();
        updateStreak();
        renderCalendar();
        renderMuscleBalance();
    }

    // Count gym days in a given year
    function yearDays(year) {
        const prefix = `${year}-`;
        return Object.keys(data).filter(k => k.startsWith(prefix) && data[k].length > 0).length;
    }

    function updateStats() {
        document.getElementById('stat-total').textContent = totalDays();
        document.getElementById('stat-best').textContent = calcBestStreak();

        const periodVal = document.getElementById('stat-period');
        const periodLabel = document.getElementById('stat-period-label');

        if (currentView === 'week') {
            const mon = getMonday(viewDate);
            const logged = weekDaysLogged(mon);
            const goal = settings.weeklyDayGoal;
            const extra = logged - goal;
            if (extra > 0) {
                periodVal.innerHTML = `${logged}/${goal} <span class="stat-extra">+${extra}</span>`;
                periodVal.classList.add('golden');
            } else {
                periodVal.textContent = `${logged}/${goal}`;
                periodVal.classList.remove('golden');
            }
            periodLabel.textContent = 'This Week';
        } else if (currentView === 'month') {
            periodVal.textContent = monthDays(viewDate.getFullYear(), viewDate.getMonth());
            periodVal.classList.remove('golden');
            periodLabel.textContent = 'This Month';
        } else if (currentView === 'history') {
            // Total workouts this month
            const prefix = `${viewDate.getFullYear()}-${String(viewDate.getMonth() + 1).padStart(2, '0')}`;
            const monthWorkouts = Object.keys(workouts).filter(k => k.startsWith(prefix)).length;
            periodVal.textContent = monthWorkouts;
            periodVal.classList.remove('golden');
            periodLabel.textContent = 'Workouts';
        } else {
            periodVal.textContent = yearDays(viewDate.getFullYear());
            periodVal.classList.remove('golden');
            periodLabel.textContent = 'This Year';
        }
    }

    function updateStreak() {
        const s = calcStreak();
        document.getElementById('streak-count').textContent = s;
    }

    function renderCalendar() {
        if (currentView === 'week') renderWeek();
        else if (currentView === 'month') renderMonth();
        else if (currentView === 'year') renderYear();
        else if (currentView === 'history') renderHistory();
        updatePeriodLabel();
    }

    function updatePeriodLabel() {
        const label = document.getElementById('period-label');
        if (currentView === 'week') {
            const mon = getMonday(viewDate);
            const sun = new Date(mon); sun.setDate(sun.getDate() + 6);
            label.textContent = `${mon.getDate()} ${MONTH_SHORT[mon.getMonth()]} – ${sun.getDate()} ${MONTH_SHORT[sun.getMonth()]} ${sun.getFullYear()}`;
        } else if (currentView === 'month') {
            label.textContent = `${MONTH_NAMES[viewDate.getMonth()]} ${viewDate.getFullYear()}`;
        } else if (currentView === 'year') {
            label.textContent = `${viewDate.getFullYear()}`;
        } else if (currentView === 'history') {
            label.textContent = `${MONTH_NAMES[viewDate.getMonth()]} ${viewDate.getFullYear()}`;
        }
    }

    // ---- WEEK VIEW ----
    function getWeekProgress(monday) {
        const counts = {};
        MUSCLES.forEach(m => counts[m.id] = 0);
        for (let i = 0; i < 7; i++) {
            const d = new Date(monday);
            d.setDate(d.getDate() + i);
            const muscles = data[dateKey(d)] || [];
            muscles.forEach(m => { if (counts[m] !== undefined) counts[m]++; });
        }
        const progress = {};
        MUSCLES.forEach(m => {
            progress[m.id] = Math.min(1, counts[m.id] / settings.weeklyMuscleGoal);
        });
        return progress;
    }

    function buildFigureSVG(p) {
        // Lerp helper
        const L = (a, b, t) => Math.round((a + (b - a) * t) * 100) / 100;
        // Muscle color by progress 0..1
        function mc(t) {
            if (t <= 0) return '#1e1e3a';
            if (t < 0.5) return '#e17055';
            if (t < 1) return '#fdcb6e';
            return '#00b894';
        }
        // Skin/base color that also shifts slightly
        function sc(t) {
            if (t <= 0) return '#1a1a32';
            return '#1e1e3a';
        }
        function mo(t) { return t <= 0 ? 0.5 : L(0.6, 1, t); }
        const gf = (t) => t >= 1 ? 'filter="url(#muscleGlow)"' : '';

        const overall = MUSCLES.reduce((s, m) => s + p[m.id], 0) / MUSCLES.length;

        // Face expression
        let face;
        if (overall < 0.2) {
            face = `<circle cx="63" cy="22" r="1.5" fill="#6c5ce7"/>
                    <circle cx="77" cy="22" r="1.5" fill="#6c5ce7"/>
                    <line x1="64" y1="31" x2="76" y2="31" stroke="#6c5ce7" stroke-width="1.3" stroke-linecap="round"/>`;
        } else if (overall < 0.5) {
            face = `<circle cx="63" cy="22" r="1.8" fill="#6c5ce7"/>
                    <circle cx="77" cy="22" r="1.8" fill="#6c5ce7"/>
                    <path d="M64 30 Q70 33 76 30" fill="none" stroke="#6c5ce7" stroke-width="1.3" stroke-linecap="round"/>`;
        } else if (overall < 1) {
            face = `<circle cx="63" cy="21" r="2" fill="#a29bfe"/>
                    <circle cx="77" cy="21" r="2" fill="#a29bfe"/>
                    <path d="M63 29 Q70 36 77 29" fill="none" stroke="#a29bfe" stroke-width="1.5" stroke-linecap="round"/>`;
        } else {
            face = `<rect x="57" y="18" width="12" height="8" rx="2.5" fill="#0a0a1a" stroke="#00b894" stroke-width="1"/>
                    <rect x="71" y="18" width="12" height="8" rx="2.5" fill="#0a0a1a" stroke="#00b894" stroke-width="1"/>
                    <line x1="69" y1="22" x2="71" y2="22" stroke="#00b894" stroke-width="0.8"/>
                    <path d="M61 29 Q70 39 79 29" fill="none" stroke="#00b894" stroke-width="2" stroke-linecap="round"/>`;
        }

        // Aura glow for 100%
        const aura = overall >= 1 ? `<circle cx="70" cy="140" r="90" fill="none" stroke="#00b894" stroke-width="0.5" opacity="0.3">
            <animate attributeName="r" values="85;95;85" dur="2s" repeatCount="indefinite"/>
            <animate attributeName="opacity" values="0.3;0.15;0.3" dur="2s" repeatCount="indefinite"/>
        </circle>` : '';

        // Composite arm progress for overall arm thickness
        const armP = Math.max(p.biceps, p.triceps, 0);
        const shW = L(0, 8, p.shoulders);

        // Upper arm widths (base 3px thin noodle → 12px swole)
        const uaW = L(3, 13, armP);    // upper arm half-width at widest
        const uaWn = L(2.5, 8, armP);  // upper arm at narrow ends
        const faW = L(2, 8, armP);     // forearm half-width
        const faWn = L(1.5, 4, armP);  // forearm at wrist

        // Leg widths
        const thW = L(4, 18, p.legs);   // thigh half-width at widest
        const thWn = L(3, 10, p.legs);  // thigh at knee
        const thWt = L(3, 12, p.legs);  // thigh at top
        const caW = L(2.5, 11, p.legs); // calf half-width at widest
        const caWn = L(1.5, 5, p.legs); // calf at ankle

        // Torso width
        const torW = L(10, 22, Math.max(p.chest, p.back, p.abs * 0.5));

        // Arm anchor points (shoulder ends)
        const lsx = 42 - shW; const rsx = 98 + shW; const sy = 52;
        // Elbow
        const lex = 30 - shW; const rex = 110 + shW; const ey = 100;
        // Wrist
        const lwx = 28 - shW; const rwx = 112 + shW; const wy = 148;

        const svg = `<svg viewBox="0 0 140 280" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto">
        <defs>
            <filter id="muscleGlow">
                <feGaussianBlur stdDeviation="2.5" result="b"/>
                <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
            </filter>
        </defs>

        ${aura}

        <!-- ===== LEFT LEG (shaped path) ===== -->
        <path d="
            M${58 - thWt} 144
            Q${54 - thW} 175 ${54 - thWn} 214
            L${54 - caWn} 214
            Q${54 - caW} 236 ${52 - caWn} 258
            L${52 + caWn} 258
            Q${54 + caW} 236 ${54 + caWn} 214
            L${54 + thWn} 214
            Q${54 + thW} 175 ${58 + thWt} 144
            Z"
            fill="${sc(p.legs)}" stroke="#2a2a4a" stroke-width="0.8"/>
        <!-- Left quad muscle highlight -->
        <path d="
            M${58 - L(1,thWt-2,p.legs)} 148
            Q${54 - L(1,thW-1,p.legs)} 175 ${54 - L(0.5,thWn-2,p.legs)} 210
            L${54 + L(0.5,thWn-2,p.legs)} 210
            Q${54 + L(1,thW-1,p.legs)} 175 ${58 + L(1,thWt-2,p.legs)} 148
            Z"
            fill="${mc(p.legs)}" opacity="${p.legs > 0 ? mo(p.legs) * 0.6 : 0}" ${gf(p.legs)}/>
        <!-- Left calf muscle highlight -->
        <path d="
            M${54 - L(0.5,caWn,p.legs)} 216
            Q${54 - L(0.5,caW,p.legs)} 234 ${52 - L(0.3,caWn*0.6,p.legs)} 252
            L${52 + L(0.3,caWn*0.6,p.legs)} 252
            Q${54 + L(0.5,caW,p.legs)} 234 ${54 + L(0.5,caWn,p.legs)} 216
            Z"
            fill="${mc(p.legs)}" opacity="${p.legs > 0 ? mo(p.legs) * 0.5 : 0}" ${gf(p.legs)}/>

        <!-- ===== RIGHT LEG (shaped path) ===== -->
        <path d="
            M${82 - thWt} 144
            Q${86 - thW} 175 ${86 - thWn} 214
            L${86 - caWn} 214
            Q${86 - caW} 236 ${88 - caWn} 258
            L${88 + caWn} 258
            Q${86 + caW} 236 ${86 + caWn} 214
            L${86 + thWn} 214
            Q${86 + thW} 175 ${82 + thWt} 144
            Z"
            fill="${sc(p.legs)}" stroke="#2a2a4a" stroke-width="0.8"/>
        <!-- Right quad highlight -->
        <path d="
            M${82 - L(1,thWt-2,p.legs)} 148
            Q${86 - L(1,thW-1,p.legs)} 175 ${86 - L(0.5,thWn-2,p.legs)} 210
            L${86 + L(0.5,thWn-2,p.legs)} 210
            Q${86 + L(1,thW-1,p.legs)} 175 ${82 + L(1,thWt-2,p.legs)} 148
            Z"
            fill="${mc(p.legs)}" opacity="${p.legs > 0 ? mo(p.legs) * 0.6 : 0}" ${gf(p.legs)}/>
        <!-- Right calf highlight -->
        <path d="
            M${86 - L(0.5,caWn,p.legs)} 216
            Q${86 - L(0.5,caW,p.legs)} 234 ${88 - L(0.3,caWn*0.6,p.legs)} 252
            L${88 + L(0.3,caWn*0.6,p.legs)} 252
            Q${86 + L(0.5,caW,p.legs)} 234 ${86 + L(0.5,caWn,p.legs)} 216
            Z"
            fill="${mc(p.legs)}" opacity="${p.legs > 0 ? mo(p.legs) * 0.5 : 0}" ${gf(p.legs)}/>

        <!-- Feet -->
        <ellipse cx="52" cy="260" rx="${L(5,9,p.legs)}" ry="4" fill="#1a1a32" stroke="#2a2a4a" stroke-width="0.8"/>
        <ellipse cx="88" cy="260" rx="${L(5,9,p.legs)}" ry="4" fill="#1a1a32" stroke="#2a2a4a" stroke-width="0.8"/>

        <!-- ===== TORSO (shaped body) ===== -->
        <path d="
            M${70 - torW} 52
            Q${70 - torW - L(0,4,p.back)} 90 ${70 - L(8,14,Math.max(p.abs,p.back))} 140
            L${70 + L(8,14,Math.max(p.abs,p.back))} 140
            Q${70 + torW + L(0,4,p.back)} 90 ${70 + torW} 52
            Z"
            fill="#181832" stroke="#2a2a4a" stroke-width="0.8"/>

        <!-- BACK / LATS — V-taper overlay -->
        ${p.back > 0 ? `
        <path d="M${70 - L(2,torW-1,p.back)} 56
                 Q${70 - L(3,torW+5,p.back)} 88 ${70 - L(2,12,p.back)} 132
                 L70 132 L70 56 Z"
            fill="${mc(p.back)}" opacity="${mo(p.back) * 0.45}" ${gf(p.back)}/>
        <path d="M${70 + L(2,torW-1,p.back)} 56
                 Q${70 + L(3,torW+5,p.back)} 88 ${70 + L(2,12,p.back)} 132
                 L70 132 L70 56 Z"
            fill="${mc(p.back)}" opacity="${mo(p.back) * 0.45}" ${gf(p.back)}/>` : ''}

        <!-- CHEST — pec shapes -->
        ${p.chest > 0 ? `
        <ellipse cx="${65}" cy="70"
                 rx="${L(1,torW-5,p.chest)}" ry="${L(1,12,p.chest)}"
                 fill="${mc(p.chest)}" opacity="${mo(p.chest) * 0.6}" ${gf(p.chest)}/>
        <ellipse cx="${75}" cy="70"
                 rx="${L(1,torW-5,p.chest)}" ry="${L(1,12,p.chest)}"
                 fill="${mc(p.chest)}" opacity="${mo(p.chest) * 0.6}" ${gf(p.chest)}/>
        ${p.chest > 0.3 ? `<line x1="70" y1="${L(64,60,p.chest)}" x2="70" y2="${L(74,80,p.chest)}" stroke="${mc(p.chest)}" stroke-width="0.6" opacity="0.4"/>` : ''}` : ''}

        <!-- ABS — six-pack blocks -->
        ${[0,1,2].map(i => {
            const y = 94 + i * L(10,15,p.abs);
            const w = L(0, 9, p.abs);
            const h = L(0, 11, p.abs);
            if (w < 0.5) return '';
            return `<rect x="${70 - w - 1}" y="${y}" width="${w}" height="${h}" rx="${L(1,3,p.abs)}"
                fill="${mc(p.abs)}" opacity="${mo(p.abs) * 0.65}" ${gf(p.abs)}/>
                <rect x="${71}" y="${y}" width="${w}" height="${h}" rx="${L(1,3,p.abs)}"
                fill="${mc(p.abs)}" opacity="${mo(p.abs) * 0.65}" ${gf(p.abs)}/>`;
        }).join('')}
        ${p.abs > 0.2 ? `<line x1="70" y1="92" x2="70" y2="${92 + L(5,46,p.abs)}" stroke="${mc(p.abs)}" stroke-width="0.5" opacity="0.35"/>` : ''}

        <!-- ===== LEFT UPPER ARM (shaped) ===== -->
        <path d="
            M${lsx - uaWn} ${sy}
            Q${lex - uaW} ${(sy+ey)/2} ${lex - uaWn} ${ey}
            L${lex + uaWn} ${ey}
            Q${lex + uaW*0.5} ${(sy+ey)/2} ${lsx + uaWn} ${sy}
            Z"
            fill="${sc(armP)}" stroke="#2a2a4a" stroke-width="0.8"/>
        <!-- Bicep bulge -->
        ${p.biceps > 0 ? `
        <path d="
            M${lsx - L(0.5,uaWn-1,p.biceps)} ${sy+4}
            Q${lex - L(0.5,uaW-1,p.biceps)} ${(sy+ey)/2} ${lex - L(0.3,uaWn-1,p.biceps)} ${ey-4}
            L${lex + L(0.3,uaWn*0.3,p.biceps)} ${ey-4}
            Q${lex + L(0.3,uaW*0.2,p.biceps)} ${(sy+ey)/2} ${lsx + L(0.3,uaWn*0.3,p.biceps)} ${sy+4}
            Z"
            fill="${mc(p.biceps)}" opacity="${mo(p.biceps) * 0.55}" ${gf(p.biceps)}/>` : ''}
        <!-- Tricep bulge -->
        ${p.triceps > 0 ? `
        <path d="
            M${lsx + L(0.3,uaWn*0.3,p.triceps)} ${sy+6}
            Q${lex + L(0.5,uaW-1,p.triceps)} ${(sy+ey)/2+4} ${lex + L(0.3,uaWn-1,p.triceps)} ${ey-2}
            L${lex + L(0.1,uaWn*0.1,p.triceps)} ${ey-2}
            Q${lex + L(0.2,uaW*0.1,p.triceps)} ${(sy+ey)/2+4} ${lsx + L(0.1,uaWn*0.1,p.triceps)} ${sy+6}
            Z"
            fill="${mc(p.triceps)}" opacity="${mo(p.triceps) * 0.55}" ${gf(p.triceps)}/>` : ''}

        <!-- ===== RIGHT UPPER ARM (shaped) ===== -->
        <path d="
            M${rsx - uaWn} ${sy}
            Q${rex - uaW*0.5} ${(sy+ey)/2} ${rex - uaWn} ${ey}
            L${rex + uaWn} ${ey}
            Q${rex + uaW} ${(sy+ey)/2} ${rsx + uaWn} ${sy}
            Z"
            fill="${sc(armP)}" stroke="#2a2a4a" stroke-width="0.8"/>
        <!-- Bicep bulge -->
        ${p.biceps > 0 ? `
        <path d="
            M${rsx + L(0.5,uaWn-1,p.biceps)} ${sy+4}
            Q${rex + L(0.5,uaW-1,p.biceps)} ${(sy+ey)/2} ${rex + L(0.3,uaWn-1,p.biceps)} ${ey-4}
            L${rex - L(0.3,uaWn*0.3,p.biceps)} ${ey-4}
            Q${rex - L(0.3,uaW*0.2,p.biceps)} ${(sy+ey)/2} ${rsx - L(0.3,uaWn*0.3,p.biceps)} ${sy+4}
            Z"
            fill="${mc(p.biceps)}" opacity="${mo(p.biceps) * 0.55}" ${gf(p.biceps)}/>` : ''}
        <!-- Tricep bulge -->
        ${p.triceps > 0 ? `
        <path d="
            M${rsx - L(0.3,uaWn*0.3,p.triceps)} ${sy+6}
            Q${rex - L(0.5,uaW-1,p.triceps)} ${(sy+ey)/2+4} ${rex - L(0.3,uaWn-1,p.triceps)} ${ey-2}
            L${rex - L(0.1,uaWn*0.1,p.triceps)} ${ey-2}
            Q${rex - L(0.2,uaW*0.1,p.triceps)} ${(sy+ey)/2+4} ${rsx - L(0.1,uaWn*0.1,p.triceps)} ${sy+6}
            Z"
            fill="${mc(p.triceps)}" opacity="${mo(p.triceps) * 0.55}" ${gf(p.triceps)}/>` : ''}

        <!-- ===== LEFT FOREARM (shaped) ===== -->
        <path d="
            M${lex - faW} ${ey}
            Q${(lex+lwx)/2 - faW} ${(ey+wy)/2} ${lwx - faWn} ${wy}
            L${lwx + faWn} ${wy}
            Q${(lex+lwx)/2 + faW*0.5} ${(ey+wy)/2} ${lex + faW*0.6} ${ey}
            Z"
            fill="${sc(armP)}" stroke="#2a2a4a" stroke-width="0.7"/>

        <!-- ===== RIGHT FOREARM (shaped) ===== -->
        <path d="
            M${rex + faW} ${ey}
            Q${(rex+rwx)/2 + faW} ${(ey+wy)/2} ${rwx + faWn} ${wy}
            L${rwx - faWn} ${wy}
            Q${(rex+rwx)/2 - faW*0.5} ${(ey+wy)/2} ${rex - faW*0.6} ${ey}
            Z"
            fill="${sc(armP)}" stroke="#2a2a4a" stroke-width="0.7"/>

        <!-- Hands -->
        <circle cx="${lwx}" cy="${wy+2}" r="${L(3,5.5,armP)}" fill="#1a1a32" stroke="#2a2a4a" stroke-width="0.8"/>
        <circle cx="${rwx}" cy="${wy+2}" r="${L(3,5.5,armP)}" fill="#1a1a32" stroke="#2a2a4a" stroke-width="0.8"/>

        <!-- ===== SHOULDERS (deltoid caps) ===== -->
        <ellipse cx="${lsx}" cy="${sy}"
                 rx="${L(3, 14, p.shoulders)}" ry="${L(3, 10, p.shoulders)}"
                 fill="${p.shoulders > 0 ? mc(p.shoulders) : sc(0)}" opacity="${p.shoulders > 0 ? mo(p.shoulders) : 0.5}"
                 stroke="#2a2a4a" stroke-width="0.5" ${gf(p.shoulders)}/>
        <ellipse cx="${rsx}" cy="${sy}"
                 rx="${L(3, 14, p.shoulders)}" ry="${L(3, 10, p.shoulders)}"
                 fill="${p.shoulders > 0 ? mc(p.shoulders) : sc(0)}" opacity="${p.shoulders > 0 ? mo(p.shoulders) : 0.5}"
                 stroke="#2a2a4a" stroke-width="0.5" ${gf(p.shoulders)}/>

        <!-- ===== NECK & HEAD ===== -->
        <rect x="${70 - L(2.5, 5, Math.max(p.shoulders,p.chest))}" y="40"
              width="${L(5, 10, Math.max(p.shoulders,p.chest))}" height="12" rx="3"
              fill="#181832" stroke="#2a2a4a" stroke-width="0.6"/>
        <!-- Traps -->
        ${(p.back > 0.3 || p.shoulders > 0.3) ? `
        <path d="M${63 - L(0,5,p.shoulders)} 48 Q70 ${L(44,38,Math.max(p.back,p.shoulders))} ${77 + L(0,5,p.shoulders)} 48"
            fill="${mc(Math.max(p.back, p.shoulders))}" opacity="${L(0,0.4,Math.max(p.back,p.shoulders))}"/>` : ''}
        <!-- Head -->
        <circle cx="70" cy="24" r="16" fill="#0e0e24" stroke="#3a3a6a" stroke-width="1.2"/>
        ${face}

        </svg>`;
        return svg;
    }

    function renderWeek() {
        const mon = getMonday(viewDate);
        const progress = getWeekProgress(mon);
        const overall = MUSCLES.reduce((s, m) => s + progress[m.id], 0) / MUSCLES.length;
        const pct = Math.round(overall * 100);

        let html = '<div class="week-layout">';
        html += '<div class="week-days">';
        for (let i = 0; i < 7; i++) {
            const d = new Date(mon);
            d.setDate(d.getDate() + i);
            const key = dateKey(d);
            const muscles = data[key] || [];
            const logged = muscles.length > 0;
            const missed = !logged && !isFuture(d) && !isToday(d);
            const future = isFuture(d);
            const todayClass = isToday(d) ? ' day-today' : '';
            let statusClass = future ? ' day-future' : (logged ? ' day-logged' : (missed ? ' day-missed' : ''));
            html += `<div class="week-day${statusClass}${todayClass}" data-date="${key}">`;
            html += `<div class="day-num">${d.getDate()}</div>`;
            html += `<div class="day-info">`;
            html += `<div class="day-name">${DAY_NAMES[i]}${isToday(d) ? ' · Today' : ''}</div>`;
            if (logged) {
                html += `<div class="day-muscles">`;
                muscles.forEach(m => {
                    const mu = MUSCLES.find(x => x.id === m);
                    html += `<span class="muscle-tag" data-muscle="${m}">${mu ? mu.icon : ''} ${mu ? mu.label : m}</span>`;
                });
                html += `</div>`;
            } else if (missed) {
                html += `<div class="day-no-tag">Rest day</div>`;
            } else {
                html += `<div class="day-no-tag">Tap to log</div>`;
            }
            // Nutrition info
            const dayNut = dayNutritionTotals(key);
            if (dayNut.count > 0) {
                html += `<div class="day-nutrition">`;
                html += `<span class="nutrition-badge cal">🔥 ${dayNut.calories.toLocaleString()} cal</span>`;
                html += `<span class="nutrition-badge prot">🥩 ${dayNut.protein}g</span>`;
                html += `<span class="nutrition-badge items">📋 ${dayNut.count} item${dayNut.count > 1 ? 's' : ''}</span>`;
                html += `</div>`;
            }
            // Workout burn info
            const dayW = workouts[key] || [];
            if (dayW.length > 0) {
                const burned = estimateDayWorkoutCalories(dayW);
                html += `<div class="day-nutrition">`;
                html += `<span class="nutrition-badge burn">🏋️ ~${burned} cal burned</span>`;
                html += `</div>`;
            }
            html += `</div></div>`;
        }
        html += '</div>'; // close week-days

        // Figure panel
        html += '<div class="week-figure">';
        html += '<div class="figure-label">WEEK BODY</div>';
        html += buildFigureSVG(progress);
        html += `<div class="figure-pct"><span class="figure-pct-num">${pct}%</span><span class="figure-pct-label">power</span></div>`;

        // Mini legend
        html += '<div class="figure-legend">';
        MUSCLES.forEach(m => {
            const v = progress[m.id];
            const col = v <= 0 ? '#2d2d5a' : v < 0.5 ? '#e17055' : v < 1 ? '#fdcb6e' : '#00b894';
            html += `<div class="legend-item"><span class="legend-dot" style="background:${col}"></span><span>${m.label}</span></div>`;
        });
        html += '</div>';
        html += '</div>'; // close week-figure
        html += '</div>'; // close week-layout

        // Weekly nutrition summary
        const weekNut = weekNutritionTotals(mon);
        if (weekNut.daysWithData > 0) {
            html += '<div class="week-nutrition-summary">';
            html += '<h3>🍽️ Weekly Nutrition</h3>';
            html += '<div class="nutrition-stats-grid">';
            html += `<div class="nutrition-stat"><span class="nutrition-stat-value">${weekNut.totalCal.toLocaleString()}</span><span class="nutrition-stat-label">Total Calories</span></div>`;
            html += `<div class="nutrition-stat"><span class="nutrition-stat-value">${weekNut.totalProt}g</span><span class="nutrition-stat-label">Total Protein</span></div>`;
            html += `<div class="nutrition-stat"><span class="nutrition-stat-value">${weekNut.avgCal.toLocaleString()}</span><span class="nutrition-stat-label">Avg Cal/Day</span></div>`;
            html += `<div class="nutrition-stat"><span class="nutrition-stat-value">${weekNut.avgProt}g</span><span class="nutrition-stat-label">Avg Prot/Day</span></div>`;
            html += '</div></div>';
        }

        calContainer.innerHTML = html;
        calContainer.querySelectorAll('.week-day').forEach(el => {
            el.addEventListener('click', () => openDayModal(el.dataset.date));
        });
    }

    // ---- MONTH VIEW ----
    function renderMonth() {
        const year = viewDate.getFullYear();
        const month = viewDate.getMonth();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const firstDow = new Date(year, month, 1).getDay();
        // Monday=0 index
        let startIdx = firstDow - 1;
        if (startIdx < 0) startIdx = 6;

        // Build flat array of Date objects (including adjacent-month days)
        const cells = [];
        // Previous month padding
        if (startIdx > 0) {
            const prevMonthDays = new Date(year, month, 0).getDate();
            for (let i = startIdx - 1; i >= 0; i--) {
                cells.push(new Date(year, month - 1, prevMonthDays - i));
            }
        }
        // Current month
        for (let day = 1; day <= daysInMonth; day++) cells.push(new Date(year, month, day));
        // Next month padding
        let nextDay = 1;
        while (cells.length % 7 !== 0) {
            cells.push(new Date(year, month + 1, nextDay++));
        }

        let html = '<div class="month-view">';
        // Header: Mon-Sun + Status column
        html += '<div class="month-header-row">';
        DAY_NAMES.forEach(n => html += `<div class="month-header-day">${n}</div>`);
        html += '<div class="month-header-day month-header-status">Goal</div>';
        html += '</div>';

        // Rows of 7 days + status
        for (let row = 0; row < cells.length; row += 7) {
            const rowCells = cells.slice(row, row + 7);
            // Count logged days across full week (all 7 days)
            let rowLogged = 0;
            html += '<div class="month-row">';
            rowCells.forEach(d => {
                const key = dateKey(d);
                const muscles = data[key] || [];
                const logged = muscles.length > 0;
                if (logged) rowLogged++;
                const isOtherMonth = d.getMonth() !== month;
                const missed = !logged && !isFuture(d) && !isToday(d);
                const todayClass = isToday(d) ? ' day-today' : '';
                const otherClass = isOtherMonth ? ' other-month' : '';
                let statusClass = logged ? ' day-logged' : (missed ? ' day-missed' : '');
                html += `<div class="month-cell${statusClass}${todayClass}${otherClass}" data-date="${key}">`;
                html += `<span>${d.getDate()}</span>`;
                if (logged) {
                    html += '<div class="month-cell-icons">';
                    muscles.forEach(m => {
                        const mu = MUSCLES.find(x => x.id === m);
                        if (mu) html += `<span class="month-muscle-icon" data-muscle="${m}">${mu.icon}</span>`;
                    });
                    html += '</div>';
                }
                html += '</div>';
            });

            // Week status cell
            const goal = settings.weeklyDayGoal;
            const extra = rowLogged - goal;
            // Check if all days in this row are future
            const allFuture = rowCells.every(d => isFuture(d));
            let statusHtml;
            if (allFuture) {
                statusHtml = `<span class="row-status future">${rowLogged}/${goal}</span>`;
            } else if (extra > 0) {
                statusHtml = `<span class="row-status gold">${rowLogged}/${goal} <small>+${extra}</small></span>`;
            } else if (rowLogged >= goal) {
                statusHtml = `<span class="row-status met">${rowLogged}/${goal}</span>`;
            } else {
                statusHtml = `<span class="row-status">${rowLogged}/${goal}</span>`;
            }
            // Weekly calories
            const rowMon = getMonday(rowCells[0]);
            const rowNut = weekNutritionTotals(rowMon);
            if (rowNut.daysWithData > 0) {
                statusHtml += `<span class="row-nutrition">🔥${rowNut.totalCal.toLocaleString()}</span>`;
            }
            html += `<div class="month-status-cell">${statusHtml}</div>`;

            html += '</div>'; // close month-row
        }

        html += '</div>';
        calContainer.innerHTML = html;
        calContainer.querySelectorAll('.month-cell:not(.empty)').forEach(el => {
            el.addEventListener('click', () => openDayModal(el.dataset.date));
        });
    }

    // ---- YEAR VIEW ----
    function renderYear() {
        const year = viewDate.getFullYear();
        let html = '<div class="year-view">';
        for (let m = 0; m < 12; m++) {
            const weeks = getMonthWeeks(year, m);
            // For each week, determine status
            let goodWeeks = 0, totalComplete = 0, futureAll = true;
            const weekStatuses = weeks.map(monday => {
                if (isWeekFuture(monday)) return 'future';
                futureAll = false;
                const complete = isWeekComplete(monday);
                const logged = weekDaysLogged(monday);
                const met = logged >= settings.weeklyDayGoal;
                const exceeded = logged > settings.weeklyDayGoal;
                if (complete || isToday(new Date(monday.getTime() + 6 * 86400000)) || monday <= today()) {
                    totalComplete++;
                    if (met) goodWeeks++;
                }
                if (isWeekFuture(monday)) return 'future';
                return exceeded ? 'gold' : met ? 'green' : 'red';
            });

            // Month color: based on ratio of good weeks
            let monthClass, monthLabel;
            if (futureAll || totalComplete === 0) {
                monthClass = 'ym-future';
                monthLabel = 'Upcoming';
            } else {
                const ratio = goodWeeks / totalComplete;
                if (ratio >= 1) { monthClass = 'ym-gold'; monthLabel = '⭐ Perfect'; }
                else if (ratio >= 0.75) { monthClass = 'ym-green'; monthLabel = 'Great'; }
                else if (ratio >= 0.5) { monthClass = 'ym-orange'; monthLabel = 'Mixed'; }
                else { monthClass = 'ym-red'; monthLabel = 'Missed'; }
            }

            html += `<div class="year-month" data-month="${m}">`;
            html += `<div class="year-month-name">${MONTH_SHORT[m]}</div>`;
            html += '<div class="year-month-weeks">';
            weekStatuses.forEach(ws => {
                const cls = ws === 'gold' ? 'wk-gold' : ws === 'green' ? 'wk-green' : ws === 'red' ? 'wk-red' : 'wk-future';
                html += `<div class="year-week-block ${cls}"></div>`;
            });
            html += '</div>';
            html += `<span class="year-month-status ${monthClass}">${monthLabel}</span>`;
            html += '</div>';
        }
        html += '</div>';
        calContainer.innerHTML = html;

        // Click month to navigate to month view
        calContainer.querySelectorAll('.year-month').forEach(el => {
            el.addEventListener('click', () => {
                const m = parseInt(el.dataset.month);
                viewDate = new Date(year, m, 1);
                currentView = 'month';
                setActiveViewBtn('month');
                render();
            });
        });
    }

    // ---- HISTORY VIEW ----
    function renderHistory() {
        const year = viewDate.getFullYear();
        const month = viewDate.getMonth();
        const prefix = `${year}-${String(month + 1).padStart(2, '0')}`;

        // Gather all days with data or workouts in this month
        const allDays = new Set();
        Object.keys(data).filter(k => k.startsWith(prefix)).forEach(k => allDays.add(k));
        Object.keys(workouts).filter(k => k.startsWith(prefix)).forEach(k => allDays.add(k));
        const sortedDays = Array.from(allDays).sort().reverse();

        // Compute all-time personal records (max weight per exercise)
        const allTimePR = {};
        Object.values(workouts).forEach(dayExs => {
            dayExs.forEach(ex => {
                const maxW = ex.sets.reduce((m, s) => Math.max(m, s.weight || 0), 0);
                if (!allTimePR[ex.exercise] || maxW > allTimePR[ex.exercise]) {
                    allTimePR[ex.exercise] = maxW;
                }
            });
        });

        let html = '<div class="history-view">';

        if (sortedDays.length === 0) {
            html += '<div class="history-empty">No workout history this month</div>';
        } else {
            sortedDays.forEach(key => {
                const d = parseKey(key);
                const dayName = DAY_NAMES[(d.getDay() + 6) % 7];
                const muscles = data[key] || [];
                const dayWorkouts = workouts[key] || [];
                const dayNut = dayNutritionTotals(key);

                html += '<div class="history-day">';
                html += '<div class="history-day-header">';
                html += `<div><span class="history-date">${dayName}, ${d.getDate()} ${MONTH_NAMES[d.getMonth()]}</span>`;
                if (dayNut.count > 0) {
                    html += `<span class="history-date-sub">🔥 ${dayNut.calories.toLocaleString()} cal · 🥩 ${dayNut.protein}g</span>`;
                }
                html += `</div>`;
                if (muscles.length > 0) {
                    html += '<div class="history-muscles">';
                    muscles.forEach(m => {
                        const mu = MUSCLES.find(x => x.id === m);
                        if (mu) html += `<span class="history-muscle-tag">${mu.label}</span>`;
                    });
                    html += '</div>';
                }
                html += '</div>';

                if (dayWorkouts.length > 0) {
                    const dayBurn = estimateDayWorkoutCalories(dayWorkouts);
                    html += '<div class="history-exercises">';
                    dayWorkouts.forEach(ex => {
                        const maxW = ex.sets.reduce((m, s) => Math.max(m, s.weight || 0), 0);
                        const isPR = maxW > 0 && maxW >= (allTimePR[ex.exercise] || 0);
                        const exBurn = estimateExerciseCalories(ex.exercise, ex.sets);
                        html += '<div class="history-exercise">';
                        html += `<div class="history-exercise-name">${ex.exercise}`;
                        if (isPR) html += `<span class="history-pr-badge">PR</span>`;
                        html += `<span class="history-burn-badge">🔥 ~${exBurn} cal</span>`;
                        html += `</div>`;
                        html += '<div class="history-sets">';
                        ex.sets.forEach((s, i) => {
                            html += `<span class="history-set-pill"><span class="set-weight">${s.weight || 0}kg</span> × <span class="set-reps">${s.reps || 0}</span></span>`;
                        });
                        html += '</div></div>';
                    });
                    html += `<div class="history-day-burn">🔥 Total burned: ~${dayBurn} cal</div>`;
                    html += '</div>';
                } else {
                    html += '<div class="history-no-exercises">No exercises logged</div>';
                }
                html += '</div>';
            });
        }

        html += '</div>';
        calContainer.innerHTML = html;

        // Hide muscle balance in history view
        document.getElementById('muscle-balance').style.display = 'none';
    }

    // ---- MUSCLE BALANCE ----
    function renderMuscleBalance() {
        // Show muscle balance again if hidden by history view
        document.getElementById('muscle-balance').style.display = '';
        const counts = weekMuscleCount();
        const goal = settings.weeklyMuscleGoal;
        const grid = document.getElementById('balance-grid');
        const reminders = document.getElementById('reminders');

        let gridHtml = '';
        MUSCLES.forEach(m => {
            const c = counts[m.id];
            const pct = Math.min(100, (c / goal) * 100);
            const color = c >= goal ? 'var(--green)' : c > 0 ? 'var(--yellow)' : 'var(--red)';
            gridHtml += `<div class="balance-item">
                <span class="balance-label">${m.icon} ${m.label}</span>
                <div class="balance-bar-wrap"><div class="balance-bar" style="width:${pct}%;background:${color}"></div></div>
                <span class="balance-count">${c}/${goal}</span>
            </div>`;
        });
        grid.innerHTML = gridHtml;

        // Reminders
        let remHtml = '';
        const missing = MUSCLES.filter(m => counts[m.id] < goal);
        const daysLeft = 7 - ((today().getDay() + 6) % 7 + 1);  // days left in week (Mon-based)
        if (missing.length > 0 && daysLeft >= 0) {
            const names = missing.map(m => m.label).join(', ');
            remHtml += `<div class="reminder">⚠️ You still need: <strong>${names}</strong> (${daysLeft + 1} day${daysLeft !== 0 ? 's' : ''} left this week)</div>`;
        }
        const weekLogged = thisWeekDays();
        const extra = weekLogged - settings.weeklyDayGoal;
        if (extra > 0) {
            remHtml += `<div class="reminder gold">🏆 Golden week! You exceeded your goal by +${extra} day${extra > 1 ? 's' : ''}!</div>`;
        } else if (weekLogged >= settings.weeklyDayGoal) {
            remHtml += `<div class="reminder ok">✅ You've hit your ${settings.weeklyDayGoal}-day goal this week! Keep it up!</div>`;
        } else {
            const need = settings.weeklyDayGoal - weekLogged;
            remHtml += `<div class="reminder">🎯 ${need} more gym day${need > 1 ? 's' : ''} needed this week to meet your goal.</div>`;
        }
        reminders.innerHTML = remHtml;
    }

    // ============ DAY MODAL ============

    let selectedDate = null;
    let selectedMuscles = new Set();

    // ---- Pre-fill from last workout ----
    function getLastWorkoutForExercise(exerciseName, excludeDate) {
        const keys = Object.keys(workouts).sort().reverse();
        for (const key of keys) {
            if (key === excludeDate) continue;
            const dayWorkout = workouts[key];
            const found = dayWorkout.find(ex => ex.exercise === exerciseName);
            if (found) return { sets: found.sets.map(s => ({ ...s })), date: key };
        }
        return null;
    }

    // ---- Sync exercises when muscle is toggled ----
    function syncMuscleExercises(muscleId, adding) {
        if (adding) {
            const routineExercises = routines[muscleId] || [];
            routineExercises.forEach(exName => {
                if (!currentWorkoutExercises.some(e => e.exercise === exName)) {
                    const lastData = getLastWorkoutForExercise(exName, selectedDate);
                    const sets = lastData
                        ? lastData.sets.map(s => ({ ...s }))
                        : [{ weight: 0, reps: 0 }];
                    currentWorkoutExercises.push({
                        exercise: exName,
                        muscle: muscleId,
                        sets: sets,
                        prefilled: !!lastData
                    });
                }
            });
        } else {
            currentWorkoutExercises = currentWorkoutExercises.filter(e => e.muscle !== muscleId);
        }
        renderWorkoutExercises();
        populateExerciseSelect();
    }

    function openDayModal(key) {
        selectedDate = key;
        selectedMuscles = new Set(data[key] || []);

        const d = parseKey(key);
        document.getElementById('modal-date-title').textContent =
            `${DAY_NAMES[(d.getDay() + 6) % 7]}, ${d.getDate()} ${MONTH_NAMES[d.getMonth()]} ${d.getFullYear()}`;

        renderMuscleSelector();

        // Load food items for this day
        const n = nutrition[key];
        currentFoodItems = (n && n.items) ? n.items.map(it => ({...it})) : [];
        renderFoodItems();

        // Load workout exercises for this day
        const w = workouts[key];
        if (w && w.length > 0) {
            // Day has saved workout data — load it as-is
            currentWorkoutExercises = w.map(ex => ({ ...ex, sets: ex.sets.map(s => ({...s})) }));
        } else {
            // No saved data — auto-populate from routine for each selected muscle
            currentWorkoutExercises = [];
            selectedMuscles.forEach(muscleId => {
                const routineExercises = routines[muscleId] || [];
                routineExercises.forEach(exName => {
                    if (!currentWorkoutExercises.some(e => e.exercise === exName)) {
                        const lastData = getLastWorkoutForExercise(exName, key);
                        const sets = lastData
                            ? lastData.sets.map(s => ({ ...s }))
                            : [{ weight: 0, reps: 0 }];
                        currentWorkoutExercises.push({
                            exercise: exName,
                            muscle: muscleId,
                            sets: sets,
                            prefilled: !!lastData
                        });
                    }
                });
            });
        }
        renderWorkoutExercises();
        populateExerciseSelect();

        // Clear add-food inputs
        document.getElementById('input-food-name').value = '';
        document.getElementById('input-food-cal').value = '';
        document.getElementById('input-food-prot').value = '';

        document.getElementById('day-modal').classList.remove('hidden');
    }

    function addFoodItem() {
        const nameEl = document.getElementById('input-food-name');
        const calEl = document.getElementById('input-food-cal');
        const protEl = document.getElementById('input-food-prot');
        const name = nameEl.value.trim();
        const cal = parseInt(calEl.value) || 0;
        const prot = parseInt(protEl.value) || 0;
        if (!name && cal === 0 && prot === 0) return;
        currentFoodItems.push({ name: name || 'Food', calories: cal, protein: prot });
        nameEl.value = '';
        calEl.value = '';
        protEl.value = '';
        nameEl.focus();
        renderFoodItems();
    }

    function removeFoodItem(index) {
        currentFoodItems.splice(index, 1);
        renderFoodItems();
    }

    function renderFoodItems() {
        const list = document.getElementById('food-items-list');
        const totalsBar = document.getElementById('nutrition-totals-bar');
        if (currentFoodItems.length === 0) {
            list.innerHTML = '<div class="food-empty">No food logged yet</div>';
            totalsBar.innerHTML = '';
            return;
        }
        let totalCal = 0, totalProt = 0;
        let html = '';
        currentFoodItems.forEach((item, i) => {
            totalCal += item.calories || 0;
            totalProt += item.protein || 0;
            html += `<div class="food-item" data-idx="${i}">`;
            html += `<span class="food-item-name">${item.name || 'Food'}</span>`;
            html += `<div class="food-item-macros">`;
            html += `<span class="food-macro-pill cal">${(item.calories || 0).toLocaleString()} cal</span>`;
            html += `<span class="food-macro-pill prot">${item.protein || 0}g prot</span>`;
            html += `</div>`;
            html += `<button class="food-item-remove" data-idx="${i}" title="Remove">×</button>`;
            html += `</div>`;
        });
        list.innerHTML = html;
        totalsBar.innerHTML = `<span class="totals-cal">🔥 ${totalCal.toLocaleString()}</span><span class="totals-prot">🥩 ${totalProt}g</span>`;

        list.querySelectorAll('.food-item-remove').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                removeFoodItem(parseInt(btn.dataset.idx));
            });
        });
    }

    // ============ WORKOUT LOG (DAY MODAL) ============

    function populateExerciseSelect() {
        const select = document.getElementById('select-exercise');
        // Gather all exercises from routines for selected muscles (or all if none selected)
        let exercises = [];
        const muscleList = selectedMuscles.size > 0 ? Array.from(selectedMuscles) : Object.keys(routines);
        muscleList.forEach(mid => {
            const exs = routines[mid] || [];
            exs.forEach(name => {
                if (!exercises.find(e => e.name === name)) {
                    const mu = MUSCLES.find(x => x.id === mid);
                    exercises.push({ name, muscle: mid, label: `${name} (${mu ? mu.label : mid})` });
                }
            });
        });
        // Also add exercises from all muscles not in selection
        Object.keys(routines).forEach(mid => {
            if (!muscleList.includes(mid)) {
                (routines[mid] || []).forEach(name => {
                    if (!exercises.find(e => e.name === name)) {
                        const mu = MUSCLES.find(x => x.id === mid);
                        exercises.push({ name, muscle: mid, label: `${name} (${mu ? mu.label : mid})` });
                    }
                });
            }
        });

        let html = '<option value="" disabled selected>Select exercise...</option>';
        if (exercises.length === 0) {
            html += '<option value="" disabled>No exercises defined — set up routines first</option>';
        }
        exercises.forEach((ex, i) => {
            // Skip if already added to current workout
            const alreadyAdded = currentWorkoutExercises.some(e => e.exercise === ex.name);
            if (!alreadyAdded) {
                html += `<option value="${i}" data-name="${ex.name}" data-muscle="${ex.muscle}">${ex.label}</option>`;
            }
        });
        select.innerHTML = html;
        // Store for lookup
        select._exercises = exercises;
    }

    function addWorkoutExercise() {
        const select = document.getElementById('select-exercise');
        const idx = parseInt(select.value);
        if (isNaN(idx) || !select._exercises || !select._exercises[idx]) return;
        const ex = select._exercises[idx];
        currentWorkoutExercises.push({
            exercise: ex.name,
            muscle: ex.muscle,
            sets: [{ weight: 0, reps: 0 }]
        });
        renderWorkoutExercises();
        populateExerciseSelect();
    }

    function removeWorkoutExercise(index) {
        currentWorkoutExercises.splice(index, 1);
        renderWorkoutExercises();
        populateExerciseSelect();
    }

    function addSet(exIndex) {
        currentWorkoutExercises[exIndex].sets.push({ weight: 0, reps: 0 });
        renderWorkoutExercises();
    }

    function removeSet(exIndex, setIndex) {
        currentWorkoutExercises[exIndex].sets.splice(setIndex, 1);
        if (currentWorkoutExercises[exIndex].sets.length === 0) {
            currentWorkoutExercises.splice(exIndex, 1);
            populateExerciseSelect();
        }
        renderWorkoutExercises();
    }

    function updateSetValue(exIndex, setIndex, field, value) {
        currentWorkoutExercises[exIndex].sets[setIndex][field] = parseFloat(value) || 0;
    }

    function renderWorkoutExercises() {
        const container = document.getElementById('workout-exercises');
        const countEl = document.getElementById('workout-count');
        if (currentWorkoutExercises.length === 0) {
            container.innerHTML = '<div class="workout-empty">Select a muscle group above to auto-load your routine exercises</div>';
            countEl.textContent = '';
            return;
        }
        const totalSets = currentWorkoutExercises.reduce((s, ex) => s + ex.sets.length, 0);
        const totalBurn = estimateDayWorkoutCalories(currentWorkoutExercises);
        countEl.innerHTML = `${currentWorkoutExercises.length} exercise${currentWorkoutExercises.length > 1 ? 's' : ''} · ${totalSets} set${totalSets > 1 ? 's' : ''} · <span style="color:var(--orange)">🔥 ~${totalBurn} cal burned</span>`;

        let html = '';
        currentWorkoutExercises.forEach((ex, ei) => {
            const setsSummary = ex.sets.filter(s => s.weight > 0 || s.reps > 0).map(s => `${s.weight}kg×${s.reps}`).join(', ');
            const exCalBurn = estimateExerciseCalories(ex.exercise, ex.sets);
            const dbInfo = getExerciseFromDB(ex.exercise);
            const muscleLabel = MUSCLES.find(m => m.id === ex.muscle)?.label || ex.muscle;

            html += `<div class="exercise-block" data-eidx="${ei}">`;
            html += `<div class="exercise-block-header">`;
            // Mini muscle map
            if (dbInfo) {
                html += `<div class="exercise-mini-map">${muscleMapSVG(dbInfo.primary, dbInfo.secondary)}</div>`;
            }
            html += `<div class="exercise-header-info">`;
            html += `<span class="exercise-name">${ex.exercise}</span>`;
            html += `<span class="exercise-muscle-label">${muscleLabel}</span>`;
            html += `</div>`;
            html += `<span class="exercise-burn">🔥 ~${exCalBurn} cal</span>`;
            html += `<button class="exercise-remove" data-eidx="${ei}" title="Remove exercise">×</button>`;
            html += `</div>`;
            if (ex.prefilled) {
                html += `<div class="exercise-prefill-note">📋 Pre-filled from last workout</div>`;
            }
            html += `<div class="exercise-sets">`;
            ex.sets.forEach((s, si) => {
                html += `<div class="set-row" data-eidx="${ei}" data-sidx="${si}">`;
                html += `<span class="set-number">${si + 1}</span>`;
                html += `<div class="set-input-wrap">`;
                html += `<input type="number" class="set-input set-weight-input" value="${s.weight || ''}" placeholder="0" min="0" step="0.5" inputmode="decimal" data-eidx="${ei}" data-sidx="${si}" data-field="weight">`;
                html += `<span class="set-unit">kg</span>`;
                html += `</div>`;
                html += `<div class="set-input-wrap">`;
                html += `<input type="number" class="set-input set-reps-input" value="${s.reps || ''}" placeholder="0" min="0" inputmode="numeric" data-eidx="${ei}" data-sidx="${si}" data-field="reps">`;
                html += `<span class="set-unit">reps</span>`;
                html += `</div>`;
                html += `<button class="set-remove" data-eidx="${ei}" data-sidx="${si}" title="Remove set">×</button>`;
                html += `</div>`;
            });
            html += `<button class="btn-add-set" data-eidx="${ei}">+ Add Set</button>`;
            html += `</div></div>`;
        });
        container.innerHTML = html;

        // Wire events
        container.querySelectorAll('.exercise-remove').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                removeWorkoutExercise(parseInt(btn.dataset.eidx));
            });
        });
        container.querySelectorAll('.set-input').forEach(inp => {
            inp.addEventListener('input', () => {
                updateSetValue(parseInt(inp.dataset.eidx), parseInt(inp.dataset.sidx), inp.dataset.field, inp.value);
                clearTimeout(renderWorkoutExercises._debounce);
                renderWorkoutExercises._debounce = setTimeout(() => renderWorkoutExercises(), 500);
            });
        });
        container.querySelectorAll('.set-remove').forEach(btn => {
            btn.addEventListener('click', () => {
                removeSet(parseInt(btn.dataset.eidx), parseInt(btn.dataset.sidx));
            });
        });
        container.querySelectorAll('.btn-add-set').forEach(btn => {
            btn.addEventListener('click', () => {
                addSet(parseInt(btn.dataset.eidx));
            });
        });
    }

    // ============ ROUTINES MODAL (Exercise Library) ============

    function openRoutinesModal() {
        document.getElementById('routines-modal').classList.remove('hidden');
        renderRoutineTabs();
        renderRoutineExercises();
        document.getElementById('input-routine-exercise').value = '';
    }

    function closeRoutinesModal() {
        document.getElementById('routines-modal').classList.add('hidden');
    }

    function renderRoutineTabs() {
        const container = document.getElementById('routine-muscle-tabs');
        container.innerHTML = MUSCLES.map(m => {
            const total = (EXERCISE_DB[m.id] || []).length;
            const active = (routines[m.id] || []).length;
            return `<button class="routine-tab ${m.id === activeRoutineMuscle ? 'active' : ''}" data-muscle="${m.id}">
                ${m.label}
                <span class="routine-tab-count">${active}/${total}</span>
            </button>`;
        }).join('');
        container.querySelectorAll('.routine-tab').forEach(btn => {
            btn.addEventListener('click', () => {
                activeRoutineMuscle = btn.dataset.muscle;
                renderRoutineTabs();
                renderRoutineExercises();
            });
        });
    }

    function renderRoutineExercises() {
        const container = document.getElementById('routine-exercises-list');
        const dbExercises = EXERCISE_DB[activeRoutineMuscle] || [];
        const activeRoutine = routines[activeRoutineMuscle] || [];
        // Also include custom exercises not in DB
        const customExercises = activeRoutine.filter(name =>
            !dbExercises.some(e => e.name === name)
        );

        let html = '';

        // DB exercises with muscle maps
        dbExercises.forEach(ex => {
            const isActive = activeRoutine.includes(ex.name);
            const targetLabels = [...ex.primary, ...ex.secondary]
                .map(id => MUSCLES.find(m => m.id === id)?.label || id)
                .join(' · ');
            html += `<div class="library-exercise ${isActive ? 'active' : ''}" data-name="${ex.name}">`;
            html += `<div class="library-exercise-map">${muscleMapSVG(ex.primary, ex.secondary)}</div>`;
            html += `<div class="library-exercise-info">`;
            html += `<span class="library-exercise-name">${ex.name}</span>`;
            html += `<span class="library-exercise-targets">${targetLabels}</span>`;
            html += `</div>`;
            html += `<button class="library-exercise-toggle ${isActive ? 'active' : ''}" data-name="${ex.name}" title="${isActive ? 'Remove from routine' : 'Add to routine'}">`;
            html += isActive ? '✓' : '+';
            html += `</button>`;
            html += `</div>`;
        });

        // Custom exercises (user-added, not in DB)
        customExercises.forEach(name => {
            html += `<div class="library-exercise active custom" data-name="${name}">`;
            html += `<div class="library-exercise-map">${muscleMapSVG([activeRoutineMuscle], [])}</div>`;
            html += `<div class="library-exercise-info">`;
            html += `<span class="library-exercise-name">${name}</span>`;
            html += `<span class="library-exercise-targets">Custom exercise</span>`;
            html += `</div>`;
            html += `<button class="library-exercise-toggle active" data-name="${name}" title="Remove from routine">✓</button>`;
            html += `</div>`;
        });

        if (dbExercises.length === 0 && customExercises.length === 0) {
            html = '<div class="routine-empty">No exercises for this muscle group</div>';
        }

        container.innerHTML = html;

        // Wire toggle buttons
        container.querySelectorAll('.library-exercise-toggle').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const name = btn.dataset.name;
                if (!routines[activeRoutineMuscle]) routines[activeRoutineMuscle] = [];
                const idx = routines[activeRoutineMuscle].indexOf(name);
                if (idx >= 0) {
                    routines[activeRoutineMuscle].splice(idx, 1);
                } else {
                    routines[activeRoutineMuscle].push(name);
                }
                saveRoutines();
                renderRoutineExercises();
                renderRoutineTabs();
            });
        });

        // Click on entire card also toggles
        container.querySelectorAll('.library-exercise').forEach(card => {
            card.addEventListener('click', () => {
                const name = card.dataset.name;
                if (!routines[activeRoutineMuscle]) routines[activeRoutineMuscle] = [];
                const idx = routines[activeRoutineMuscle].indexOf(name);
                if (idx >= 0) {
                    routines[activeRoutineMuscle].splice(idx, 1);
                } else {
                    routines[activeRoutineMuscle].push(name);
                }
                saveRoutines();
                renderRoutineExercises();
                renderRoutineTabs();
            });
        });
    }

    function addRoutineExercise() {
        const inp = document.getElementById('input-routine-exercise');
        const name = inp.value.trim();
        if (!name) return;
        if (!routines[activeRoutineMuscle]) routines[activeRoutineMuscle] = [];
        if (routines[activeRoutineMuscle].includes(name)) {
            showToast('⚠️ Exercise already exists');
            return;
        }
        routines[activeRoutineMuscle].push(name);
        saveRoutines();
        inp.value = '';
        inp.focus();
        renderRoutineExercises();
        renderRoutineTabs();
        showToast(`✅ Added "${name}" to ${MUSCLES.find(m => m.id === activeRoutineMuscle)?.label || activeRoutineMuscle}`);
    }

    function closeDayModal() {
        document.getElementById('day-modal').classList.add('hidden');
    }

    function renderMuscleSelector() {
        const container = document.getElementById('muscle-selector');
        container.innerHTML = MUSCLES.map(m => {
            const count = (routines[m.id] || []).length;
            return `<div class="muscle-option ${selectedMuscles.has(m.id) ? 'selected' : ''}" data-muscle="${m.id}">
                <span class="muscle-emoji">${m.icon}</span>
                <span>${m.label}</span>
                ${count > 0 ? `<span class="muscle-exercise-count">${count}</span>` : ''}
            </div>`;
        }).join('');

        container.querySelectorAll('.muscle-option').forEach(el => {
            el.addEventListener('click', () => {
                const id = el.dataset.muscle;
                if (selectedMuscles.has(id)) {
                    selectedMuscles.delete(id);
                    el.classList.remove('selected');
                    syncMuscleExercises(id, false);
                } else {
                    selectedMuscles.add(id);
                    el.classList.add('selected');
                    syncMuscleExercises(id, true);
                }
            });
        });
    }

    function saveDay() {
        if (selectedMuscles.size > 0) {
            data[selectedDate] = Array.from(selectedMuscles);
        } else {
            delete data[selectedDate];
        }
        saveData();

        // Save nutrition items
        if (currentFoodItems.length > 0) {
            nutrition[selectedDate] = { items: currentFoodItems.map(it => ({...it})) };
        } else {
            delete nutrition[selectedDate];
        }
        saveNutrition();

        // Save workout exercises
        const validExercises = currentWorkoutExercises
            .map(ex => ({
                ...ex,
                sets: ex.sets.filter(s => s.weight > 0 || s.reps > 0).map(s => ({...s}))
            }))
            .filter(ex => ex.sets.length > 0);
        if (validExercises.length > 0) {
            workouts[selectedDate] = validExercises;
        } else {
            delete workouts[selectedDate];
        }
        saveWorkouts();

        closeDayModal();
        render();
        showToast('✅ Day saved!');
    }

    function clearDay() {
        delete data[selectedDate];
        delete nutrition[selectedDate];
        delete workouts[selectedDate];
        saveData();
        saveNutrition();
        saveWorkouts();
        closeDayModal();
        render();
        showToast('🗑️ Day cleared');
    }

    // ============ SETTINGS MODAL ============

    function openSettings() {
        document.getElementById('settings-modal').classList.remove('hidden');
        document.getElementById('setting-day-goal').textContent = settings.weeklyDayGoal;
        document.getElementById('setting-muscle-goal').textContent = settings.weeklyMuscleGoal;
        document.getElementById('setting-body-weight').textContent = settings.bodyWeight || 75;
    }
    function closeSettings() {
        document.getElementById('settings-modal').classList.add('hidden');
    }

    // ============ NAV ============

    function navigate(dir) {
        if (currentView === 'week') {
            viewDate.setDate(viewDate.getDate() + dir * 7);
        } else if (currentView === 'month' || currentView === 'history') {
            viewDate.setMonth(viewDate.getMonth() + dir);
        } else {
            viewDate.setFullYear(viewDate.getFullYear() + dir);
        }
        viewDate = new Date(viewDate);
        render();
    }

    function goToday() {
        viewDate = new Date();
        render();
    }

    function setActiveViewBtn(view) {
        document.querySelectorAll('.view-btn').forEach(b => b.classList.toggle('active', b.dataset.view === view));
    }

    // ============ TOAST ============

    function showToast(msg) {
        const container = document.getElementById('toast-container');
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.textContent = msg;
        container.appendChild(toast);
        setTimeout(() => toast.remove(), 3000);
    }

    // ============ EXPORT / IMPORT ============

    function exportData() {
        const blob = new Blob([JSON.stringify({ data, settings, nutrition, routines, workouts }, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `gymtracker-backup-${dateKey(today())}.json`;
        a.click();
        URL.revokeObjectURL(url);
        showToast('📤 Data exported!');
    }

    function importData(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const imported = JSON.parse(e.target.result);
                if (imported.data) {
                    data = { ...data, ...imported.data };
                    saveData();
                }
                if (imported.nutrition) {
                    nutrition = { ...nutrition, ...imported.nutrition };
                    saveNutrition();
                }
                if (imported.routines) {
                    // Merge routines: combine arrays per muscle
                    Object.keys(imported.routines).forEach(mid => {
                        if (!routines[mid]) routines[mid] = [];
                        imported.routines[mid].forEach(name => {
                            if (!routines[mid].includes(name)) routines[mid].push(name);
                        });
                    });
                    saveRoutines();
                }
                if (imported.workouts) {
                    workouts = { ...workouts, ...imported.workouts };
                    saveWorkouts();
                }
                if (imported.settings) {
                    settings = { ...settings, ...imported.settings };
                    saveSettings();
                }
                render();
                showToast('📥 Data imported!');
            } catch {
                showToast('❌ Invalid file');
            }
        };
        reader.readAsText(file);
    }

    // ============ EVENT LISTENERS ============

    function init() {
        loadData();

        // View toggle
        document.querySelectorAll('.view-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                currentView = btn.dataset.view;
                setActiveViewBtn(currentView);
                render();
            });
        });

        // Period nav
        document.getElementById('prev-btn').addEventListener('click', () => navigate(-1));
        document.getElementById('next-btn').addEventListener('click', () => navigate(1));
        document.getElementById('today-btn').addEventListener('click', goToday);

        // Day modal
        document.getElementById('modal-close').addEventListener('click', closeDayModal);
        document.getElementById('save-day-btn').addEventListener('click', saveDay);
        document.getElementById('clear-day-btn').addEventListener('click', clearDay);
        document.getElementById('day-modal').addEventListener('click', (e) => {
            if (e.target === e.currentTarget) closeDayModal();
        });

        // Add food item
        document.getElementById('btn-add-food').addEventListener('click', addFoodItem);
        // Enter key in food inputs
        ['input-food-name', 'input-food-cal', 'input-food-prot'].forEach(id => {
            document.getElementById(id).addEventListener('keydown', (e) => {
                if (e.key === 'Enter') { e.preventDefault(); addFoodItem(); }
            });
        });

        // Add workout exercise
        document.getElementById('btn-add-exercise').addEventListener('click', addWorkoutExercise);

        // Routines modal
        document.getElementById('routines-btn').addEventListener('click', openRoutinesModal);
        document.getElementById('routines-close').addEventListener('click', closeRoutinesModal);
        document.getElementById('routines-modal').addEventListener('click', (e) => {
            if (e.target === e.currentTarget) closeRoutinesModal();
        });
        document.getElementById('btn-add-routine').addEventListener('click', addRoutineExercise);
        document.getElementById('input-routine-exercise').addEventListener('keydown', (e) => {
            if (e.key === 'Enter') { e.preventDefault(); addRoutineExercise(); }
        });

        // Settings
        document.getElementById('settings-btn').addEventListener('click', openSettings);
        document.getElementById('settings-close').addEventListener('click', closeSettings);
        document.getElementById('settings-modal').addEventListener('click', (e) => {
            if (e.target === e.currentTarget) closeSettings();
        });

        // Setting adjustments
        document.querySelectorAll('.adj-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const key = btn.dataset.setting;
                const adj = parseInt(btn.dataset.adj);
                if (key === 'bodyWeight') {
                    settings[key] = Math.max(30, Math.min(300, settings[key] + adj));
                } else {
                    settings[key] = Math.max(1, Math.min(7, settings[key] + adj));
                }
                saveSettings();
                document.getElementById('setting-day-goal').textContent = settings.weeklyDayGoal;
                document.getElementById('setting-muscle-goal').textContent = settings.weeklyMuscleGoal;
                document.getElementById('setting-body-weight').textContent = settings.bodyWeight;
                render();
            });
        });

        // Export / Import
        document.getElementById('export-btn').addEventListener('click', exportData);
        document.getElementById('import-btn').addEventListener('click', () => {
            document.getElementById('import-file').click();
        });
        document.getElementById('import-file').addEventListener('change', (e) => {
            if (e.target.files[0]) importData(e.target.files[0]);
            e.target.value = '';
        });

        // Swipe support for mobile
        let touchStartX = 0;
        calContainer.addEventListener('touchstart', (e) => {
            touchStartX = e.touches[0].clientX;
        }, { passive: true });
        calContainer.addEventListener('touchend', (e) => {
            const diff = e.changedTouches[0].clientX - touchStartX;
            if (Math.abs(diff) > 60) {
                navigate(diff > 0 ? -1 : 1);
            }
        }, { passive: true });

        // Initial render
        render();
    }

    // Auto-refresh at midnight so the calendar stays in sync
    function scheduleRefreshAtMidnight() {
        const now = new Date();
        const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 1);
        const ms = midnight - now;
        setTimeout(() => {
            viewDate = new Date();
            render();
            scheduleRefreshAtMidnight();
        }, ms);
    }

    // Also refresh when the tab becomes visible again (e.g. phone wakes up)
    document.addEventListener('visibilitychange', () => {
        if (!document.hidden) {
            render();
        }
    });

    // Boot
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => { init(); scheduleRefreshAtMidnight(); });
    } else {
        init();
        scheduleRefreshAtMidnight();
    }
})();
