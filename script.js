
// ==========================================
// HABITLY - WEEK 3: STREAKS & INSIGHTS
// ==========================================

// 1. Store habits

let habits = [
    {
        id: 1,
        name: "Reading",
        emoji: "📚",
        completedDates: []
    },
    {
        id: 2,
        name: "Drink Water",
        emoji: "💧",
        completedDates: []
    },
    {
        id: 3,
        name: "Exercise",
        emoji: "🏃",
        completedDates: []
    },
    {
        id: 4,
        name: "Meditation",
        emoji: "🧘",
        completedDates: []
    },
    {
        id: 5,
        name: "Coding",
        emoji: "💻",
        completedDates: []
    }
];

// 2. Get date in YYYY-MM-DD format

function getDateString(daysAgo) {
    const d = new Date();
    d.setDate(d.getDate() - daysAgo);

    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

const today = getDateString(0);

// 3. Calculate consecutive habit streak

function calculateStreak(completedDates) {

    let daysAgo = completedDates.includes(getDateString(0))
        ? 0
        : 1;

    let streak = 0;

    while (completedDates.includes(getDateString(daysAgo))) {
        streak++;
        daysAgo++;
    }

    return streak;
}

// 4. Save habits in localStorage

function saveHabits() {
    try {
        localStorage.setItem(
            "habitlyHabits",
            JSON.stringify(habits)
        );
    } catch (error) {
        console.error("Unable to save habits:", error);
    }
}

// 5. Load habits from localStorage

function loadHabits() {
    try {
        const savedHabits = localStorage.getItem("habitlyHabits");

        if (savedHabits !== null) {
            const parsedHabits = JSON.parse(savedHabits);

            if (
                Array.isArray(parsedHabits) &&
                parsedHabits.every(habit =>
                    habit &&
                    Number.isFinite(habit.id) &&
                    typeof habit.name === "string" &&
                    typeof habit.emoji === "string" &&
                    Array.isArray(habit.completedDates) &&
                    habit.completedDates.every(date =>
                        typeof date === "string"
                    )
                )
            ) {
                habits = parsedHabits;
            }
        }
    } catch (error) {
        console.error("Unable to load habits:", error);
    }
}

// 6. Escape user-entered text

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

// 7. Selected filter

let currentFilter = "all";

// 8. Create Week 3 dashboard elements

function createDashboard() {

    const container = document.getElementById("habits-container");

    if (!container) {
        console.error("Habits container not found!");
        return;
    }

    const dashboard = document.createElement("section");
    dashboard.id = "week3-dashboard";

    dashboard.innerHTML = `
        <style>
            #week3-dashboard {
                margin: 24px 0;
                color: inherit;
            }

            .insight-stats {
                display: grid;
                grid-template-columns: repeat(2, minmax(0, 1fr));
                gap: 12px;
                margin-bottom: 22px;
            }

            .insight-stat {
                padding: 16px;
                border-radius: 14px;
                background: rgba(120, 150, 110, 0.12);
                text-align: center;
            }

            .insight-stat strong {
                display: block;
                font-size: 27px;
                margin-top: 7px;
            }

            .insight-stat span {
                font-size: 13px;
                opacity: 0.75;
            }

            .weekly-chart {
                padding: 18px 12px;
                border-radius: 16px;
                background: rgba(120, 150, 110, 0.10);
                margin-bottom: 22px;
            }

            .chart-bars {
                display: flex;
                justify-content: space-around;
                align-items: flex-end;
                gap: 8px;
                height: 160px;
                margin-top: 20px;
            }

            .chart-day {
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: flex-end;
                flex: 1;
                height: 100%;
                gap: 7px;
                min-width: 0;
            }

            .chart-bar-area {
                height: 115px;
                width: 100%;
                display: flex;
                align-items: flex-end;
                justify-content: center;
            }

            .chart-bar {
                width: min(30px, 85%);
                min-height: 3px;
                border-radius: 7px 7px 3px 3px;
                background: #8da889;
                transition: height 0.3s ease;
            }

            .chart-day.today .chart-bar {
                background: #365d43;
            }

            .chart-day.today .day-label {
                font-weight: bold;
                color: #365d43;
            }

            .day-label, .day-percent {
                font-size: 11px;
                text-align: center;
            }

            .day-percent {
                font-weight: 600;
            }

            .filter-buttons {
                display: flex;
                flex-wrap: wrap;
                gap: 8px;
                margin: 18px 0;
            }

            .filter-btn {
                padding: 9px 16px;
                border: 1px solid #a7b8a0;
                border-radius: 25px;
                background: transparent;
                color: inherit;
                cursor: pointer;
                font-size: 13px;
            }

            .filter-btn.active {
                background: #365d43;
                color: white;
                border-color: #365d43;
            }

            .habit-streak {
                font-size: 13px;
                margin: 8px 0;
                opacity: 0.8;
            }

            .habit-card {
                margin-bottom: 12px;
            }

            @media (max-width: 360px) {
                .insight-stat {
                    padding: 12px 6px;
                }

                .chart-bars {
                    gap: 3px;
                }
            }
        </style>

        <h2>📊 Your Insights</h2>

        <div class="insight-stats">
            <div class="insight-stat">
                <span>🔥 Best Streak</span>
                <strong id="best-streak">0</strong>
                <span>days</span>
            </div>

            <div class="insight-stat">
                <span>📈 This Week</span>
                <strong id="weekly-rate">0%</strong>
                <span>completion rate</span>
            </div>
        </div>

        <div class="weekly-chart">
            <h3>Weekly Progress</h3>
            <p>Last 7 days of your habits</p>

            <div class="chart-bars" id="chart-bars"></div>
        </div>

        <h3>Your Habits</h3>

        <div class="filter-buttons">
            <button class="filter-btn active" data-filter="all">
                All
            </button>

            <button class="filter-btn" data-filter="done">
                Done today
            </button>

            <button class="filter-btn" data-filter="pending">
                Pending
            </button>
        </div>
    `;

    container.parentNode.insertBefore(dashboard, container);

    dashboard.addEventListener("click", function(event) {

        const button = event.target.closest("[data-filter]");

        if (!button) return;

        currentFilter = button.dataset.filter;

        renderHabits();
    });
}

// 9. Calculate and display weekly chart

function renderWeeklyChart() {

    const chart = document.getElementById("chart-bars");

    const lastSevenDays = [];

    for (let i = 6; i >= 0; i--) {

        const date = getDateString(i);

        const completedCount = habits.filter(habit =>
            habit.completedDates.includes(date)
        ).length;

        const percentage = habits.length === 0
            ? 0
            : Math.round((completedCount / habits.length) * 100);

        const dayName = new Date(
            date + "T12:00:00"
        ).toLocaleDateString("en-IN", {
            weekday: "short"
        });

        lastSevenDays.push({
            date,
            dayName,
            percentage,
            isToday: i === 0
        });
    }

    chart.innerHTML = lastSevenDays.map(day => `

        <div class="chart-day ${day.isToday ? "today" : ""}">

            <span class="day-percent">${day.percentage}%</span>

            <div class="chart-bar-area">

                <div
                    class="chart-bar"
                    style="height: ${day.percentage}%"
                    title="${day.date}: ${day.percentage}%">
                </div>

            </div>

            <span class="day-label">
                ${day.dayName}
                ${day.isToday ? "•" : ""}
            </span>

        </div>

    `).join("");
}

// 10. Calculate live summary statistics

function renderStatistics() {

    const streaks = habits.map(habit =>
        calculateStreak(habit.completedDates)
    );

    const bestStreak = habits.length === 0
        ? 0
        : Math.max(...streaks);

    let totalCompletions = 0;

    habits.forEach(habit => {

        for (let i = 0; i < 7; i++) {

            if (habit.completedDates.includes(getDateString(i))) {
                totalCompletions++;
            }
        }
    });

    const totalPossible = habits.length * 7;

    const weeklyRate = totalPossible === 0
        ? 0
        : Math.round((totalCompletions / totalPossible) * 100);

    document.getElementById("best-streak").textContent =
        bestStreak;

    document.getElementById("weekly-rate").textContent =
        `${weeklyRate}%`;
}

// 11. Create a habit card with streak

function createHabitCard(habit) {

    const isCompleted = habit.completedDates.includes(today);

    const streak = calculateStreak(habit.completedDates);

    return `
        <article class="habit-card">

            <h3>${escapeHTML(habit.emoji)} ${escapeHTML(habit.name)}</h3>

            <p class="habit-streak">
                🔥 ${streak} day${streak === 1 ? "" : "s"} streak
            </p>

            <button
                data-action="complete"
                data-id="${habit.id}"
                class="${isCompleted ? "completed" : ""}">

                ${isCompleted ? "Completed ✓" : "Complete"}

            </button>

            <button
                data-action="delete"
                data-id="${habit.id}">

                Delete

            </button>

        </article>
    `;
}

// 12. Display habits and apply filters

function renderHabits() {

    const container = document.getElementById("habits-container");

    let filteredHabits = habits;

    if (currentFilter === "done") {

        filteredHabits = habits.filter(habit =>
            habit.completedDates.includes(today)
        );

    } else if (currentFilter === "pending") {

        filteredHabits = habits.filter(habit =>
            !habit.completedDates.includes(today)
        );
    }

    container.innerHTML = filteredHabits.length === 0
        ? `<p>${habits.length === 0
            ? "No habits yet. Add your first habit! 🌱"
            : "No habits found in this filter. 🌱"}</p>`
        : filteredHabits.map(createHabitCard).join("");

    // Update Done Today count

    const completedCount = habits.filter(habit =>
        habit.completedDates.includes(today)
    ).length;

    document.getElementById("done-count").textContent =
        `${completedCount}/${habits.length}`;

    // Update progress ring

    const percentage = habits.length === 0
        ? 0
        : (completedCount / habits.length) * 100;

    document.getElementById("progress-ring")
        .style.setProperty("--progress", `${percentage}%`);

    // Update active filter

    document.querySelectorAll(".filter-btn").forEach(button => {

        button.classList.toggle(
            "active",
            button.dataset.filter === currentFilter
        );

    });

    // Update Week 3 dashboard

    renderStatistics();
    renderWeeklyChart();
}

// 13. Display today's date

document.getElementById("current-date").textContent =
    new Date().toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });

