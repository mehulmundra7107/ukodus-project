document.addEventListener('DOMContentLoaded', () => {
  // ==========================================
  //      DOM ELEMENTS
  // ==========================================
  const startScreen = document.getElementById('start-screen');
  const gameScreen = document.getElementById('game-screen');
  const endScreen = document.getElementById('end-screen');
  
  const gameModeBadge = document.getElementById('game-mode-badge');
  const boardEl = document.getElementById('board');
  
  const easyStart = document.getElementById('easy-start');
  const mediumStart = document.getElementById('medium-start');
  const hardStart = document.getElementById('hard-start');
  const backBtn = document.getElementById('backBtn');
  
  const resetBtn = document.getElementById('resetBtn');
  const hintBtn = document.getElementById('hintBtn');
  const giveUpBtn = document.getElementById('giveUpBtn');
  const solveBtn = document.getElementById('solveBtn');
  const playAgainBtn = document.getElementById('playAgainBtn');
  
  const popup = document.getElementById('popup');
  const popupMsg = document.getElementById('popup-message');
  const closePopupBtn = document.getElementById('close-popup');

  const n = 9;
  // STATE VARIABLES
  let currentPuzzleState = []; 
  let currentSolution = [];
  let hintsRemaining = 5;

  function getShuffledSequence(start, end) {
    var temp = [], shuffled = [], len = end - start + 1;
    for (let i = start; i <= end; i++) temp.push(i);

    for (let i = 0; i < len; i++) {
      let j = Math.floor(Math.random() * (len - i));
      let t = temp[len - i - 1];
      temp[len - i - 1] = temp[j];
      temp[j] = t;
      shuffled.push(temp.pop());
    }
    return shuffled;
  }

  /**
   * takes the current board state as input
   * returns an object { value: (true/false), row: [0-8], col: [0-8] }
   * if state is not valid, then the values at row and col give an incorrectly cell
   */
  function isValid(grid) {
    let is_present = Array(n).fill(0);

    for (let i = 0; i < n; i++) {
      for (let k = 0; k < n; k++) is_present[k] = 0;
      for (let j = 0; j < n; j++) {
        if (grid[i][j] == 0)  continue;
        if (is_present[grid[i][j] - 1] == 1)  return false;
        is_present[grid[i][j] - 1] = 1;
      }
    }

    for (let j = 0; j < n; j++) {
      for (let k = 0; k < n; k++) is_present[k] = 0;
      for (let i = 0; i < n; i++) {
        if (grid[i][j] == 0)  continue;
        if (is_present[grid[i][j] - 1] == 1)  return false;
        is_present[grid[i][j] - 1] = 1;
      }
    }

    for (let x = 0; x < 3; x++) {
      for (let y = 0; y < 3; y++) {
        for (let k = 0; k < n; k++) is_present[k] = 0;

        for (let i = 0; i < 3; i++) {
          for (let j = 0; j < 3; j++) {
            let ni = 3 * x + i, nj = 3 * y + j;

            if (grid[ni][nj] == 0)  continue;
            if (is_present[grid[ni][nj] - 1] == 1)  return false;
            is_present[grid[ni][nj] - 1] = 1;
          }
        }
      }
    }
    return true;
  }

  function getOptions(grid) {
    var options = [];
    for (let i = 0; i < n; i++) {
      var row = [];
      for (let j = 0; j < n; j++) row.push([]);
      options.push(row);
    }

    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (grid[i][j] != 0)  continue;

        let is_present = Array(n).fill(0);
        for (let x = 0; x < n; x++) {
          if (grid[i][x] == 0)  continue;
          is_present[grid[i][x] - 1] = 1;
        }
        for (let y = 0; y < n; y++) {
          if (grid[y][j] == 0)  continue;
          is_present[grid[y][j] - 1] = 1;
        }

        let start_x = 3 * Math.floor(i / 3), start_y = 3 * Math.floor(j / 3);
        for (let x = 0; x < 3; x++) {
          for (let y = 0; y < 3; y++) {
            let ci = start_x + x, cj = start_y + y;
            if (grid[ci][cj] == 0)  continue;
            is_present[grid[ci][cj] - 1] = 1;
          }
        }

        for (let val = 0; val < n; val++) {
          if (is_present[val] == 0) options[i][j].push(val + 1);
        }
      }
    }

    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (options[i][j].length == 0)  continue;

        var is_present = Array(n).fill(0);
        for (let x = 0; x < n; x++) {
          if ((x == j) || (grid[i][x] != 0)) continue;
          
          for (const val of options[i][x])  is_present[val - 1] = 1;
        }

        for (let y = 0; y < n; y++) {
          if ((y == i) || (grid[y][j] != 0)) continue;
          
          for (const val of options[y][j])  is_present[val - 1] = 1;
        }

        let start_x = 3 * Math.floor(i / 3), start_y = 3 * Math.floor(j / 3);
        for (let x = 0; x < 3; x++) {
          for (let y = 0; y < 3; y++) {
            let ci = start_x + x, cj = start_y + y;
            if (((ci == i) && (cj == j)) || (grid[ci][cj] != 0))  continue;
            
            for (const val of options[ci][cj])  is_present[val - 1] = 1;
          }
        }

        for (const val of options[i][j]) {
          if (is_present[val - 1] === 0) {
            options[i][j] = [ val ];
            break;
          }
        }
      }
    }

    return options;
  }

  // function createSolution(grid, i, j) {
  //   if (!isValid(grid)) return false;
  //   if (i == n) return isValid(grid);
    
  //   let ni = i, nj = j + 1;
  //   if (nj == n) {
  //     nj = 0;
  //     ni++;
  //   }

  //   order = getShuffledSequence(1, n);
  //   for (const value of order) {
  //     grid[i][j] = value;

  //     if (createSolution(grid, ni, nj)) return true;
  //     grid[i][j] = 0;
  //   }
  //   return false;
  // }
  
  function createSolution(grid) {
    var stack = [ { order: getShuffledSequence(1, n), i: 0, j: 0, k: 0 } ];

    while (stack.length) {
      let top = stack.pop();

      if (top.k == n) continue;
      grid[top.i][top.j] = top.order[top.k];
      
      let ni = top.i, nj = top.j + 1;
      if (nj == n) {
        nj = 0;
        ni++;
      }
      
      stack.push({ order: top.order, i: top.i, j: top.j, k: top.k + 1 });
      if (isValid(grid)) {
        if (ni == n)  return;
        stack.push({ order: getShuffledSequence(1, n), i: ni, j: nj, k: 0 });
      }
      else {
        grid[top.i][top.j] = 0;
      }
    }
  }

  // function hasUniqueSolution(grid, i, j) {
  //   let ni = i, nj = j + 1;
  //   if (nj == n) {
  //     nj = 0;
  //     ni++;
  //   }

  //   if (i == n) return true;
    
  //   if (grid[i][j] != 0)  return hasUniqueSolution(grid, ni, nj);

  //   var count = 0;
  //   for (let value = 1; value <= n; value++) {
  //     grid[i][j] = value;

  //     if (!isValid(grid)) {
  //       grid[i][j] = 0;
  //       continue;
  //     }

  //     if (hasUniqueSolution(grid, ni, nj)) count++;
  //     else                                 return false;

  //     if (count > 1)  return false;

  //     grid[i][j] = 0;
  //   }
  //   return true;
  // }

  function hasUniqueSolution(grid) {
    var stack = [ { i: 0, j: 0, value: 1 } ];
    var num_solutions = 0;

    while (stack.length) {
      let top = stack.pop();

      if (top.value > n)  continue;
      if (top.value == 0) {
        grid[top.i][top.j] = 0;
        continue;
      }

      let ni = top.i, nj = top.j + 1;
      if (nj == n) {
        nj = 0;
        ni++;
      }

      if (grid[top.i][top.j] != 0) {
        if (ni == n)  num_solutions++;
        else          stack.push({ i: ni, j: nj, value: 1 });
        continue;
      }
      
      grid[top.i][top.j] = top.value;
      
      stack.push({ i: top.i, j: top.j, value: top.value + 1 });
      stack.push({ i: top.i, j: top.j, value: 0 });
      if (isValid(grid)) {
        if (ni == n)  num_solutions++;
        else          stack.push({ i: ni, j: nj, value: 1 });
      }
      else {
        grid[top.i][top.j] = 0;
      }

      if (num_solutions > 1)  return false;
    }
    return (num_solutions == 1);
  }

  function removeValues(grid, amount) {
    var order = getShuffledSequence(0, n * n - 1);

    for (let index = 0, removed = 0; (index < order.length) && (removed < amount); index++) {
      let cell = order[index];

      let i = Math.floor(cell / n), j = cell % n;
      
      let orig = grid[i][j];
      grid[i][j] = 0;
      
      var gridcopy = structuredClone(grid);
      if (!hasUniqueSolution(gridcopy))
        grid[i][j] = orig;
      else
        removed++;
    }
  }

  /**
   * GENERATE PUZZLE
   * Returns a 9x9 Matrix (Array of Arrays).
   * Example access: grid[row][col]
   */
  function generateSudoku(difficulty) {
    currentSolution = [];
    for(let i = 0; i < n; i++) {
      let row = Array(n).fill(0);
      currentSolution.push(row);
    }
    createSolution(currentSolution);
    
    const puzzleGrid = structuredClone(currentSolution);

    var to_remove = 0;
    if (difficulty == "Easy")         to_remove = 30;
    else if (difficulty == "Medium")  to_remove = 40;
    else                              to_remove = 50;

    removeValues(puzzleGrid, to_remove);

    return puzzleGrid;
  }

  /**
   * CHECK SOLUTION
   * Accepts a 9x9 Matrix 'currentBoard'.
   * Return true if valid, false if not.
   */
  function checkSolutionLogic(currentBoard) {
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (currentBoard[i][j] === 0)
            return false;
      }
    }
    return isValid(currentBoard);
  }

  /**
   * GET HINT
   * Accepts a 9x9 Matrix 'currentBoard'.
   * Returns object: { row: 0-8, col: 0-8, value: 1-9 }
   * If returned value is 0, that means that the cell at (row, col) should be deleted
   * else give away answer for the "easiest" cell to figure out
   */
  function getHintLogic(currentBoard) {
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if ((currentBoard[i][j] != 0) && (currentBoard[i][j] != currentSolution[i][j]))  return { row: i, col: j, value: 0 };
      }
    }

    options = getOptions(currentBoard);
    // console.log(options);
    
    var min_size = 9, mi = -1, mj = -1;
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        let len = options[i][j].length;
        if ((len == 0) || (currentBoard[i][j] != 0))  continue;

        if (len < min_size) {
          min_size = len;
          mi = i;
          mj = j;
        }
      }
    }
    if (mi == -1) return { row: -1, col: -1, value: -1 };
    return { row: mi, col: mj, value: currentSolution[mi][mj] };
  }

  // ==========================================
  //      UI & INTERACTION HANDLERS
  // ==========================================

  function startGame(mode) {
    startScreen.classList.add('hidden');
    gameScreen.classList.remove('hidden');
    endScreen.classList.add('hidden');
    gameModeBadge.textContent = mode;
    
    // --- RESET STATE ---
    hintsRemaining = 5;
    
    // Enable all game buttons again
    hintBtn.disabled = false;
    resetBtn.disabled = false;
    giveUpBtn.disabled = false;
    solveBtn.disabled = false;
    
    hintBtn.textContent = `💡 Hint (${hintsRemaining})`;
    
    currentPuzzleState = generateSudoku(mode); 
    
    makeBoard();
    fillBoard(currentPuzzleState);
  }

  function showStartMenu() {
    startScreen.classList.remove('hidden');
    gameScreen.classList.add('hidden');
    endScreen.classList.add('hidden');
  }

  easyStart.addEventListener('click', () => startGame('Easy'));
  mediumStart.addEventListener('click', () => startGame('Medium'));
  hardStart.addEventListener('click', () => startGame('Hard'));
  backBtn.addEventListener('click', showStartMenu);
  playAgainBtn.addEventListener('click', showStartMenu);

  resetBtn.addEventListener('click', () => {
    const inputs = boardEl.querySelectorAll('input');
    inputs.forEach(input => {
      if (!input.readOnly) input.value = '';
      input.parentNode.classList.remove('revealed');
    });
  });

  // --- Show Solution (Give Up) ---
  giveUpBtn.addEventListener('click', () => {
    showPopup("Go back to the menu to play again.");

    currentBoard = getCurrentBoardMatrix();
      // Fill the board
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        const input = document.getElementById(`cell-${r}-${c}`);
        if (input && !input.readOnly) {
          input.value = currentSolution[r][c];
          if (currentBoard[r][c] == currentSolution[r][c])  input.parentNode.classList.add('revealed-right');
          else                                              input.parentNode.classList.add('revealed-wrong');
        }
      }
    }
    
    // Disable Controls (Except Menu/Back)
    hintBtn.disabled = true;
    resetBtn.disabled = true;
    solveBtn.disabled = true;
    giveUpBtn.disabled = true; // Disable itself too
  });

  // --- Hint Button (With Limit) ---
  hintBtn.addEventListener('click', () => {
    if (hintsRemaining <= 0) return;

    const currentBoard = getCurrentBoardMatrix();
    const hint = getHintLogic(currentBoard);

    if (hint.value < 0) {
      showPopup("Hey, how about clicking Check Solution!");
      return ;
    }

    const targetInput = document.getElementById(`cell-${hint.row}-${hint.col}`);
    if (targetInput) {
      if (hint.value == 0) {
        targetInput.value = "";
        targetInput.classList.add("cell-wrong");
        setTimeout(() => {
          targetInput.classList.add("fade-out");

          setTimeout(() => {
            targetInput.classList.remove("cell-wrong", "fade-out");
          }, 2000);
          
        }, 3000);
      }
      else {
        targetInput.value = hint.value;
        targetInput.classList.add("cell-right");
        setTimeout(() => {
          targetInput.classList.add("fade-out");

          setTimeout(() => {
            targetInput.classList.remove("cell-right", "fade-out");
          }, 2000);
          
        }, 3000);
      }

      hintsRemaining--;
      hintBtn.textContent = `💡 Hint (${hintsRemaining})`;

      if (hintsRemaining === 0) {
        hintBtn.disabled = true;
        hintBtn.textContent = "No Hints Left";
      }
    }
  });

  solveBtn.addEventListener('click', () => {
    const currentBoard = getCurrentBoardMatrix();
    const isWin = checkSolutionLogic(currentBoard);

    if (isWin) {
      endScreen.classList.remove('hidden');
    } else {
      showPopup("Almost there! Some cells are incorrect or missing.");
    }
  });

  // ==========================================
  //      GRID GENERATION & HELPERS
  // ==========================================

  function makeBoard() {
    boardEl.innerHTML = '';
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        const wrap = document.createElement('div');
        wrap.className = 'cell';
        
        if (c === 2 || c === 5) wrap.dataset.rightBorder = 'true';
        if (r === 2 || r === 5) wrap.dataset.bottomBorder = 'true';

        const input = document.createElement('input');
        input.type = 'text';
        input.id = `cell-${r}-${c}`; 
        input.dataset.row = r;
        input.dataset.col = c;
        input.inputMode = 'numeric';
        input.maxLength = 1;
        input.autocomplete = "off";

        input.addEventListener('input', validateInput);
        input.addEventListener('keydown', handleNavigation);
        input.addEventListener('focus', (e) => e.target.parentNode.classList.add('selected'));
        input.addEventListener('blur', (e) => e.target.parentNode.classList.remove('selected'));

        wrap.appendChild(input);
        boardEl.appendChild(wrap);
      }
    }
  }

  function fillBoard(puzzleMatrix) {
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        const val = puzzleMatrix[r][c];
        const input = document.getElementById(`cell-${r}-${c}`);
        
        input.value = '';
        input.parentNode.classList.remove('pre-filled');
        input.parentNode.classList.remove('revealed');
        input.readOnly = false;

        if (val !== 0) {
          input.value = val;
          input.readOnly = true;
          input.parentNode.classList.add('pre-filled');
        }
      }
    }
  }

  function getCurrentBoardMatrix() {
    const matrix = [];
    for (let r = 0; r < 9; r++) {
      const row = [];
      for (let c = 0; c < 9; c++) {
        const input = document.getElementById(`cell-${r}-${c}`);
        const val = parseInt(input.value);
        row.push(isNaN(val) ? 0 : val);
      }
      matrix.push(row);
    }
    return matrix;
  }

  function validateInput(e) {
    const val = e.target.value;
    if (!/^[1-9]$/.test(val)) e.target.value = '';
  }

  function handleNavigation(e) {
    const key = e.key;
    if (['Backspace', 'Delete'].includes(key)) return;
    
    let r = parseInt(e.target.dataset.row);
    let c = parseInt(e.target.dataset.col);

    if (key === 'ArrowUp') r = r > 0 ? r - 1 : 8;
    else if (key === 'ArrowDown') r = r < 8 ? r + 1 : 0;
    else if (key === 'ArrowLeft') c = c > 0 ? c - 1 : 8;
    else if (key === 'ArrowRight') c = c < 8 ? c + 1 : 0;
    else return;

    e.preventDefault();
    const nextInput = document.getElementById(`cell-${r}-${c}`);
    if (nextInput) nextInput.focus();
  }

  function showPopup(msg) {
    popupMsg.textContent = msg;
    popup.classList.remove('hidden');
  }
  closePopupBtn.addEventListener('click', () => popup.classList.add('hidden'));
  popup.addEventListener('click', (e) => {
    if (e.target === popup) popup.classList.add('hidden');
  });
});