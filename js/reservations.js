(function(){
  const list = document.getElementById('reservationsList');
  const empty = document.getElementById('emptyMsg');
  const year = document.getElementById('year');
  if(year) year.textContent = new Date().getFullYear();

  function formatCurrency(v, cur){
    return new Intl.NumberFormat('pt-BR', { style:'currency', currency: cur }).format(v);
  }

  function render(){
    const items = StorageLF.getBookings().sort((a,b)=> b.createdAt - a.createdAt);
    list.innerHTML = '';
    empty.style.display = items.length ? 'none' : 'block';
    for(const r of items){
      const card = document.createElement('div');
      card.className = 'card car-card';
      card.innerHTML = `
        <img src="${r.image}" alt="${r.carName}">
        <div class="row between center">
          <div>
            <div class="title">${r.carName}</div>
            <div class="car-meta">
              <span class="badge">${new Date(r.from).toLocaleDateString('pt-BR')} → ${new Date(r.to).toLocaleDateString('pt-BR')}</span>
              <span class="badge">${r.days} dia(s)</span>
            </div>
          </div>
          <div class="price">${formatCurrency(r.total, r.currency)}</div>
        </div>
        <div class="row between center">
          <span class="muted small">${formatCurrency(r.pricePerDay, r.currency)}/dia</span>
          <button class="btn outline small" data-cancel="${r.id}">Cancelar</button>
        </div>
      `;
      card.querySelector('[data-cancel]').addEventListener('click', ()=>{
        if(confirm('Deseja cancelar esta reserva?')){
          StorageLF.removeBooking(r.id);
          render();
        }
      });
      list.appendChild(card);
    }
  }

  render();
})();