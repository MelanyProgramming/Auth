// Botones de navegación
if (document.getElementById('loginBtn')) {
  document.getElementById('loginBtn').addEventListener('click', function() {
    window.location.href = 'login.html';
  });
}
if (document.getElementById('registerBtn')) {
  document.getElementById('registerBtn').addEventListener('click', function() {
    window.location.href = 'register.html';
  });
}

// --- Minijuego de Basketball ---
document.addEventListener('DOMContentLoaded', function() {
  const game = document.getElementById('basketball-game');
  if (!game) return;
  const ball = document.getElementById('basket-ball');
  const hoop = document.querySelector('.basket-hoop');
  const scoreSpan = document.getElementById('score');
  const gameOverDiv = document.getElementById('game-over');
  const restartBtn = document.getElementById('restart-btn');

  let score = 0;
  let isDragging = false;
  let startX, startY, ballStartLeft, ballStartTop, throwVector = null;
  let isThrown = false;
  let hoopMoveInterval = null;
  let hoopDirection = 1;
  let hoopSpeed = 2;
  let ballSmall = false;

  // Efecto visual de nivel
  function hoopFlash() {
    hoop.classList.add('level-up-flash');
    setTimeout(() => hoop.classList.remove('level-up-flash'), 500);
  }

  // Sonido de nivel (beep simple)
  function playLevelUpSound() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'triangle';
      o.frequency.value = 880;
      g.gain.value = 0.15;
      o.connect(g);
      g.connect(ctx.destination);
      o.start();
      o.frequency.linearRampToValueAtTime(1760, ctx.currentTime + 0.15);
      g.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.25);
      o.stop(ctx.currentTime + 0.25);
      o.onended = () => ctx.close();
    } catch (e) {}
  }

  // Posiciones iniciales
  function resetBall() {
    ball.style.left = '50%';
    ball.style.bottom = '30px';
    ball.style.top = '';
    ball.style.transform = 'translateX(-50%)';
    ball.style.transition = 'none';
    isThrown = false;
    // Restaurar tamaño de la pelota si es necesario
    if (ballSmall && score < 15) {
      ball.style.width = '';
      ball.style.height = '';
      ballSmall = false;
    }
  }
  resetBall();

  function showGameOver() {
    gameOverDiv.style.display = 'block';
    stopHoopMove();
  }
  function hideGameOver() {
    gameOverDiv.style.display = 'none';
  }

  // Mover la canasta a una posición aleatoria
  function moveHoopRandom() {
    const gameWidth = game.offsetWidth;
    const hoopWidth = hoop.offsetWidth;
    const minX = 10;
    const maxX = gameWidth - hoopWidth - 10;
    const minY = 30;
    const maxY = 120;
    const randomX = Math.floor(Math.random() * (maxX - minX + 1)) + minX;
    const randomY = Math.floor(Math.random() * (maxY - minY + 1)) + minY;
    hoop.style.left = randomX + 'px';
    hoop.style.top = randomY + 'px';
    hoop.style.transform = '';
  }
  // Restaurar la posición original de la canasta
  function resetHoop() {
    hoop.style.left = '50%';
    hoop.style.top = '40px';
    hoop.style.transform = 'translateX(-50%)';
    stopHoopMove();
  }
  resetHoop();

  // Animación de movimiento lateral de la canasta
  function startHoopMove() {
    if (hoopMoveInterval) return;
    hoopMoveInterval = setInterval(() => {
      const gameWidth = game.offsetWidth;
      const hoopWidth = hoop.offsetWidth;
      let left = parseFloat(hoop.style.left);
      if (isNaN(left)) {
        left = (gameWidth - hoopWidth) / 2;
      }
      left += hoopDirection * hoopSpeed;
      if (left <= 10) {
        left = 10;
        hoopDirection = 1;
      } else if (left >= gameWidth - hoopWidth - 10) {
        left = gameWidth - hoopWidth - 10;
        hoopDirection = -1;
      }
      hoop.style.left = left + 'px';
      hoop.style.top = '40px';
      hoop.style.transform = '';
    }, 16);
  }
  function stopHoopMove() {
    if (hoopMoveInterval) {
      clearInterval(hoopMoveInterval);
      hoopMoveInterval = null;
    }
  }

  // Drag & Throw
  ball.addEventListener('mousedown', startDrag);
  ball.addEventListener('touchstart', startDrag);

  function startDrag(e) {
    if (isThrown) return;
    isDragging = true;
    ball.style.transition = 'none';
    if (e.type === 'touchstart') {
      const touch = e.touches[0];
      startX = touch.clientX;
      startY = touch.clientY;
    } else {
      startX = e.clientX;
      startY = e.clientY;
    }
    const rect = ball.getBoundingClientRect();
    const parentRect = game.getBoundingClientRect();
    ballStartLeft = rect.left - parentRect.left;
    ballStartTop = rect.top - parentRect.top;
    document.addEventListener('mousemove', onDrag);
    document.addEventListener('mouseup', endDrag);
    document.addEventListener('touchmove', onDrag);
    document.addEventListener('touchend', endDrag);
  }

  function onDrag(e) {
    if (!isDragging) return;
    let clientX, clientY;
    if (e.type.startsWith('touch')) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }
    let dx = clientX - startX;
    let dy = clientY - startY;
    let newLeft = ballStartLeft + dx;
    let newTop = ballStartTop + dy;
    // Limitar dentro del área de juego
    newLeft = Math.max(0, Math.min(newLeft, game.offsetWidth - ball.offsetWidth));
    newTop = Math.max(0, Math.min(newTop, game.offsetHeight - ball.offsetHeight));
    ball.style.position = 'absolute';
    ball.style.left = newLeft + 'px';
    ball.style.top = newTop + 'px';
    ball.style.bottom = '';
    ball.style.transform = '';
  }

  function endDrag(e) {
    if (!isDragging) return;
    isDragging = false;
    document.removeEventListener('mousemove', onDrag);
    document.removeEventListener('mouseup', endDrag);
    document.removeEventListener('touchmove', onDrag);
    document.removeEventListener('touchend', endDrag);
    // Calcular vector de lanzamiento
    let endX, endY;
    if (e.type.startsWith('touch')) {
      const touch = (e.changedTouches && e.changedTouches[0]) || e.touches[0];
      endX = touch.clientX;
      endY = touch.clientY;
    } else {
      endX = e.clientX;
      endY = e.clientY;
    }
    let dx = startX - endX;
    let dy = startY - endY;
    // Lanzar solo si el movimiento es hacia arriba
    if (dy > 30) {
      throwVector = { x: dx / 10, y: -dy / 10 };
      throwBall(throwVector);
    } else {
      // Si no, regresar la pelota
      resetBall();
    }
  }

  function throwBall(vector) {
    if (isThrown) return;
    isThrown = true;
    let pos = ball.getBoundingClientRect();
    let parent = game.getBoundingClientRect();
    let x = pos.left - parent.left;
    let y = pos.top - parent.top;
    let vx = vector.x;
    let vy = vector.y;
    let gravity = 0.6;
    let interval = setInterval(() => {
      x += vx;
      y += vy;
      vy += gravity;
      // Mover la pelota
      ball.style.left = x + 'px';
      ball.style.top = y + 'px';
      // Colisión con el aro
      if (checkScore(x, y)) {
        clearInterval(interval);
        score++;
        scoreSpan.textContent = score;
        // Efectos de nivel
        if (score % 5 === 0 && score < 10) {
          moveHoopRandom();
          hoopFlash();
          playLevelUpSound();
        } else if (score === 10) {
          startHoopMove();
          hoopFlash();
          playLevelUpSound();
        } else if (score === 15) {
          hoopFlash();
          playLevelUpSound();
        } else {
          resetHoop();
        }
        // Aumentar dificultad: pelota más pequeña a partir de 15 puntos
        if (score >= 15 && !ballSmall) {
          ball.style.width = '24px';
          ball.style.height = '24px';
          ballSmall = true;
        }
        setTimeout(resetBall, 700);
      }
      // Fuera del área de juego
      if (y > game.offsetHeight - ball.offsetHeight || x < 0 || x > game.offsetWidth - ball.offsetWidth) {
        clearInterval(interval);
        showGameOver();
      }
    }, 16);
  }

  function checkScore(x, y) {
    // Coordenadas del aro
    const hoopRect = hoop.getBoundingClientRect();
    const gameRect = game.getBoundingClientRect();
    const hoopX = hoopRect.left - gameRect.left;
    const hoopY = hoopRect.top - gameRect.top + 10; // un poco más abajo para la red
    // Centro de la pelota
    const ballCenterX = x + ball.offsetWidth / 2;
    const ballCenterY = y + ball.offsetHeight / 2;
    // Si el centro de la pelota está dentro del aro
    return (
      ballCenterX > hoopX + 10 &&
      ballCenterX < hoopX + hoop.offsetWidth - 10 &&
      ballCenterY > hoopY &&
      ballCenterY < hoopY + 15
    );
  }

  // Reiniciar juego
  restartBtn.addEventListener('click', function() {
    score = 0;
    scoreSpan.textContent = score;
    hideGameOver();
    resetBall();
    resetHoop();
    // Restaurar tamaño de la pelota
    ball.style.width = '';
    ball.style.height = '';
    ballSmall = false;
  });
}); 