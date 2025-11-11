// Memory Game - Core Game Logic
// Shared codebase for all ad sizes

class MemoryGame {
  constructor(config) {
    this.config = config;
    this.gridSize = config.gridSize || 12; // 6 pairs = 12 tiles
    this.tiles = [];
    this.flippedTiles = [];
    this.matchedPairs = 0;
    this.attempts = 0;
    this.startTime = null;
    this.endTime = null;
    this.gameStarted = false;
    this.gameComplete = false;
    this.totalPairs = this.gridSize / 2;
    this.statsTimer = null;
    
    this.init();
  }
  
  init() {
    this.createTileArray();
    this.shuffleTiles();
    this.renderGame();
    this.setupEventListeners();
  }
  
  createTileArray() {
    // Create pairs of tiles
    const symbols = ['⭐', '🌟', '💎', '🎯', '🚀', '🎨', '🎪', '🎭', '🎬', '🎮', '🎲', '🎸'];
    const usedSymbols = symbols.slice(0, this.totalPairs);
    
    this.tiles = [];
    for (let i = 0; i < this.totalPairs; i++) {
      this.tiles.push({ id: i, symbol: usedSymbols[i], flipped: false, matched: false });
      this.tiles.push({ id: i, symbol: usedSymbols[i], flipped: false, matched: false });
    }
  }
  
  shuffleTiles() {
    // Fisher-Yates shuffle
    for (let i = this.tiles.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [this.tiles[i], this.tiles[j]] = [this.tiles[j], this.tiles[i]];
    }
  }
  
  renderGame() {
    const container = document.getElementById('game-container');
    if (!container) return;
    
    container.innerHTML = '';
    
    // Create stats container
    const statsContainer = document.createElement('div');
    statsContainer.id = 'stats';
    container.appendChild(statsContainer);
    
    // Create grid
    const grid = document.createElement('div');
    grid.className = 'tile-grid';
    grid.style.gridTemplateColumns = `repeat(${this.config.columns}, 1fr)`;
    grid.style.gridTemplateRows = `repeat(${this.config.rows}, 1fr)`;
    
    this.tiles.forEach((tile, index) => {
      const tileElement = this.createTileElement(tile, index);
      grid.appendChild(tileElement);
    });
    
    container.appendChild(grid);
    
    // Update stats
    this.updateStats();
  }
  
  createTileElement(tile, index) {
    const tileDiv = document.createElement('button');
    tileDiv.className = 'tile';
    tileDiv.dataset.index = index;
    tileDiv.dataset.tileId = tile.id;
    tileDiv.setAttribute('aria-label', `Tile ${index + 1}`);
    tileDiv.setAttribute('tabindex', '0');
    
    const front = document.createElement('div');
    front.className = 'tile-front';
    front.textContent = '?';
    
    const back = document.createElement('div');
    back.className = 'tile-back';
    back.textContent = tile.symbol;
    
    tileDiv.appendChild(front);
    tileDiv.appendChild(back);
    
    if (tile.flipped) {
      tileDiv.classList.add('flipped');
    }
    if (tile.matched) {
      tileDiv.classList.add('matched');
    }
    
    return tileDiv;
  }
  
