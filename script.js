document.addEventListener("DOMContentLoaded", () => {
    // 1. Loading Animation
    let progress = 0;
    const loader = document.getElementById('loader');
    const progressBar = document.getElementById('progress-bar');
    const progressText = document.getElementById('progress-text');

    const loadingInterval = setInterval(() => {
        progress += Math.floor(Math.random() * 10) + 5;
        if (progress >= 100) {
            progress = 100;
            clearInterval(loadingInterval);
            setTimeout(() => {
                loader.style.opacity = '0';
                loader.style.visibility = 'hidden';
            }, 600);
        }
        progressBar.style.width = `${progress}%`;
        progressText.innerText = `${progress}%`;
    }, 80);

    // 2. Parallax Simulation
    window.addEventListener('scroll', () => {
        const scrolled = window.scrollY;
        const heroBg = document.getElementById('hero-bg');
        if(heroBg) heroBg.style.transform = `translateY(${scrolled * 0.35}px)`;
    });

    // 3. Segmented Controls Logic (Replacing Dropdowns)
    let selectedGender = "male";
    let selectedGoal = "loss";

    const setupSegments = (groupId, callback) => {
        const group = document.getElementById(groupId);
        const buttons = group.querySelectorAll('.segment-btn');
        
        buttons.forEach(btn => {
            btn.addEventListener('click', () => {
                // Remove active class from all
                buttons.forEach(b => b.classList.remove('active'));
                // Add active to clicked
                btn.classList.add('active');
                // Update variable
                callback(btn.getAttribute('data-value'));
            });
        });
    };

    setupSegments('gender-segment', (val) => selectedGender = val);
    setupSegments('goal-segment', (val) => selectedGoal = val);

    // 4. Number Counting Animation Helper
    function animateValue(id, start, end, duration) {
        if (start === end) return;
        const obj = document.getElementById(id);
        let startTimestamp = null;
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            const easeProgress = 1 - Math.pow(1 - progress, 4); // easeOutQuart
            obj.innerHTML = Math.floor(easeProgress * (end - start) + start);
            if (progress < 1) {
                window.requestAnimationFrame(step);
            }
        };
        window.requestAnimationFrame(step);
    }

    // 5. Calculator Logic
document.getElementById('healthForm').addEventListener('submit', function(e) {
        e.preventDefault();

        const age = parseFloat(document.getElementById('age').value);
        const heightCm = parseFloat(document.getElementById('height').value);
        const weightKg = parseFloat(document.getElementById('weight').value);

        // Calculate BMR
        let bmr = selectedGender === 'male' 
            ? (10 * weightKg) + (6.25 * heightCm) - (5 * age) + 5
            : (10 * weightKg) + (6.25 * heightCm) - (5 * age) - 161;
            
        // Calculate TDEE (Moderate/Light baseline)
        let targetCalories = bmr * 1.375; 
        
        // Adjust for Goals
        if (selectedGoal === 'loss') targetCalories -= 500;
        if (selectedGoal === 'gain') targetCalories += 500;

        // --- THE MACRO MATH ---
        
        // 1. Protein (2g per kg of bodyweight)
        const protein = weightKg * 2; 
        const proteinCalories = protein * 4; 
        
        // 2. Fat (25% of total calories)
        const fatCalories = targetCalories * 0.25;
        const fat = fatCalories / 9; 

        // 3. Carbs (The remaining calories)
        const carbsCalories = Math.max(0, targetCalories - proteinCalories - fatCalories);
        const carbs = carbsCalories / 4; 
        
        // 4. Fiber (14g per 1000 total calories)
        const fiber = (targetCalories / 1000) * 14; 

        // Calculate Body Status
        const heightM = heightCm / 100;
        const idealWeight = 22 * (heightM * heightM);
        let excessWeight = weightKg - idealWeight;
        
        let excessText = "Optimal Zone";
        if (excessWeight > 2) excessText = `${Math.abs(excessWeight).toFixed(1)} kg over optimal target`;
        if (excessWeight < -2) excessText = `${Math.abs(excessWeight).toFixed(1)} kg under optimal target`;

        // Update Text Status
        document.getElementById('res-excess').innerText = excessText;

        // Trigger Number Animations (Grams)
        animateValue("res-calories", 0, Math.round(targetCalories), 1500);
        animateValue("res-protein", 0, Math.round(protein), 1500);
        animateValue("res-fat", 0, Math.round(fat), 1500);
        animateValue("res-carbs", 0, Math.round(carbs), 1500);
        animateValue("res-fiber", 0, Math.round(fiber), 1500);

        // Trigger Number Animations (Calories)
        animateValue("res-protein-cal", 0, Math.round(proteinCalories), 1500);
        animateValue("res-fat-cal", 0, Math.round(fatCalories), 1500);
        animateValue("res-carbs-cal", 0, Math.round(carbsCalories), 1500);

        // Calculate and Trigger Progress Bars
        const proteinPct = (proteinCalories / targetCalories) * 100;
        const carbsPct = (carbsCalories / targetCalories) * 100;
        const fatPct = (fatCalories / targetCalories) * 100;

        setTimeout(() => {
            document.getElementById('bar-protein').style.width = `${proteinPct}%`;
            document.getElementById('bar-carbs').style.width = `${carbsPct}%`;
            document.getElementById('bar-fat').style.width = `${fatPct}%`;
        }, 50);
    });
});