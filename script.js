const topAddFoodBtn = document.getElementById('topAddFoodBtn');
const foodModal = document.getElementById('foodModal');
const closeModal = document.getElementById('closeModal');
document.addEventListener('DOMContentLoaded', () => {
    obj.updateTable()
});

topAddFoodBtn.addEventListener('click', () => foodModal.classList.remove('hidden'));
closeModal.addEventListener('click', () => foodModal.classList.add('hidden'));
window.addEventListener('click', (e) => { if (e.target === foodModal) foodModal.classList.add('hidden'); });

class FitnessTracker {
    TrackerDB = { calorie: 2567, foodLog: [] };

    constructor() {
        const data = localStorage.getItem("TrackerDB");
        if (data) this.TrackerDB = JSON.parse(data);
    }

    saveData() { localStorage.setItem("TrackerDB", JSON.stringify(this.TrackerDB)) }

    findCalorie() {
        const weight = parseFloat(document.getElementById('weight').value);
        const height = parseFloat(document.getElementById('height').value);
        const age = parseInt(document.getElementById('age').value);
        const gender = document.querySelector('input[name="gender"]:checked')?.value;
        const activity = parseFloat(document.getElementById('activity').value);

        if (!weight || !height || !age || !gender || !activity) return alert("Please fill all fields");

        let bmr = gender === 'male'
            ? 10 * weight + 6.25 * height - 5 * age + 5
            : 10 * weight + 6.25 * height - 5 * age - 161;

        const calories = Math.round(bmr * activity);
        this.TrackerDB.calorie = calories;
        this.saveData();

        calorieContainer.innerHTML = `
                <div class="flex flex-col items-center justify-center h-full gap-6">
                    <h2 class="text-3xl md:text-4xl font-extrabold text-green-700 text-center">Your Daily Calorie Needs</h2>
                    <div class="bg-gray-50 w-full md:w-3/4 lg:w-2/3 rounded-2xl shadow-lg p-8 flex flex-col items-center gap-4">
                        <div class="flex items-center gap-4">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-10 w-10 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c1.104 0 2 .896 2 2s-.896 2-2 2-2-.896-2-2 .896-2 2-2z" />
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 2v2m0 16v2m10-10h-2M4 12H2m16.95 4.95l-1.414-1.414M6.464 6.464l-1.414-1.414m12.728 0l-1.414 1.414M6.464 17.536l-1.414 1.414" />
                            </svg>
                            <p class="text-2xl md:text-3xl font-bold text-gray-800">${calories} kcal/day</p>
                        </div>
                        <p class="text-center text-gray-600 text-lg md:text-xl">Estimated calories to maintain your current weight.</p>
                        <button type="button" onclick="obj.addKCAL(${calories})" class="mt-4 bg-green-600 text-white px-6 py-3 rounded-xl font-semibold text-lg hover:bg-green-700 shadow-md transition transform hover:scale-105">Track Your Meals</button>
                    </div>
                </div>`;
    }

    addFood() {
        const newFood = {
            id: this.TrackerDB.foodLog.length + 1,
            name: foodName.value,
            calories: Number(foodCalories.value),
            mealType: mealType.value,
            date: new Date().toISOString().split('T')[0]
        };
        if (!newFood.name || !newFood.calories || !newFood.mealType) return alert("Please fill all fields");
        this.TrackerDB.foodLog.push(newFood);
        this.saveData();
        this.updateTable();
        foodModal.classList.add('hidden');
    }

    updateTable() {
        const tbody = document.getElementById('foodLog');
        tbody.innerHTML = '';
        this.TrackerDB.foodLog.forEach(food => {
            tbody.innerHTML += `
                        <tr data-id="${food.id}" class="hover:bg-gray-50 transition">
                            <td class="py-2 sm:py-4 px-4 sm:px-6 font-medium">${food.name}</td>
                            <td class="py-2 sm:py-4 px-4 sm:px-6 text-gray-500">${food.mealType}</td>
                            <td class="py-2 sm:py-4 px-4 sm:px-6 text-gray-500">${food.calories}</td>
                            <td class="py-2 sm:py-4 px-4 sm:px-6 text-gray-500">${food.date}</td>
                            <td class="py-2 sm:py-4 px-4 sm:px-6 text-center">
                                <button onclick='obj.deleteFood(${food.id})' class="text-red-500 hover:text-red-700 font-bold transition">Delete</button>
                            </td>
                        </tr>`;
        });
    }

    deleteFood(id) {
        this.TrackerDB.foodLog = this.TrackerDB.foodLog.filter(food => food.id !== id);
        this.saveData();
        this.updateTable();
    }

    addKCAL(kcal) {
        this.TrackerDB.calorie = kcal;
        this.saveData();
        window.location.href = "#foodTracker"
    }
}

const obj = new FitnessTracker();