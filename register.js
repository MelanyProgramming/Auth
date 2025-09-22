document.addEventListener('DOMContentLoaded', function() {
  const form = document.querySelector('.auth-form');
  form.addEventListener('submit', function(e) {
    e.preventDefault();
    const name = document.getElementById('register-name').value;
    const email = document.getElementById('register-email').value;
    const password = document.getElementById('register-password').value;
    
    auth.createUserWithEmailAndPassword(email, password)
      .then(userCredential => {
        // Actualizar el nombre del usuario
        return userCredential.user.updateProfile({ displayName: name });
      })
      .then(() => {
        window.location.href = 'welcome.html';
      })
      .catch(error => {
        mostrarError(error.message);
      });
  });

  function mostrarError(msg) {
    let errorDiv = document.getElementById('register-error');
    if (!errorDiv) {
      errorDiv = document.createElement('div');
      errorDiv.id = 'register-error';
      errorDiv.style.color = 'red';
      errorDiv.style.margin = '1rem 0';
      form.parentNode.insertBefore(errorDiv, form.nextSibling);
    }
    errorDiv.textContent = msg;
  }
}); 