  setupEventListeners() {
    document.addEventListener('click', (e) => {
      if (e.target.closest('.tile') && !this.gameComplete) {
        const tileElement = e.target.closest('.tile');
        this.handleTileClick(tileElement);
      }
      
      if (e.target.id === 'replay-btn') {
        this.resetGame();
      }
      
      if (e.target.id === 'exit-cta') {
        this.handleExitClick();
      }
    });
    
    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
      if (this.gameComplete) return;
      
      const tiles = Array.from(document.querySelectorAll('.tile:not(.matched)'));
      const currentIndex = tiles.findIndex(t => t === document.activeElement);
      
      if (e.key === 'ArrowRight' && currentIndex < tiles.length - 1) {
        e.preventDefault();
        tiles[currentIndex + 1].focus();
      } else if (e.key === 'ArrowLeft' && currentIndex > 0) {
        e.preventDefault();
        tiles[currentIndex - 1].focus();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        const nextRow = Math.min(currentIndex + this.config.columns, tiles.length - 1);
        tiles[nextRow]?.focus();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        const prevRow = Math.max(currentIndex - this.config.columns, 0);
        tiles[prevRow]?.focus();
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (document.activeElement.classList.contains('tile')) {
          this.handleTileClick(document.activeElement);
        }
      }
    });
  }
  
  handleTileClick(tileElement) {
    const index = parseInt(tileElement.dataset.index);
    const tile = this.tiles[index];
    
    // Prevent clicking already flipped or matched tiles
    if (tile.flipped || tile.matched || this.flippedTiles.length >= 2) {
      return;
    }
    
    // Start game timer on first flip
    if (!this.gameStarted) {
      this.gameStarted = true;
      this.startTime = Date.now();
      this.dispatchEvent('bm_game_start', {});
      this.startStatsTimer();
    }
    
    // Flip tile
    tile.flipped = true;
    tileElement.classList.add('flipped');
    this.flippedTiles.push({ index, tile, element: tileElement });
    
    // Check for match when two tiles are flipped
    if (this.flippedTiles.length === 2) {
      this.attempts++;
      this.updateStats();
      
      const [first, second] = this.flippedTiles;
      
      if (first.tile.id === second.tile.id) {
        // Match found
        this.handleMatch(first, second);
      } else {
        // No match - flip back
        this.handleMismatch(first, second);
      }
    }
  }
  
  handleMatch(first, second) {
    first.tile.matched = true;
    second.tile.matched = true;
    first.element.classList.add('matched');
    second.element.classList.add('matched');
    
    this.matchedPairs++;
    this.flippedTiles = [];
    
    // Dispatch pair match event
    this.dispatchEvent('bm_pair_match', {
      pairsFound: this.matchedPairs,
      attempts: this.attempts
    });
    
    // Check for game completion
    if (this.matchedPairs === this.totalPairs) {
      this.endTime = Date.now();
      this.completeGame();
    }
  }
  
  handleMismatch(first, second) {
    setTimeout(() => {
      first.tile.flipped = false;
      second.tile.flipped = false;
      first.element.classList.remove('flipped');
      second.element.classList.remove('flipped');
      this.flippedTiles = [];
    }, 1000);
  }
  
  completeGame() {
    this.gameComplete = true;
    this.endTime = Date.now();
    const timeMs = this.endTime - this.startTime;
    
    // Stop stats timer
    if (this.statsTimer) {
      clearInterval(this.statsTimer);
      this.statsTimer = null;
    }
    
    // Dispatch game complete event
    this.dispatchEvent('bm_game_complete', {
      attempts: this.attempts,
      timeMs: timeMs
    });
    
    // Show completion screen
    this.showCompletionScreen(timeMs);
  }
  
  showCompletionScreen(timeMs) {
    const completionDiv = document.createElement('div');
    completionDiv.className = 'completion-screen';
    completionDiv.innerHTML = `
      <div class="completion-content">
        <h2>Congratulations!</h2>
        <p class="completion-stats">
          <span>Time: ${this.formatTime(timeMs)}</span>
          <span>Attempts: ${this.attempts}</span>
        </p>
        <button id="replay-btn" class="btn btn-primary">Play Again</button>
        <button id="exit-cta" class="btn btn-cta">Continue</button>
      </div>
    `;
    
    const container = document.getElementById('game-container');
    container.appendChild(completionDiv);
  }
  
  resetGame() {
    // Stop stats timer
    if (this.statsTimer) {
      clearInterval(this.statsTimer);
      this.statsTimer = null;
    }
    
    this.tiles.forEach(tile => {
      tile.flipped = false;
      tile.matched = false;
    });
    this.flippedTiles = [];
    this.matchedPairs = 0;
    this.attempts = 0;
    this.startTime = null;
    this.endTime = null;
    this.gameStarted = false;
    this.gameComplete = false;
    
    this.shuffleTiles();
    this.renderGame();
    
    // Remove completion screen
    const completionScreen = document.querySelector('.completion-screen');
    if (completionScreen) {
      completionScreen.remove();
    }
  }
  
  startStatsTimer() {
    // Update stats every second
    this.statsTimer = setInterval(() => {
      if (this.gameStarted && !this.gameComplete) {
        this.updateStats();
      }
    }, 100);
  }
  
  handleExitClick() {
    this.dispatchEvent('bm_exit_click', {});
    
    // Google Web Designer Exit event simulation
    if (typeof gwd !== 'undefined' && gwd.actions && gwd.actions.events) {
      gwd.actions.events.exit();
    } else {
      // Fallback for testing
      console.log('Exit clicked - would trigger GWD exit event');
    }
  }
  
  updateStats() {
    const statsContainer = document.getElementById('stats');
    if (!statsContainer) return;
    
    const timeElapsed = this.gameStarted ? Date.now() - this.startTime : 0;
    statsContainer.innerHTML = `
      <div class="stat-item">
        <span class="stat-label">Attempts:</span>
        <span class="stat-value">${this.attempts}</span>
      </div>
      <div class="stat-item">
        <span class="stat-label">Time:</span>
        <span class="stat-value">${this.formatTime(timeElapsed)}</span>
      </div>
      <div class="stat-item">
        <span class="stat-label">Pairs:</span>
        <span class="stat-value">${this.matchedPairs}/${this.totalPairs}</span>
      </div>
    `;
  }
  
  formatTime(ms) {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  }
  
  dispatchEvent(eventName, detail) {
    const event = new CustomEvent(eventName, {
      detail: detail,
      bubbles: true
    });
    window.dispatchEvent(event);
  }
}

