document.addEventListener('DOMContentLoaded', function() {
  const form = document.querySelector('.auth-form');
  form.addEventListener('submit', function(e) {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    
    auth.signInWithEmailAndPassword(email, password)
      .then(() => {
        window.location.href = 'welcome.html';
      })
      .catch(error => {
        mostrarError(error.message);
      });
  });

  function mostrarError(msg) {
    let errorDiv = document.getElementById('login-error');
    if (!errorDiv) {
      errorDiv = document.createElement('div');
      errorDiv.id = 'login-error';
      errorDiv.style.color = 'red';
      errorDiv.style.margin = '1rem 0';
      form.parentNode.insertBefore(errorDiv, form.nextSibling);
    }
    errorDiv.textContent = msg;
  }
}); 