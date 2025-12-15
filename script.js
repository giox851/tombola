class TombolaGame {
  constructor() {
      this.allNumbers = Array.from({ length: 90 }, (_, i) => i + 1);
      this.availableNumbers = [...this.allNumbers];
      this.extractedNumbers = [];
      this.lastExtracted = null;
      this.isAutoMode = false;
      this.isFastMode = false;
      this.autoInterval = null;
      this.historyLimit = 15;
      
      this.init();
  }
  
  init() {
      this.hideLoading();
      this.createBoard();
      this.createDecadeStats();
      this.setupEventListeners();
      this.updateStats();
      this.updateDecadeStats();
  }
  
  hideLoading() {
      setTimeout(() => {
          const loadingScreen = document.getElementById('loadingScreen');
          if (loadingScreen) {
              loadingScreen.classList.add('fade-out');
              setTimeout(() => {
                  loadingScreen.style.display = 'none';
              }, 500);
          }
      }, 1500);
  }
  
  createBoard() {
      const board = document.getElementById('board');
      board.innerHTML = '';
      
      this.allNumbers.forEach(number => {
          const numberElement = document.createElement('div');
          numberElement.className = 'number';
          numberElement.id = `num-${number}`;
          numberElement.textContent = number;
          
          numberElement.addEventListener('click', () => {
              this.showNumberInfo(number);
          });
          
          board.appendChild(numberElement);
      });
  }
  
  createDecadeStats() {
      const decadeStats = document.getElementById('decadeStats');
      decadeStats.innerHTML = '';
      
      for (let decade = 0; decade < 9; decade++) {
          const decadeElement = document.createElement('div');
          decadeElement.className = 'decade-stat';
          decadeElement.id = `decade-${decade}`;
          
          const start = decade * 10 + 1;
          const end = start + 9;
          
          decadeElement.innerHTML = `
              <div class="decade-range">${start}-${end}</div>
              <div class="decade-count" id="decade-count-${decade}">0</div>
              <div class="decade-progress">
                  <div class="decade-progress-bar" id="decade-bar-${decade}" style="width: 0%"></div>
              </div>
          `;
          
          decadeStats.appendChild(decadeElement);
      }
  }
  
  extractNumber() {
      if (this.availableNumbers.length === 0) {
          this.showTombolaComplete();
          return null;
      }
      
      const randomIndex = Math.floor(Math.random() * this.availableNumbers.length);
      const extractedNumber = this.availableNumbers.splice(randomIndex, 1)[0];
      
      this.extractedNumbers.push(extractedNumber);
      this.lastExtracted = extractedNumber;
      
      this.updateBoard();
      this.updateStats();
      this.updateHistory();
      this.updateDecadeStats();
      this.playExtractionSound(extractedNumber);
      
      return extractedNumber;
  }
  
  updateBoard() {
      document.querySelectorAll('.number.last-extracted').forEach(el => {
          el.classList.remove('last-extracted');
      });
      
      this.extractedNumbers.forEach(num => {
          const element = document.getElementById(`num-${num}`);
          if (element) {
              element.classList.add('extracted');
          }
      });
      
      if (this.lastExtracted) {
          const lastElement = document.getElementById(`num-${this.lastExtracted}`);
          if (lastElement) {
              lastElement.classList.add('last-extracted');
              lastElement.scrollIntoView({ 
                  behavior: 'smooth', 
                  block: 'center',
                  inline: 'center' 
              });
          }
      }
  }
  
  updateStats() {
      document.getElementById('lastNumber').textContent = this.lastExtracted || '-';
      document.getElementById('extractedCount').textContent = this.extractedNumbers.length;
      document.getElementById('remainingCount').textContent = this.availableNumbers.length;
      
      const modeStatus = document.getElementById('modeStatus');
      const autoInfo = document.getElementById('autoInfo');
      
      if (this.isAutoMode) {
          modeStatus.textContent = this.isFastMode ? 'Auto Veloce' : 'Auto Normale';
          autoInfo.textContent = this.isFastMode ? '1 secondo' : '3 secondi';
      } else {
          modeStatus.textContent = 'Manuale';
          autoInfo.textContent = 'Spazio per estrarre';
      }
  }
  
  updateHistory() {
      const historyList = document.getElementById('historyList');
      historyList.innerHTML = '';
      
      const lastNumbers = [...this.extractedNumbers].reverse().slice(0, this.historyLimit);
      
      lastNumbers.forEach((num, index) => {
          const historyItem = document.createElement('div');
          historyItem.className = `history-item ${index === 0 ? 'last' : ''}`;
          historyItem.textContent = num;
          historyItem.title = `Numero ${num}`;
          historyList.appendChild(historyItem);
      });
  }
  
  updateDecadeStats() {
      for (let decade = 0; decade < 9; decade++) {
          const start = decade * 10 + 1;
          const end = start + 9;
          
          const count = this.extractedNumbers.filter(num => num >= start && num <= end).length;
          const percentage = (count / 10) * 100;
          
          const countElement = document.getElementById(`decade-count-${decade}`);
          const barElement = document.getElementById(`decade-bar-${decade}`);
          
          if (countElement && barElement) {
              countElement.textContent = count;
              barElement.style.width = `${percentage}%`;
              
              const decadeElement = document.getElementById(`decade-${decade}`);
              if (decadeElement) {
                  if (percentage === 100) {
                      decadeElement.style.background = 'linear-gradient(135deg, rgba(46, 204, 113, 0.2), rgba(39, 174, 96, 0.3))';
                      decadeElement.style.border = '1px solid rgba(46, 204, 113, 0.3)';
                  } else if (percentage >= 70) {
                      decadeElement.style.background = 'linear-gradient(135deg, rgba(67, 97, 238, 0.2), rgba(58, 86, 212, 0.3))';
                  }
              }
          }
      }
  }
  
  showNumberInfo(number) {
      const isExtracted = this.extractedNumbers.includes(number);
      const message = isExtracted 
          ? `🎯 Il numero ${number} è stato estratto!`
          : `⏳ Il numero ${number} non è ancora stato estratto`;
      
      alert(message);
  }
  
  showTombolaComplete() {
      this.stopAutoMode();
      
      document.body.style.animation = 'celebrate 2s ease infinite';
      
      setTimeout(() => {
          document.body.style.animation = '';
      }, 3000);
      
      alert('🎉🎊 TOMBOLA COMPLETATA! 🎊🎉\n\nTutti i 90 numeri sono stati estratti!\n\nClicca "Reset" per iniziare una nuova partita.');
  }
  
  startAutoMode(isFast = false) {
      if (this.isAutoMode) return;
      
      this.isAutoMode = true;
      this.isFastMode = isFast;
      
      const autoBtn = document.getElementById('autoBtn');
      const fastBtn = document.getElementById('fastBtn');
      
      autoBtn.innerHTML = '<i class="fas fa-pause"></i><span>Ferma Auto</span>';
      autoBtn.classList.remove('btn-secondary');
      autoBtn.classList.add('btn-danger');
      
      fastBtn.disabled = true;
      
      const intervalTime = isFast ? 1000 : 3000;
      this.autoInterval = setInterval(() => {
          if (this.availableNumbers.length > 0) {
              this.extractNumber();
          } else {
              this.stopAutoMode();
          }
      }, intervalTime);
      
      this.updateStats();
  }
  
  stopAutoMode() {
      if (!this.isAutoMode) return;
      
      this.isAutoMode = false;
      this.isFastMode = false;
      
      clearInterval(this.autoInterval);
      
      const autoBtn = document.getElementById('autoBtn');
      const fastBtn = document.getElementById('fastBtn');
      
      autoBtn.innerHTML = '<i class="fas fa-play"></i><span>Auto (3s)</span>';
      autoBtn.classList.remove('btn-danger');
      autoBtn.classList.add('btn-secondary');
      
      fastBtn.disabled = false;
      
      this.updateStats();
  }
  
  toggleAutoMode(isFast = false) {
      if (this.isAutoMode) {
          this.stopAutoMode();
      } else {
          this.startAutoMode(isFast);
      }
  }
  
  resetGame() {
      if (this.extractedNumbers.length > 0 && 
          !confirm('Sei sicuro di voler resettare la partita?\nTutti i numeri estratti andranno persi.')) {
          return;
      }
      
      this.stopAutoMode();
      
      this.availableNumbers = [...this.allNumbers];
      this.extractedNumbers = [];
      this.lastExtracted = null;
      
      document.querySelectorAll('.number').forEach(el => {
          el.classList.remove('extracted', 'last-extracted');
      });
      
      this.updateStats();
      this.updateHistory();
      this.updateDecadeStats();
      
      document.querySelectorAll('.decade-stat').forEach(el => {
          el.style.background = '';
          el.style.border = '';
      });
  }
  
  playExtractionSound(number) {
      try {
          const audioContext = new (window.AudioContext || window.webkitAudioContext)();
          const oscillator = audioContext.createOscillator();
          const gainNode = audioContext.createGain();
          
          oscillator.connect(gainNode);
          gainNode.connect(audioContext.destination);
          
          const baseFreq = 300 + (number % 10) * 30;
          oscillator.frequency.setValueAtTime(baseFreq, audioContext.currentTime);
          oscillator.type = 'sine';
          
          gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
          gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.6);
          
          oscillator.start();
          oscillator.stop(audioContext.currentTime + 0.6);
      } catch (error) {
          console.log('Audio non supportato o bloccato dal browser');
      }
  }
  
  setupEventListeners() {
      document.getElementById('extractBtn').addEventListener('click', () => {
          this.extractNumber();
      });
      
      document.getElementById('autoBtn').addEventListener('click', () => {
          this.toggleAutoMode(false);
      });
      
      document.getElementById('fastBtn').addEventListener('click', () => {
          this.toggleAutoMode(true);
      });
      
      document.getElementById('resetBtn').addEventListener('click', () => {
          this.resetGame();
      });
      
      this.setupKeyboardShortcuts();
  }
  
  setupKeyboardShortcuts() {
      document.addEventListener('keydown', (event) => {
          if (event.target.tagName === 'INPUT' || event.target.tagName === 'TEXTAREA') {
              return;
          }
          
          switch(event.key.toLowerCase()) {
              case ' ':
              case 'spacebar':
                  event.preventDefault();
                  if (!this.isAutoMode) {
                      this.extractNumber();
                  }
                  break;
                  
              case 'a':
                  if (event.ctrlKey || event.metaKey) {
                      event.preventDefault();
                      this.toggleAutoMode(false);
                  }
                  break;
                  
              case 'r':
                  if (event.ctrlKey || event.metaKey) {
                      event.preventDefault();
                      this.resetGame();
                  }
                  break;
                  
              case 'escape':
                  if (this.isAutoMode) {
                      this.stopAutoMode();
                  }
                  break;
                  
              case '1':
                  if (event.ctrlKey) {
                      event.preventDefault();
                      this.toggleAutoMode(false);
                  }
                  break;
                  
              case '2':
                  if (event.ctrlKey) {
                      event.preventDefault();
                      this.toggleAutoMode(true);
                  }
                  break;
          }
      });
  }
}

// Aggiungi animazione di celebrazione
const celebrationStyle = document.createElement('style');
celebrationStyle.textContent = `
  @keyframes celebrate {
      0% { background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%); }
      25% { background: linear-gradient(135deg, #16213e 0%, #0f3460 100%); }
      50% { background: linear-gradient(135deg, #0f3460 0%, #533483 100%); }
      75% { background: linear-gradient(135deg, #533483 0%, #1a1a2e 100%); }
      100% { background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%); }
  }
`;
document.head.appendChild(celebrationStyle);

// Inizializza il gioco quando la pagina è pronta
document.addEventListener('DOMContentLoaded', () => {
  window.tombolaGame = new TombolaGame();
  
  console.log('🎲 Tombola Online Caricata!');
  console.log('Scorciatoie:');
  console.log('- Spazio: Estrai numero');
  console.log('- Ctrl+A: Attiva/Disattiva Auto');
  console.log('- Ctrl+R: Reset partita');
  console.log('- ESC: Ferma Auto');
});