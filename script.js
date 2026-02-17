async function getWeather() {
    const city = document.getElementById("cityInput").value;
    const apiKey = "e3cb0d0907d96ca1cf21525c3cc63559";

    const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${apiKey}`;

    try {
        const res = await fetch(url);
        const data = await res.json();

        if (data.cod === 200) {
            const icon = data.weather[0].icon;

            document.getElementById("weatherResult").innerHTML = `
                <h3>${data.name}</h3>
                <img src="https://openweathermap.org/img/wn/${icon}@2x.png">
                <p>${data.main.temp}°C</p>
                <p>${data.weather[0].description}</p>
            `;
        } else {
            document.getElementById("weatherResult").innerHTML = "City not found!";
        }
    } catch {
        document.getElementById("weatherResult").innerHTML = "Error!";
    }
}

function getMyLocation() {
    navigator.geolocation.getCurrentPosition(async pos => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        const apiKey = "e3cb0d0907d96ca1cf21525c3cc63559";

        const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`;
        const res = await fetch(url);
        const data = await res.json();

        const icon = data.weather[0].icon;

        document.getElementById("weatherResult").innerHTML = `
            <h3>${data.name}</h3>
            <img src="https://openweathermap.org/img/wn/${icon}@2x.png">
            <p>${data.main.temp}°C</p>
            <p>${data.weather[0].description}</p>
        `;
    });
}

let questions = [];
let currentQuestion = 0;
let score = 0;
let timer;
let timeLeft = 15;
let token = "";

async function getToken() {
    const res = await fetch("https://opentdb.com/api_token.php?command=request");
    const data = await res.json();
    token = data.token;
}

async function startQuiz() {
    document.getElementById("loader").style.display = "block";
    document.getElementById("restartBtn").style.display = "none";

    score = 0;
    currentQuestion = 0;
    document.getElementById("score").innerText = "";

    const difficulty = document.getElementById("difficulty").value;

    if (!token) await getToken();

    const url = `https://opentdb.com/api.php?amount=5&category=17&type=multiple&difficulty=${difficulty}&token=${token}`;

    const res = await fetch(url);
    const data = await res.json();

    questions = data.results;
    document.getElementById("loader").style.display = "none";

    loadQuestion();
}

function loadQuestion() {
    if (currentQuestion >= questions.length) {
        showResult();
        return;
    }

    updateProgress();

    const q = questions[currentQuestion];
    let answers = [...q.incorrect_answers, q.correct_answer];
    answers.sort(() => Math.random() - 0.5);

    document.getElementById("quiz").innerHTML = `
        <p>${q.question}</p>
        ${answers.map(a =>
            `<button onclick="checkAnswer('${a}', '${q.correct_answer}')">${a}</button>`
        ).join("")}
    `;

    startTimer();
}

function checkAnswer(selected, correct) {
    clearInterval(timer);

    if (selected === correct) score++;

    currentQuestion++;
    loadQuestion();
}

function startTimer() {
    timeLeft = 15;
    document.getElementById("timer").innerText = "Time Left: " + timeLeft;

    timer = setInterval(() => {
        timeLeft--;
        document.getElementById("timer").innerText = "Time Left: " + timeLeft;

        if (timeLeft === 0) {
            clearInterval(timer);
            currentQuestion++;
            loadQuestion();
        }
    }, 1000);
}

function updateProgress() {
    let percent = ((currentQuestion) / questions.length) * 100;
    document.getElementById("progressBar").style.width = percent + "%";
}

function showResult() {
    let percentage = (score / questions.length) * 100;

    document.getElementById("quiz").innerHTML = "Quiz Completed!";
    document.getElementById("score").innerText =
        `Score: ${score}/${questions.length} (${percentage.toFixed(1)}%)`;

    if (percentage >= 80) {
        confetti({
            particleCount: 150,
            spread: 70,
            origin: { y: 0.6 }
        });
    }

    saveScore(percentage);
    showLeaderboard();

    document.getElementById("restartBtn").style.display = "block";
}

function saveScore(percent) {
    let name = prompt("Enter your name:");
    if (!name) name = "Player";

    let scores = JSON.parse(localStorage.getItem("scores")) || [];

    scores.push({ name, percent });
    scores.sort((a,b)=>b.percent-a.percent);
    scores = scores.slice(0,5);

    localStorage.setItem("scores", JSON.stringify(scores));
}

function showLeaderboard() {
    let scores = JSON.parse(localStorage.getItem("scores")) || [];

    document.getElementById("leaderboard").innerHTML =
        "<h3>🏆 Leaderboard</h3>" +
        scores.map(s=>`<p>${s.name} - ${s.percent.toFixed(1)}%</p>`).join("");
}

document.getElementById("modeToggle").addEventListener("change", () => {
    document.body.classList.toggle("dark");
});