// Preloader
class Preloader {
  constructor() {
    this.assetsLoaded = false;
    this.init();
  }
  
  init() {
    // Check if assets are loaded
    this.checkAssets();
  }
  
  checkAssets() {
    // For this implementation, we're using emoji symbols (no external assets)
    // In a real scenario, you'd check image loading here
    setTimeout(() => {
      this.assetsLoaded = true;
      this.hidePreloader();
    }, 500);
  }
  
  hidePreloader() {
    const preloader = document.getElementById('preloader');
    if (preloader) {
      preloader.classList.add('hidden');
      setTimeout(() => {
        preloader.style.display = 'none';
      }, 300);
    }
    
    const gameContainer = document.getElementById('game-container');
    if (gameContainer) {
      gameContainer.classList.add('visible');
    }
  }
}

// Create 3D Animated Background
function createAnimatedBackground() {
  const container = document.querySelector('.ad-container');
  if (!container) return;
  
  // Check if background already exists
  if (container.querySelector('.animated-background')) return;
  
  // Determine particle count based on banner size
  const isSmall = container.classList.contains('size-300x250');
  const particleCount = isSmall ? 10 : 15;
  
  const bgWrapper = document.createElement('div');
  bgWrapper.className = 'animated-background';
  
  // Create gradient background
  const bgGradient = document.createElement('div');
  bgGradient.className = 'bg-gradient';
  bgWrapper.appendChild(bgGradient);
  
  // Create floating shapes
  for (let i = 1; i <= 4; i++) {
    const shape = document.createElement('div');
    shape.className = `bg-shape bg-shape-${i}`;
    bgWrapper.appendChild(shape);
  }
  
  // Create particles container
  const particlesContainer = document.createElement('div');
  particlesContainer.className = 'bg-particles';
  
  // Create particles
  for (let i = 0; i < particleCount; i++) {
    const particle = document.createElement('div');
    particle.className = 'particle';
    particle.style.left = Math.random() * 100 + '%';
    particle.style.animationDelay = Math.random() * 15 + 's';
    particle.style.animationDuration = (10 + Math.random() * 10) + 's';
    particlesContainer.appendChild(particle);
  }
  
  bgWrapper.appendChild(particlesContainer);
  container.insertBefore(bgWrapper, container.firstChild);
}

// Initialize game when DOM is ready
function initGame(config) {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      createAnimatedBackground();
      new Preloader();
      window.memoryGame = new MemoryGame(config);
    });
  } else {
    createAnimatedBackground();
    new Preloader();
    window.memoryGame = new MemoryGame(config);
  }
}

