  /* ==========================================================
     CALCULATOR ENGINE
     A small state machine driving the two-line LED display:
     - `expression` shows the running history (e.g. "12 + 4")
     - `result` shows the live/current value
     Chained operations evaluate left-to-right on each new
     operator press, matching how real desk calculators behave.
     ========================================================== */

  const expressionEl = document.getElementById('expression');
  const resultEl = document.getElementById('result');

  let currentValue = '0';       // the number currently being typed/displayed
  let previousValue = null;     // the accumulated value so far
  let pendingOperator = null;   // '+', '-', '*', '/'
  let justEvaluated = false;    // true right after "=" so next digit starts fresh
  let awaitingNewValue = false; // true right after an operator so next digit replaces the display
  let expressionText = '';      // human-readable history line

  const OPERATOR_SYMBOLS = { add: '+', subtract: '−', multiply: '×', divide: '÷' };
  const OPERATOR_VALUES  = { add: '+', subtract: '-', multiply: '*', divide: '/' };

  function formatNumber(numStr) {
    if (numStr === 'Error') return numStr;
    const num = Number(numStr);
    if (!isFinite(num)) return 'Error';
    // Trim floating point noise, keep it readable
    const rounded = Math.round(num * 1e10) / 1e10;
    return rounded.toString();
  }

  function render() {
    expressionEl.textContent = expressionText || '\u00A0';
    resultEl.textContent = currentValue;
  }

  function inputDigit(digit) {
    if (justEvaluated) {
      currentValue = digit === '.' ? '0.' : digit;
      expressionText = '';
      justEvaluated = false;
      render();
      return;
    }
    if (awaitingNewValue) {
      currentValue = digit === '.' ? '0.' : digit;
      awaitingNewValue = false;
      render();
      return;
    }
    if (digit === '.') {
      if (currentValue.includes('.')) return;
      currentValue += '.';
      render();
      return;
    }
    currentValue = currentValue === '0' ? digit : currentValue + digit;
    render();
  }

  function compute(a, op, b) {
    switch (op) {
      case '+': return a + b;
      case '-': return a - b;
      case '*': return a * b;
      case '/': return b === 0 ? NaN : a / b;
      default: return b;
    }
  }

  function setOperator(action) {
    const opValue = OPERATOR_VALUES[action];
    const opSymbol = OPERATOR_SYMBOLS[action];

    if (pendingOperator !== null && awaitingNewValue) {
      // Operator pressed twice in a row (e.g. "5 +" then "-"): just swap it
      pendingOperator = opValue;
      expressionText = `${formatNumber(String(previousValue))} ${opSymbol}`;
      render();
      return;
    }

    if (pendingOperator !== null && !justEvaluated) {
      // Chain: evaluate what we have so far, then continue
      const result = compute(previousValue, pendingOperator, parseFloat(currentValue));
      currentValue = formatNumber(String(result));
      previousValue = parseFloat(currentValue);
    } else {
      previousValue = parseFloat(currentValue);
    }

    pendingOperator = opValue;
    expressionText = `${formatNumber(String(previousValue))} ${opSymbol}`;
    justEvaluated = false;
    awaitingNewValue = true;
    render();
  }

  function equals() {
    if (pendingOperator === null || previousValue === null) return;
    const b = parseFloat(currentValue);
    expressionText = `${formatNumber(String(previousValue))} ${OPERATOR_SYMBOLS[Object.keys(OPERATOR_VALUES).find(k => OPERATOR_VALUES[k] === pendingOperator)]} ${formatNumber(String(b))} =`;
    const result = compute(previousValue, pendingOperator, b);
    currentValue = formatNumber(String(result));
    pendingOperator = null;
    previousValue = null;
    justEvaluated = true;
    awaitingNewValue = false;
    render();
  }

  function clearAll() {
    currentValue = '0';
    previousValue = null;
    pendingOperator = null;
    expressionText = '';
    justEvaluated = false;
    awaitingNewValue = false;
    render();
  }

  function negate() {
    if (currentValue === '0') return;
    currentValue = currentValue.startsWith('-') ? currentValue.slice(1) : '-' + currentValue;
    render();
  }

  function percent() {
    const num = parseFloat(currentValue) / 100;
    currentValue = formatNumber(String(num));
    render();
  }

  function flashKey(button) {
    button.classList.add('pressed');
    setTimeout(() => button.classList.remove('pressed'), 100);
  }

  // ---------------- Click handling ----------------
  document.querySelectorAll('.key').forEach(button => {
    button.addEventListener('click', () => {
      flashKey(button);
      const num = button.dataset.num;
      const action = button.dataset.action;

      if (num !== undefined) {
        inputDigit(num);
      } else if (action in OPERATOR_VALUES) {
        setOperator(action);
      } else if (action === 'equals') {
        equals();
      } else if (action === 'clear') {
        clearAll();
      } else if (action === 'negate') {
        negate();
      } else if (action === 'percent') {
        percent();
      }
    });
  });

  // ---------------- Keyboard support (bonus) ----------------
  const KEY_TO_ACTION = {
    '+': 'add', '-': 'subtract', '*': 'multiply', '/': 'divide',
    'Enter': 'equals', '=': 'equals', 'Escape': 'clear', '%': 'percent'
  };

  window.addEventListener('keydown', (e) => {
    if (e.key >= '0' && e.key <= '9') {
      inputDigit(e.key);
      highlightKeyFor(e.key);
    } else if (e.key === '.') {
      inputDigit('.');
      highlightKeyFor('.');
    } else if (e.key in KEY_TO_ACTION) {
      const action = KEY_TO_ACTION[e.key];
      if (action in OPERATOR_VALUES) setOperator(action);
      else if (action === 'equals') equals();
      else if (action === 'clear') clearAll();
      else if (action === 'percent') percent();
      highlightKeyForAction(action);
    } else if (e.key === 'Backspace') {
      currentValue = currentValue.length > 1 ? currentValue.slice(0, -1) : '0';
      render();
    }
  });

  function highlightKeyFor(char) {
    const el = document.querySelector(`[data-num="${char}"]`);
    if (el) flashKey(el);
  }
  function highlightKeyForAction(action) {
    const el = document.querySelector(`[data-action="${action}"]`);
    if (el) flashKey(el);
  }

  render();
