// Login simples de usuário
// - Armazena {name, email} em localStorage
// - Mantém a jornada existente; após login volta para a página inicial
(function(){
  const form = document.getElementById('loginForm');
  const error = document.getElementById('error');
  form.addEventListener('submit', (e)=>{
    e.preventDefault();
    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value.trim();
    if(!name || !email || !password){
      error.style.display = 'block';
      return;
    }
    StorageLF.setUser({ name, email });
    // Retorna para a home mantendo a jornada
    location.replace('index.html');
  });
})();