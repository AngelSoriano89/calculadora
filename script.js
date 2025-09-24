class Calculator {
    constructor() {
        this.previousOperand = '';
        this.currentOperand = '0';
        this.operation = null;
        this.history = [];
        this.maxHistory = 12;
        this.lastResult = null;
        this.justComputed = false;
    }

    init() {
        this.cacheDom();
        this.createButtons();
        this.bindHistoryActions();
        this.initTabs();
        this.initGraph();
        this.initConverter();
        this.switchTab('calculator');
        this.updateDisplay();
        this.updateHistoryDisplay();
    }

    cacheDom() {
        this.previousDisplay = document.getElementById('previous');
        this.currentDisplay = document.getElementById('current');
        this.buttonsContainer = document.querySelector('.calculator .buttons');
        this.historyList = document.getElementById('history-list');
        this.clearHistoryButton = document.getElementById('clear-history');

        this.tabButtons = document.querySelectorAll('.tab-btn');
        this.tabContents = document.querySelectorAll('.tab-content');

        this.functionInput = document.getElementById('function-input');
        this.plotButton = document.getElementById('plot-btn');
        this.graphCanvas = document.getElementById('graph-canvas');

        this.conversionTypeSelect = document.getElementById('conversion-type');
        this.fromValueInput = document.getElementById('from-value');
        this.toValueInput = document.getElementById('to-value');
        this.fromUnitSelect = document.getElementById('from-unit');
        this.toUnitSelect = document.getElementById('to-unit');
        this.convertButton = document.getElementById('convert-btn');
    }

    updateDisplay() {
        if (this.previousDisplay) {
            const previousText =
                this.previousOperand !== '' && this.operation
                    ? `${this.previousOperand} ${this.operation}`
                    : '';
            this.previousDisplay.textContent = previousText;
        }

        if (this.currentDisplay) {
            this.currentDisplay.textContent = this.currentOperand;
        }
    }

    clear() {
        this.previousOperand = '';
        this.currentOperand = '0';
        this.operation = null;
        this.justComputed = false;
    }

    delete() {
        if (this.currentOperand === 'Error' || this.justComputed) {
            this.currentOperand = '0';
            this.justComputed = false;
            return;
        }

        if (this.currentOperand.length <= 1) {
            this.currentOperand = '0';
        } else {
            this.currentOperand = this.currentOperand.slice(0, -1);
        }
    }

    appendNumber(value) {
        if (this.currentOperand === 'Error' || (this.justComputed && this.operation === null)) {
            this.currentOperand = '0';
            this.justComputed = false;
        }

        if (this.justComputed && this.operation !== null) {
            this.currentOperand = '0';
            this.justComputed = false;
        }

        if (value === '.' && this.currentOperand.includes('.')) {
            return;
        }

        if (this.currentOperand === '0' && value !== '.') {
            this.currentOperand = value.toString();
        } else if (this.currentOperand === '0' && value === '.') {
            this.currentOperand = '0.';
        } else {
            this.currentOperand += value.toString();
        }
    }

    chooseOperation(operation) {
        if (this.currentOperand === 'Error') {
            return;
        }

        const currentValue = parseFloat(this.currentOperand);
        if (Number.isNaN(currentValue)) {
            return;
        }

        if (this.operation !== null && !this.justComputed) {
            this.compute();
        }

        this.operation = operation;
        this.previousOperand = this.currentOperand;
        this.currentOperand = '0';
        this.justComputed = false;
    }

    compute() {
        if (this.operation === null) {
            return;
        }

        const prev = parseFloat(this.previousOperand);
        const current = parseFloat(this.currentOperand);

        if (Number.isNaN(prev) || Number.isNaN(current)) {
            return;
        }

        let result;
        switch (this.operation) {
            case '+':
                result = prev + current;
                break;
            case '-':
                result = prev - current;
                break;
            case '*':
                result = prev * current;
                break;
            case '/':
                if (current === 0) {
                    this.setError('División por cero');
                    return;
                }
                result = prev / current;
                break;
            case '^':
                result = Math.pow(prev, current);
                break;
            default:
                return;
        }

        if (!Number.isFinite(result)) {
            this.setError('Resultado indefinido');
            return;
        }

        const formattedResult = this.formatResult(result);
        const expression = `${this.formatNumber(prev)} ${this.operation} ${this.formatNumber(current)}`;

        this.currentOperand = formattedResult;
        this.previousOperand = '';
        this.operation = null;
        this.justComputed = true;
        this.lastResult = formattedResult;
        this.addToHistory(expression, formattedResult);
    }

    percent() {
        if (this.currentOperand === 'Error') {
            return;
        }

        const value = parseFloat(this.currentOperand);
        if (Number.isNaN(value)) {
            return;
        }

        const result = this.formatResult(value / 100);
        this.addToHistory(`${this.formatNumber(value)} %`, result);
        this.currentOperand = result;
        this.previousOperand = '';
        this.operation = null;
        this.justComputed = true;
        this.lastResult = result;
    }

    toggleSign() {
        if (this.currentOperand === 'Error') {
            return;
        }

        const value = parseFloat(this.currentOperand);
        if (Number.isNaN(value)) {
            return;
        }

        this.currentOperand = this.formatResult(-value);
        this.justComputed = false;
    }

    setConstant(value, label) {
        const formatted = this.formatResult(value);
        this.currentOperand = formatted;
        this.previousOperand = '';
        this.operation = null;
        this.justComputed = true;
        this.lastResult = formatted;
        this.addToHistory(label, formatted);
    }

    recallAnswer() {
        if (this.lastResult === null) {
            return;
        }

        this.currentOperand = this.lastResult;
        this.previousOperand = '';
        this.operation = null;
        this.justComputed = true;
    }

    scientificFunction(func) {
        if (this.currentOperand === 'Error') {
            return;
        }

        const value = parseFloat(this.currentOperand);
        if (Number.isNaN(value)) {
            return;
        }

        let result;
        switch (func) {
            case 'sin':
                result = Math.sin(value);
                break;
            case 'cos':
                result = Math.cos(value);
                break;
            case 'tan':
                result = Math.tan(value);
                break;
            case 'log':
                if (value <= 0) {
                    this.setError('Log indefinido');
                    return;
                }
                result = Math.log10(value);
                break;
            case 'ln':
                if (value <= 0) {
                    this.setError('Ln indefinido');
                    return;
                }
                result = Math.log(value);
                break;
            case 'sqrt':
                if (value < 0) {
                    this.setError('Raíz indefinida');
                    return;
                }
                result = Math.sqrt(value);
                break;
            case 'exp':
                result = Math.exp(value);
                break;
            default:
                return;
        }

        const formatted = this.formatResult(result);
        this.addToHistory(`${func}(${this.formatNumber(value)})`, formatted);
        this.currentOperand = formatted;
        this.previousOperand = '';
        this.operation = null;
        this.justComputed = true;
        this.lastResult = formatted;
    }

    factorial() {
        if (this.currentOperand === 'Error') {
            return;
        }

        const value = parseFloat(this.currentOperand);
        if (!Number.isFinite(value) || value < 0 || Math.floor(value) !== value) {
            this.setError('Factorial indefinido');
            return;
        }

        let result = 1;
        for (let i = 2; i <= value; i += 1) {
            result *= i;
            if (!Number.isFinite(result)) {
                this.setError('Resultado demasiado grande');
                return;
            }
        }

        const formatted = this.formatResult(result);
        this.addToHistory(`${this.formatNumber(value)}!`, formatted);
        this.currentOperand = formatted;
        this.previousOperand = '';
        this.operation = null;
        this.justComputed = true;
        this.lastResult = formatted;
    }

    createButtons() {
        if (!this.buttonsContainer) {
            console.error('Contenedor de botones no encontrado');
            return;
        }

        const layout = [
            { label: 'C', classes: ['function'], handler: () => this.clear() },
            { label: 'DEL', classes: ['function'], handler: () => this.delete() },
            { label: 'π', classes: ['function'], handler: () => this.setConstant(Math.PI, 'π') },
            { label: 'e', classes: ['function'], handler: () => this.setConstant(Math.E, 'e') },

            { label: 'sin', classes: ['function'], handler: () => this.scientificFunction('sin') },
            { label: 'cos', classes: ['function'], handler: () => this.scientificFunction('cos') },
            { label: 'tan', classes: ['function'], handler: () => this.scientificFunction('tan') },
            { label: 'Ans', classes: ['function'], handler: () => this.recallAnswer() },

            { label: 'log', classes: ['function'], handler: () => this.scientificFunction('log') },
            { label: 'ln', classes: ['function'], handler: () => this.scientificFunction('ln') },
            { label: '√', classes: ['function'], handler: () => this.scientificFunction('sqrt') },
            { label: '^', classes: ['operator'], handler: () => this.chooseOperation('^') },

            { label: '7', classes: [], handler: () => this.appendNumber('7') },
            { label: '8', classes: [], handler: () => this.appendNumber('8') },
            { label: '9', classes: [], handler: () => this.appendNumber('9') },
            { label: '/', classes: ['operator'], handler: () => this.chooseOperation('/') },

            { label: '4', classes: [], handler: () => this.appendNumber('4') },
            { label: '5', classes: [], handler: () => this.appendNumber('5') },
            { label: '6', classes: [], handler: () => this.appendNumber('6') },
            { label: '×', classes: ['operator'], handler: () => this.chooseOperation('*') },

            { label: '1', classes: [], handler: () => this.appendNumber('1') },
            { label: '2', classes: [], handler: () => this.appendNumber('2') },
            { label: '3', classes: [], handler: () => this.appendNumber('3') },
            { label: '-', classes: ['operator'], handler: () => this.chooseOperation('-') },

            { label: '0', classes: [], handler: () => this.appendNumber('0') },
            { label: '.', classes: [], handler: () => this.appendNumber('.') },
            { label: '%', classes: ['function'], handler: () => this.percent() },
            { label: '+', classes: ['operator'], handler: () => this.chooseOperation('+') },

            { label: 'x!', classes: ['function'], handler: () => this.factorial() },
            { label: '±', classes: ['function'], handler: () => this.toggleSign() },
            { label: 'exp', classes: ['function'], handler: () => this.scientificFunction('exp') },
            { label: '=', classes: ['operator'], handler: () => this.compute() }
        ];

        this.buttonsContainer.innerHTML = '';

        layout.forEach((btn) => {
            const button = document.createElement('button');
            button.textContent = btn.label;
            btn.classes.forEach((cls) => {
                if (cls) {
                    button.classList.add(cls);
                }
            });

            button.addEventListener('click', () => {
                try {
                    btn.handler();
                } catch (error) {
                    console.error('Error en acción del botón:', error);
                    this.setError('Error');
                    return;
                }
                this.updateDisplay();
            });

            this.buttonsContainer.appendChild(button);
        });
    }

    bindHistoryActions() {
        if (!this.clearHistoryButton) {
            return;
        }

        this.clearHistoryButton.addEventListener('click', () => {
            this.clearHistory();
            this.updateHistoryDisplay();
        });
    }

    addToHistory(expression, result) {
        if (!expression) {
            return;
        }

        this.history.unshift({ expression, result });
        if (this.history.length > this.maxHistory) {
            this.history.pop();
        }
        this.updateHistoryDisplay();
    }

    updateHistoryDisplay() {
        if (!this.historyList) {
            return;
        }

        this.historyList.innerHTML = '';
        this.history.forEach((item) => {
            const li = document.createElement('li');
            li.innerHTML = `<strong>${item.expression}</strong> = ${item.result}`;
            this.historyList.appendChild(li);
        });
    }

    clearHistory() {
        this.history = [];
    }

    initTabs() {
        if (!this.tabButtons || !this.tabButtons.length) {
            return;
        }

        this.tabButtons.forEach((btn) => {
            btn.addEventListener('click', () => {
                const target = btn.dataset.tab;
                this.switchTab(target);
            });
        });
    }

    switchTab(tabName) {
        if (!tabName) {
            return;
        }

        this.tabButtons.forEach((btn) => {
            if (btn.dataset.tab === tabName) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });

        this.tabContents.forEach((content) => {
            if (content.id === tabName) {
                content.classList.add('active');
            } else {
                content.classList.remove('active');
            }
        });

        if (tabName === 'graph') {
            this.resizeCanvas();
        }
    }

    initGraph() {
        if (!this.graphCanvas || !this.plotButton) {
            return;
        }

        this.graphCtx = this.graphCanvas.getContext('2d');
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());

        this.plotButton.addEventListener('click', () => {
            const expression = this.functionInput.value.trim();
            if (!expression) {
                return;
            }
            this.drawAxes();
            this.plotFunction(expression);
        });
    }

    resizeCanvas() {
        if (!this.graphCanvas) {
            return;
        }

        const rect = this.graphCanvas.getBoundingClientRect();
        this.graphCanvas.width = rect.width || 320;
        this.graphCanvas.height = 320;
        this.drawAxes();
    }

    drawAxes() {
        if (!this.graphCtx) {
            return;
        }

        const ctx = this.graphCtx;
        const { width, height } = this.graphCanvas;
        ctx.clearRect(0, 0, width, height);

        ctx.strokeStyle = '#d0d7e2';
        ctx.lineWidth = 1;

        ctx.beginPath();
        ctx.moveTo(0, height / 2);
        ctx.lineTo(width, height / 2);
        ctx.moveTo(width / 2, 0);
        ctx.lineTo(width / 2, height);
        ctx.stroke();
    }

    plotFunction(expression) {
        if (!this.graphCtx) {
            return;
        }

        const ctx = this.graphCtx;
        const { width, height } = this.graphCanvas;
        const xMin = -10;
        const xMax = 10;
        const yMin = -10;
        const yMax = 10;

        ctx.beginPath();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#ff6b00';

        let previousPointValid = false;

        let fn;
        try {
            fn = new Function('x', `with (Math) { return ${expression}; }`);
        } catch (error) {
            alert('Expresión inválida. Usa funciones de Math, por ejemplo: sin(x)');
            return;
        }

        for (let px = 0; px <= width; px += 1) {
            const x = xMin + (px / width) * (xMax - xMin);
            let y;
            try {
                y = fn(x);
            } catch (error) {
                previousPointValid = false;
                continue;
            }

            if (!Number.isFinite(y)) {
                previousPointValid = false;
                continue;
            }

            const py = height - ((y - yMin) / (yMax - yMin)) * height;

            if (!previousPointValid) {
                ctx.moveTo(px, py);
                previousPointValid = true;
            } else {
                ctx.lineTo(px, py);
            }
        }

        ctx.stroke();
    }

    initConverter() {
        if (!this.conversionTypeSelect || !this.fromUnitSelect || !this.toUnitSelect) {
            return;
        }

        this.unitData = {
            length: {
                base: 'm',
                units: {
                    mm: 0.001,
                    cm: 0.01,
                    m: 1,
                    km: 1000,
                    in: 0.0254,
                    ft: 0.3048,
                    yd: 0.9144,
                    mi: 1609.34
                }
            },
            weight: {
                base: 'kg',
                units: {
                    mg: 0.000001,
                    g: 0.001,
                    kg: 1,
                    t: 1000,
                    oz: 0.0283495,
                    lb: 0.453592
                }
            },
            temperature: {
                base: 'c',
                units: {
                    c: 'Celsius',
                    f: 'Fahrenheit',
                    k: 'Kelvin'
                }
            }
        };

        this.populateUnits();

        this.conversionTypeSelect.addEventListener('change', () => {
            this.populateUnits();
            this.convertUnits();
        });

        ['change', 'input'].forEach((eventName) => {
            this.fromUnitSelect.addEventListener(eventName, () => this.convertUnits());
            this.toUnitSelect.addEventListener(eventName, () => this.convertUnits());
        });

        if (this.fromValueInput) {
            this.fromValueInput.addEventListener('input', () => this.convertUnits());
        }

        if (this.convertButton) {
            this.convertButton.addEventListener('click', () => this.convertUnits());
        }

        this.convertUnits();
    }

    populateUnits() {
        const type = this.conversionTypeSelect.value;
        const data = this.unitData[type];
        if (!data) {
            return;
        }

        this.fromUnitSelect.innerHTML = '';
        this.toUnitSelect.innerHTML = '';

        if (type === 'temperature') {
            Object.entries(data.units).forEach(([value, label]) => {
                const optionFrom = new Option(label, value);
                const optionTo = new Option(label, value);
                this.fromUnitSelect.add(optionFrom);
                this.toUnitSelect.add(optionTo);
            });
            this.fromUnitSelect.value = 'c';
            this.toUnitSelect.value = 'f';
        } else {
            Object.keys(data.units).forEach((unit) => {
                const label = unit.toUpperCase();
                const optionFrom = new Option(label, unit);
                const optionTo = new Option(label, unit);
                this.fromUnitSelect.add(optionFrom);
                this.toUnitSelect.add(optionTo);
            });
            this.fromUnitSelect.value = Object.keys(data.units)[0];
            this.toUnitSelect.value = Object.keys(data.units)[1] || Object.keys(data.units)[0];
        }
    }

    convertUnits() {
        if (!this.fromValueInput || !this.toValueInput) {
            return;
        }

        const type = this.conversionTypeSelect.value;
        const value = parseFloat(this.fromValueInput.value);
        const fromUnit = this.fromUnitSelect.value;
        const toUnit = this.toUnitSelect.value;

        if (Number.isNaN(value)) {
            this.toValueInput.value = '';
            return;
        }

        let result;
        if (type === 'temperature') {
            result = this.convertTemperature(value, fromUnit, toUnit);
        } else {
            const data = this.unitData[type];
            const baseValue = value * data.units[fromUnit];
            result = baseValue / data.units[toUnit];
        }

        this.toValueInput.value = this.formatResult(result);
    }

    convertTemperature(value, from, to) {
        let celsius;
        switch (from) {
            case 'c':
                celsius = value;
                break;
            case 'f':
                celsius = (value - 32) * (5 / 9);
                break;
            case 'k':
                celsius = value - 273.15;
                break;
            default:
                celsius = value;
        }

        switch (to) {
            case 'c':
                return celsius;
            case 'f':
                return celsius * (9 / 5) + 32;
            case 'k':
                return celsius + 273.15;
            default:
                return celsius;
        }
    }

    formatResult(value) {
        if (!Number.isFinite(value)) {
            return 'Error';
        }

        if (Math.abs(value) >= 1e10 || (Math.abs(value) > 0 && Math.abs(value) < 1e-6)) {
            return value.toExponential(6);
        }

        const fixed = parseFloat(value.toFixed(10));
        return fixed.toString();
    }

    formatNumber(value) {
        return Number.isFinite(value) ? this.formatResult(value) : 'Error';
    }

    setError(message) {
        console.error(message);
        this.previousOperand = '';
        this.currentOperand = 'Error';
        this.operation = null;
        this.justComputed = false;
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const calculator = new Calculator();
    calculator.init();
});