// 14. Add a new habit

const habitForm = document.getElementById("habit-form");

habitForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const nameInput = document.getElementById("habit-name");
    const emojiInput = document.getElementById("habit-emoji");
    const message = document.getElementById("habit-message");

    const habitName = nameInput.value.trim();

    if (habitName === "") {
        message.textContent = "Please enter a habit name!";
        return;
    }

    const alreadyExists = habits.some(habit =>
        habit.name.toLowerCase() === habitName.toLowerCase()
    );

    if (alreadyExists) {
        message.textContent = "This habit already exists!";
        return;
    }

    const newHabit = {
        id: Date.now(),
        name: habitName,
        emoji: emojiInput.value,
        completedDates: []
    };

    habits.push(newHabit);

    saveHabits();

    message.textContent = "Habit added successfully! 🎉";

    nameInput.value = "";

    renderHabits();
});

// 15. Handle Complete and Delete buttons

document.getElementById("habits-container")
    .addEventListener("click", function(event) {

        const button = event.target.closest("button[data-action]");

        if (!button) return;

        const habitId = Number(button.dataset.id);

        // Complete or undo habit

        if (button.dataset.action === "complete") {

            const habit = habits.find(h =>
                h.id === habitId
            );

            if (!habit) return;

            if (habit.completedDates.includes(today)) {

                habit.completedDates =
                    habit.completedDates.filter(date =>
                        date !== today
                    );

            } else {

                habit.completedDates.push(today);

            }

            saveHabits();
            renderHabits();
        }

        // Delete habit

        if (button.dataset.action === "delete") {

            const confirmDelete = confirm(
                "Are you sure you want to delete this habit?"
            );

            if (confirmDelete) {

                habits = habits.filter(habit =>
                    habit.id !== habitId
                );

                saveHabits();
                renderHabits();
            }
        }
    });

