const test = {
    isDemo: false,
    currentTrial: 0,
    totalTrials: 20,
    trialData: [],
    currentTarget: '',
    currentStimulus: null,
    startTime: null,
    participantName: '',

    generateTrial() {
        // select one target letter randomly
        this.currentTarget = letters[Math.floor(Math.random() * letters.length)];
        
        // randomly decide if trial should contain target
        const shouldContainTarget = Math.random() < 0.5;
        
        if (shouldContainTarget) {
            // use target letter in either global or local position
            const otherLetters = letters.filter(l => l !== this.currentTarget);
            const otherLetter = otherLetters[Math.floor(Math.random() * otherLetters.length)];
            const isGlobal = Math.random() < 0.5;
            
            this.currentStimulus = {
                global: isGlobal ? this.currentTarget : otherLetter,
                local: isGlobal ? otherLetter : this.currentTarget,
                containsTarget: true,
                targetPosition: isGlobal ? 'Global' : 'Local'
            };
        } else {
            // use non-target letters
            const availableLetters = letters.filter(l => l !== this.currentTarget);
            const global = availableLetters[Math.floor(Math.random() * availableLetters.length)];
            const local = availableLetters[Math.floor(Math.random() * availableLetters.length)];
            this.currentStimulus = {
                global,
                local,
                containsTarget: false,
                targetPosition: 'Absent'
            };
        }
        return this.currentStimulus;
    },

    showTrial() {
        const stimulus = this.generateTrial();
        display.disableButtons();
        display.updateTrialInfo(this.currentTrial + 1, this.totalTrials, this.currentTarget);
        display.showTargetPrep(this.currentTarget, () => {
            display.createNavonFigure(stimulus.global, stimulus.local);
            display.enableButtons();
            this.startTime = Date.now();
        });
    },

    // start demo test
    startDemo() {
        this.isDemo = true;
        this.currentTrial = 0;
        this.trialData = [];
        
        // set up demo trial
        this.currentTarget = 'H';
        this.currentStimulus = {
            global: 'E',
            local: 'H',
            containsTarget: true,
            targetPosition: 'Local'
        };

        display.showSection('test-area');
        display.showDemoInstructions();
        display.createNavonFigure(this.currentStimulus.global, this.currentStimulus.local);
        this.startTime = Date.now();
    },

    // start test
    startTest() {
        this.isDemo = false;
        const raw = parseInt(document.getElementById('trialCount').value);
        const errorEl = document.getElementById('trialCountError');
        if (raw < 5) {
            errorEl.textContent = 'Minimum is 5 trials. Please enter a number between 5 and 100.';
            errorEl.style.display = 'block';
            return;
        }
        if (raw > 100) {
            errorEl.textContent = 'Maximum is 100 trials. Please enter a number between 5 and 100.';
            errorEl.style.display = 'block';
            return;
        }
        errorEl.style.display = 'none';

        const rawName = document.getElementById('participantName').value.trim();
        this.participantName = rawName || 'unknown';
        this.totalTrials = raw;

        this.currentTrial = 0;
        this.trialData = [];

        display.showSection('test-area');
        display.resetResponseButtons();
        this.showTrial();
    },

    // handle responses and update data accordingly
    handleResponse(response) {
        const endTime = Date.now();
        const reactionTime = endTime - this.startTime;

        if (this.isDemo) {
            const correct = response === this.currentStimulus.containsTarget;
            display.showDemoFeedback(correct, this.currentStimulus);
            return;
        }

        this.trialData.push({
            trial: this.currentTrial + 1,
            target: this.currentTarget,
            global: this.currentStimulus.global,
            local: this.currentStimulus.local,
            targetPosition: this.currentStimulus.targetPosition,
            containsTarget: this.currentStimulus.containsTarget,
            response: response,
            correct: response === this.currentStimulus.containsTarget,
            reactionTime: reactionTime
        });

        if (this.currentTrial < this.totalTrials - 1) {
            this.currentTrial++;
            this.showTrial();
        } else {
            results.showResults(this.trialData, this.participantName);
        }
    },

    // return to starting instruction page
    returnToStart() {
        display.showSection('instructions');
        display.resetResponseButtons();
    }
};
