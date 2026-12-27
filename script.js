
// 1. Store our habits in an array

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

// 2. Get today's date

const today = new Date().toLocaleDateString("en-CA");

// 3. Save habits in localStorage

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

// 4. Load habits from localStorage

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
                    Array.isArray(habit.completedDates)
                )
            ) {
                habits = parsedHabits;
            }
        }
    } catch (error) {
        console.error("Unable to load habits:", error);
    }
}

// 5. Create one habit card

function createHabitCard(habit) {

    const isCompleted = habit.completedDates.includes(today);

    return `
        <article class="habit-card">
            <h3>${habit.emoji} ${habit.name}</h3>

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

// 6. Display all habit cards

function renderHabits() {

    const container = document.getElementById("habits-container");

    container.innerHTML = habits.length === 0
        ? "<p>No habits yet. Add your first habit! 🌱</p>"
        : habits.map(createHabitCard).join("");

    const completedCount = habits.filter(habit =>
    habit.completedDates.includes(today)
).length;

document.getElementById("done-count").textContent =
    `${completedCount}/${habits.length}`;

const percentage = habits.length === 0
    ? 0
    : (completedCount / habits.length) * 100;

document.getElementById("progress-ring")
    .style.setProperty("--progress", `${percentage}%`);
}

// 7. Show today's date

document.getElementById("current-date").textContent =
    new Date().toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });

// 8. Add a new habit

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

// 9. Handle Complete and Delete buttons

document.getElementById("habits-container")
    .addEventListener("click", function(event) {

        const button = event.target;

        const habitId = Number(button.dataset.id);

        // Complete or undo a habit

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

        // Delete a habit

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

// 10. Load saved habits and display them

loadHabits();
renderHabits();

// 11. Fetch daily motivational quote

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

// Display quote when page loads

getDailyQuote();
