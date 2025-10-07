class FitnessTracker {
            constructor() {
                this.TrackerDB = this.loadData();
                this.updateDashboard();
                this.renderFoods();
                this.renderWorkouts();
            }

            loadData() {
                const data = localStorage.getItem("TrackerDB");
                return data ? JSON.parse(data) : {
                    calorie: 2000,
                    foodLog: [],
                    workouts: []
                };
            }

            saveData() {
                localStorage.setItem("TrackerDB", JSON.stringify(this.TrackerDB));
                this.updateDashboard();
            }

            updateDashboard() {
                document.getElementById('dailyCalories').textContent = this.TrackerDB.calorie;
                document.getElementById('totalFoods').textContent = this.TrackerDB.foodLog.length;
                document.getElementById('totalWorkouts').textContent = this.TrackerDB.workouts.length;
                
                // Update progress ring
                const totalCalories = this.TrackerDB.foodLog.reduce((sum, food) => sum + food.calories, 0);
                const progress = Math.min((totalCalories / this.TrackerDB.calorie) * 100, 100);
                this.updateProgressRing(progress);
            }

            updateProgressRing(progress) {
                const circle = document.getElementById('calorieProgress');
                const radius = 72;
                const circumference = 2 * Math.PI * radius;
                const offset = circumference - (progress / 100) * circumference;
                
                circle.style.strokeDasharray = `${circumference} ${circumference}`;
                circle.style.strokeDashoffset = offset;
                
                document.getElementById('calorieProgressText').textContent = `${Math.round(progress)}%`;
            }

            calculateCalories() {
                const weight = parseFloat(document.getElementById('weight').value);
                const height = parseFloat(document.getElementById('height').value);
                const age = parseInt(document.getElementById('age').value);
                const gender = document.querySelector('input[name="gender"]:checked')?.value;
                const activity = parseFloat(document.getElementById('activity').value);

                if (!weight || !height || !age || !gender || !activity) {
                    this.showAlert('Please fill all fields', 'error');
                    return;
                }

                let bmr = gender === 'male'
                    ? 10 * weight + 6.25 * height - 5 * age + 5
                    : 10 * weight + 6.25 * height - 5 * age - 161;

                const calories = Math.round(bmr * activity);
                this.TrackerDB.calorie = calories;
                this.saveData();

                document.getElementById('calorieContainer').innerHTML = `
                    <div class="text-center p-8">
                        <i class="fas fa-fire text-6xl text-green-500 mb-4"></i>
                        <h2 class="text-4xl font-bold text-green-500 mb-4">${calories} kcal/day</h2>
                        <p class="text-xl mb-6">Your daily calorie needs to maintain current weight</p>
                        <button onclick="fitnessTracker.updateDashboard()" 
                            class="bg-green-600 text-white px-8 py-3 rounded-xl font-semibold hover:bg-green-700 transition">
                            View Dashboard
                        </button>
                    </div>
                `;
            }

            showFoodModal(editId = null) {
                const modal = document.getElementById('foodModal');
                const title = document.getElementById('modalTitle');
                const form = document.getElementById('foodForm');
                
                if (editId) {
                    title.textContent = 'Edit Food';
                    const food = this.TrackerDB.foodLog.find(f => f.id === editId);
                    if (food) {
                        document.getElementById('editFoodId').value = food.id;
                        document.getElementById('foodName').value = food.name;
                        document.getElementById('foodCalories').value = food.calories;
                        document.getElementById('mealType').value = food.mealType;
                    }
                } else {
                    title.textContent = 'Add Food';
                    form.reset();
                    document.getElementById('editFoodId').value = '';
                }
                
                modal.classList.remove('hidden');
            }

            hideFoodModal() {
                document.getElementById('foodModal').classList.add('hidden');
            }

            saveFood() {
                const id = document.getElementById('editFoodId').value;
                const name = document.getElementById('foodName').value.trim();
                const calories = parseInt(document.getElementById('foodCalories').value);
                const mealType = document.getElementById('mealType').value;

                if (!name || !calories || !mealType) {
                    this.showAlert('Please fill all fields', 'error');
                    return;
                }

                const foodData = {
                    id: id ? parseInt(id) : Date.now(),
                    name,
                    calories,
                    mealType,
                    date: new Date().toISOString().split('T')[0]
                };

                if (id) {
                    // Update existing food
                    const index = this.TrackerDB.foodLog.findIndex(f => f.id === parseInt(id));
                    if (index !== -1) {
                        this.TrackerDB.foodLog[index] = foodData;
                    }
                } else {
                    // Add new food
                    this.TrackerDB.foodLog.push(foodData);
                }

                this.saveData();
                this.renderFoods();
                this.hideFoodModal();
                this.showAlert(`Food ${id ? 'updated' : 'added'} successfully!`, 'success');
            }

            editFood(id) {
                this.showFoodModal(id);
            }

            deleteFood(id) {
                if (confirm('Are you sure you want to delete this food?')) {
                    this.TrackerDB.foodLog = this.TrackerDB.foodLog.filter(food => food.id !== id);
                    this.saveData();
                    this.renderFoods();
                    this.showAlert('Food deleted successfully!', 'success');
                }
            }

            renderFoods() {
                const tbody = document.getElementById('foodLog');
                const emptyState = document.getElementById('emptyState');
                
                if (this.TrackerDB.foodLog.length === 0) {
                    tbody.innerHTML = '';
                    emptyState.classList.remove('hidden');
                    return;
                }

                emptyState.classList.add('hidden');
                tbody.innerHTML = this.TrackerDB.foodLog.map(food => `
                    <tr class="hover:bg-white hover:bg-opacity-5 transition">
                        <td class="py-4 px-6 font-medium">${food.name}</td>
                        <td class="py-4 px-6 capitalize">${food.mealType}</td>
                        <td class="py-4 px-6">${food.calories} kcal</td>
                        <td class="py-4 px-6">${food.date}</td>
                        <td class="py-4 px-6 text-center">
                            <button onclick="fitnessTracker.editFood(${food.id})" 
                                class="text-blue-400 hover:text-blue-300 mr-4 transition">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button onclick="fitnessTracker.deleteFood(${food.id})" 
                                class="text-red-400 hover:text-red-300 transition">
                                <i class="fas fa-trash"></i>
                            </button>
                        </td>
                    </tr>
                `).join('');
            }

            showWorkoutModal(editId = null) {
                const modal = document.getElementById('workoutModal');
                const title = document.getElementById('workoutModalTitle');
                
                if (editId) {
                    title.textContent = 'Edit Workout';
                    const workout = this.TrackerDB.workouts.find(w => w.id === editId);
                    if (workout) {
                        document.getElementById('editWorkoutId').value = workout.id;
                        document.getElementById('workoutName').value = workout.name;
                        document.getElementById('workoutType').value = workout.type;
                        document.getElementById('workoutDuration').value = workout.duration;
                    }
                } else {
                    title.textContent = 'Add Workout';
                    document.getElementById('editWorkoutId').value = '';
                }
                
                modal.classList.remove('hidden');
            }

            hideWorkoutModal() {
                document.getElementById('workoutModal').classList.add('hidden');
            }

            saveWorkout() {
                const id = document.getElementById('editWorkoutId').value;
                const name = document.getElementById('workoutName').value.trim();
                const type = document.getElementById('workoutType').value;
                const duration = parseInt(document.getElementById('workoutDuration').value);

                if (!name || !duration) {
                    this.showAlert('Please fill all fields', 'error');
                    return;
                }

                const workoutData = {
                    id: id ? parseInt(id) : Date.now(),
                    name,
                    type,
                    duration,
                    date: new Date().toISOString().split('T')[0]
                };

                if (id) {
                    const index = this.TrackerDB.workouts.findIndex(w => w.id === parseInt(id));
                    if (index !== -1) {
                        this.TrackerDB.workouts[index] = workoutData;
                    }
                } else {
                    this.TrackerDB.workouts.push(workoutData);
                }

                this.saveData();
                this.renderWorkouts();
                this.hideWorkoutModal();
                this.showAlert(`Workout ${id ? 'updated' : 'added'} successfully!`, 'success');
            }

            deleteWorkout(id) {
                if (confirm('Are you sure you want to delete this workout?')) {
                    this.TrackerDB.workouts = this.TrackerDB.workouts.filter(workout => workout.id !== id);
                    this.saveData();
                    this.renderWorkouts();
                    this.showAlert('Workout deleted successfully!', 'success');
                }
            }

            renderWorkouts() {
                const grid = document.getElementById('workoutsGrid');
                
                if (this.TrackerDB.workouts.length === 0) {
                    grid.innerHTML = `
                        <div class="md:col-span-3 text-center py-16 glass-card rounded-3xl">
                            <i class="fas fa-dumbbell text-6xl text-gray-400 mb-4"></i>
                            <h3 class="text-2xl font-bold text-gray-300 mb-2">No workouts logged yet</h3>
                            <p class="text-gray-400">Start by adding your first workout!</p>
                        </div>
                    `;
                    return;
                }

                grid.innerHTML = this.TrackerDB.workouts.map(workout => `
                    <div class="glass-card rounded-3xl p-6 transform hover:scale-105 transition duration-300">
                        <div class="flex justify-between items-start mb-4">
                            <h3 class="text-xl font-bold">${workout.name}</h3>
                            <span class="capitalize px-3 py-1 bg-green-500 bg-opacity-20 text-green-300 rounded-full text-sm">
                                ${workout.type}
                            </span>
                        </div>
                        <div class="space-y-2 text-gray-300">
                            <div class="flex justify-between">
                                <span>Duration:</span>
                                <span class="font-semibold">${workout.duration} min</span>
                            </div>
                            <div class="flex justify-between">
                                <span>Date:</span>
                                <span>${workout.date}</span>
                            </div>
                        </div>
                        <div class="flex justify-end gap-2 mt-4">
                            <button onclick="fitnessTracker.showWorkoutModal(${workout.id})" 
                                class="text-blue-400 hover:text-blue-300 transition">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button onclick="fitnessTracker.deleteWorkout(${workout.id})" 
                                class="text-red-400 hover:text-red-300 transition">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </div>
                `).join('');
            }

            showAlert(message, type) {
                // Create alert element
                const alert = document.createElement('div');
                alert.className = `fixed top-4 right-4 px-6 py-4 rounded-2xl font-semibold text-white z-50 transform transition-transform duration-300 ${
                    type === 'error' ? 'bg-red-500' : 'bg-green-500'
                }`;
                alert.textContent = message;
                
                document.body.appendChild(alert);
                
                // Remove alert after 3 seconds
                setTimeout(() => {
                    alert.style.transform = 'translateX(100%)';
                    setTimeout(() => alert.remove(), 300);
                }, 3000);
            }
        }

        // Initialize the fitness tracker
        const fitnessTracker = new FitnessTracker();

        // Smooth scrolling for navigation links
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });