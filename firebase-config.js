// Configuración de Firebase para uso con CDN
// Reemplaza los valores de firebaseConfig con los de tu proyecto

const firebaseConfig = {
  apiKey: "AIzaSyB4ledaJizhSX6bWFaZq-lN2ti4n9ub2_k",
  authDomain: "fire-auth-system-87ea8.firebaseapp.com",
  projectId: "fire-auth-system-87ea8",
  storageBucket: "fire-auth-system-87ea8.firebasestorage.app",
  messagingSenderId: "548770009774",
  appId: "1:548770009774:web:f5f20c657fbc770020133f",
  measurementId: "G-1EM5QNJJ1G"
};

// Inicializar Firebase
firebase.initializeApp(firebaseConfig);

// Obtener la instancia de Auth
const auth = firebase.auth();