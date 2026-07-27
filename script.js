let medicines = JSON.parse(localStorage.getItem("medicines")) || [];
let historyData = JSON.parse(localStorage.getItem("history")) || [];

let activeReminders = {};

if ("Notification" in window && Notification.permission !== "granted") {
    Notification.requestPermission();
}

function saveData() {
    localStorage.setItem("medicines", JSON.stringify(medicines));
    localStorage.setItem("history", JSON.stringify(historyData));
}

function speakReminder(text) {
    window.speechSynthesis.cancel();

    let speech = new SpeechSynthesisUtterance(text);
    speech.lang = "en-US";
    speech.volume = 1;
    speech.rate = 1;
    speech.pitch = 1;

    window.speechSynthesis.speak(speech);
}

function addMedicine() {

    let name = document.getElementById("medicineName").value.trim();
    let time = document.getElementById("medicineTime").value;

    if (!name || !time) {
        alert("Enter medicine name and time");
        return;
    }

    medicines.push({
        id: Date.now(),
        name: name,
        time: time,
        remindedDate: ""
    });

    saveData();
    displayMedicines();

    document.getElementById("medicineName").value = "";
    document.getElementById("medicineTime").value = "";
}

function displayMedicines() {

    let list = document.getElementById("medicineList");
    list.innerHTML = "";

    medicines.forEach(med => {

        let li = document.createElement("li");

        li.innerHTML = `
            <b>${med.name}</b> - ${med.time}
            <button onclick="editMedicine(${med.id})">Edit</button>
            <button onclick="deleteMedicine(${med.id})">Delete</button>
            <button onclick="markTaken(${med.id})">Taken</button>
        `;

        list.appendChild(li);
    });

    displayHistory();
}

function deleteMedicine(id) {

    medicines = medicines.filter(
        med => med.id !== id
    );

    saveData();
    displayMedicines();
}

function editMedicine(id) {

    let med = medicines.find(
        m => m.id === id
    );

    let newName = prompt(
        "Medicine Name",
        med.name
    );

    let newTime = prompt(
        "Medicine Time (HH:MM)",
        med.time
    );

    if (newName && newTime) {

        med.name = newName;
        med.time = newTime;

        saveData();
        displayMedicines();
    }
}

function startReminder(med) {

    if (activeReminders[med.id]) return;

    activeReminders[med.id] = setInterval(() => {

        speakReminder(
            `Reminder. Please take ${med.name}`
        );

        if (Notification.permission === "granted") {

            new Notification(
                "Medicine Reminder",
                {
                    body: `Please take ${med.name}`
                }
            );
        }

    }, 10000);
}

function markTaken(id) {

    let med = medicines.find(
        m => m.id === id
    );

    if (activeReminders[id]) {
        clearInterval(activeReminders[id]);
        delete activeReminders[id];
    }

    historyData.push({
        medicine: med.name,
        time: new Date().toLocaleString()
    });

    saveData();
    displayHistory();

    alert("Medicine marked as taken");
}

function displayHistory() {

    let list = document.getElementById("historyList");

    if (!list) return;

    list.innerHTML = "";

    historyData.forEach(item => {

        let li = document.createElement("li");

        li.innerHTML =
            `${item.medicine} - ${item.time}`;

        list.appendChild(li);
    });
}

function checkMedicineTimes() {

    let now = new Date();

    let currentTime =
        now.getHours().toString().padStart(2, "0")
        + ":" +
        now.getMinutes().toString().padStart(2, "0");

    let today =
        now.toISOString().split("T")[0];

    medicines.forEach(med => {

        if (
            med.time === currentTime &&
            med.remindedDate !== today
        ) {

            med.remindedDate = today;

            saveData();

            startReminder(med);
        }
    });
}

setInterval(checkMedicineTimes, 1000);

displayMedicines();