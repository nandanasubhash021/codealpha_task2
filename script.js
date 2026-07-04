/**
 * Modern Precision State Controller Machine
 */
class Calculator {
    constructor(expressionDisplay, currentDisplay) {
        this.expressionDisplay = expressionDisplay;
        this.currentDisplay = currentDisplay;
        this.clear();
    }

    clear() {
        this.currentOperand = '0';
        this.previousOperand = '';
        this.operation = undefined;
        this.shouldResetScreen = false;
        this.updateDisplay();
    }

    delete() {
        if (this.shouldResetScreen) return;
        if (this.currentOperand === '0') return;
        
        if (this.currentOperand.length === 1) {
            this.currentOperand = '0';
        } else {
            this.currentOperand = this.currentOperand.slice(0, -1);
        }
        this.updateDisplay();
    }

    appendNumber(number) {
        // Prevent duplicate decimal points safely
        if (number === '.' && this.currentOperand.includes('.')) return;
        
        if (this.currentOperand === '0' && number !== '.') {
            this.currentOperand = number.toString();
        } else if (this.shouldResetScreen) {
            this.currentOperand = number.toString();
            this.shouldResetScreen = false;
        } else {
            this.currentOperand = this.currentOperand.toString() + number.toString();
        }
        this.updateDisplay();
        this.calculateLivePreview();
    }

    chooseOperation(operation) {
        if (this.currentOperand === '') return;
        
        if (this.previousOperand !== '') {
            this.compute(false);
        }
        
        this.operation = operation;
        this.previousOperand = this.currentOperand;
        this.currentOperand = '';
        this.shouldResetScreen = false;
        this.updateDisplay();
    }

    toggleSign() {
        if (this.currentOperand === '0') return;
        this.currentOperand = (parseFloat(this.currentOperand) * -1).toString();
        this.updateDisplay();
        this.calculateLivePreview();
    }

    compute(isFinalResult = true) {
        let computation;
        const prev = parseFloat(this.previousOperand);
        const current = parseFloat(this.currentOperand);
        
        if (isNaN(prev) || isNaN(current)) return;
        
        switch (this.operation) {
            case '+':
                computation = prev + current;
                break;
            case '-':
                computation = prev - current;
                break;
            case '*':
                computation = prev * current;
                break;
            case '/':
                if (current === 0) {
                    this.currentOperand = "Error: Div by 0";
                    this.shouldResetScreen = true;
                    this.updateDisplay();
                    return;
                }
                computation = prev / current;
                break;
            case '%':
                computation = prev % current;
                break;
            default:
                return;
        }

        // Format floats to bypass JavaScript floating-point calculation anomalies
        this.currentOperand = Number(computation.toFixed(8)).toString();
        
        if (isFinalResult) {
            this.operation = undefined;
            this.previousOperand = '';
            this.shouldResetScreen = true;
        } else {
            this.previousOperand = this.currentOperand;
        }
        
        this.updateDisplay();
    }

    getDisplaySymbol(op) {
        if (op === '*') return '×';
        if (op === '/') return '÷';
        if (op === '-') return '−';
        return op;
    }

    calculateLivePreview() {
        if (this.previousOperand && this.operation && this.currentOperand) {
            const prev = parseFloat(this.previousOperand);
            const current = parseFloat(this.currentOperand);
            if (!isNaN(prev) && !isNaN(current)) {
                // Keep background logs active if necessary
            }
        }
    }

    updateDisplay() {
        this.currentDisplay.innerText = this.currentOperand;
        if (this.operation != null) {
            this.expressionDisplay.innerText = `${this.previousOperand} ${this.getDisplaySymbol(this.operation)}`;
        } else {
            this.expressionDisplay.innerText = this.previousOperand;
        }
    }
}

// Global Document Initializations
const expressionTextElement = document.getElementById('expression');
const currentTextElement = document.getElementById('display');
const calculator = new Calculator(expressionTextElement, currentTextElement);

// Delegate Dom UI Clicks
document.querySelector('.keypad-grid').addEventListener('click', (e) => {
    const target = e.target;
    if (!target.matches('button')) return;

    if (target.classList.contains('number-key')) {
        calculator.appendNumber(target.dataset.value);
    } else if (target.classList.contains('operator-key')) {
        calculator.chooseOperation(target.dataset.value);
    } else if (target.id === 'equals-btn') {
        calculator.compute(true);
    } else {
        const action = target.dataset.action;
        if (action === 'clear') calculator.clear();
        if (action === 'delete') calculator.delete();
        if (action === 'toggle-sign') calculator.toggleSign();
    }
});

// Keyboard Mapping Array Handler (Bonus Feature)
document.addEventListener('keydown', (e) => {
    let key = e.key;
    
    if (key >= '0' && key <= '9' || key === '.') {
        calculator.appendNumber(key);
    } else if (key === '+' || key === '-' || key === '*' || key === '/' || key === '%') {
        calculator.chooseOperation(key);
    } else if (key === 'Enter' || key === '=') {
        e.preventDefault();
        calculator.compute(true);
    } else if (key === 'Backspace') {
        calculator.delete();
    } else if (key === 'Escape') {
        calculator.clear();
    }
    
    // Animate matching onscreen keyboard buttons for responsive feedback
    visualKeyboardFeedback(key);
});

function visualKeyboardFeedback(key) {
    let querySelectorString = '';
    if (key >= '0' && key <= '9' || key === '.') querySelectorString = `button[data-value="${key}"]`;
    else if (key === '+' || key === '-' || key === '*' || key === '/') querySelectorString = `button[data-value="${key}"]`;
    else if (key === 'Enter') querySelectorString = '#equals-btn';
    else if (key === 'Backspace') querySelectorString = 'button[data-action="delete"]';
    else if (key === 'Escape') querySelectorString = 'button[data-action="clear"]';

    const button = document.querySelector(querySelectorString);
    if (button) {
        button.classList.add('active-tap');
        button.click(); // Programmatically execute the processing action
    }
}