// 16. Fetch daily motivational quote

async function getDailyQuote() {

    const quoteElement = document.getElementById("daily-quote");
    const authorElement = document.getElementById("quote-author");

    quoteElement.textContent = "Loading...";
    authorElement.textContent = "";

    try {

        const response = await fetch(
            "https://dummyjson.com/quotes/random"
        );

        if (!response.ok) {
            throw new Error("Failed to fetch quote");
        }

        const data = await response.json();

        quoteElement.textContent = `"${data.quote}"`;
        authorElement.textContent = `— ${data.author}`;

    } catch (error) {

        console.error("Quote API error:", error);

        const fallbackQuotes = [
            {
                quote: "Small steps every day lead to big results.",
                author: "Unknown"
            },
            {
                quote: "Success is the sum of small efforts.",
                author: "Robert Collier"
            },
            {
                quote: "Believe you can and you're halfway there.",
                author: "Theodore Roosevelt"
            }
        ];

        const randomQuote = fallbackQuotes[
            Math.floor(Math.random() * fallbackQuotes.length)
        ];

        quoteElement.textContent = `"${randomQuote.quote}"`;
        authorElement.textContent = `— ${randomQuote.author}`;
    }
}

// 17. Start Habitly

loadHabits();

createDashboard();

renderHabits();

getDailyQuote();
