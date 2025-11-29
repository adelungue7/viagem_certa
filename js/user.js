// Renderiza estado de login simples no topo
// - Se houver usuário em localStorage, mostra saudação e botão sair
// - Caso contrário, deixa o link de Login no menu visível
(function(){
  const box = document.getElementById('userBox');
  if(!box) return;
  const user = StorageLF.getUser();
  if(user){
    box.innerHTML = `Olá, <strong>${user.name}</strong> · <a class="link" href="#" id="logoutLink">Sair</a>`;
    const logout = document.getElementById('logoutLink');
    logout.addEventListener('click', (e)=>{
      e.preventDefault();
      StorageLF.clearUser();
      // Mantém a jornada: apenas atualiza a saudação sem alterar rotas
      location.reload();
    });
  }else{
    box.textContent = '';
  }
})();