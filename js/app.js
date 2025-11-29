(function(){
  const grid = document.getElementById('carsGrid');
  const q = document.getElementById('q');
  const category = document.getElementById('category');
  const transmission = document.getElementById('transmission');
  const seats = document.getElementById('seats');
  const start = document.getElementById('start');
  const end = document.getElementById('end');
  const currencySel = document.getElementById('currency');
  const maxPrice = document.getElementById('maxPrice');
  const ratesInfo = document.getElementById('ratesInfo');
  const year = document.getElementById('year');
  if(year) year.textContent = new Date().getFullYear();

  StorageLF.seedSampleCars();

  currencySel.value = StorageLF.getCurrency();
  let cars = StorageLF.getCars();
  let cacheRates = null;

  function formatCurrency(value){
    const cur = currencySel.value;
    return new Intl.NumberFormat('pt-BR', { style:'currency', currency: cur }).format(value);
  }

  async function ensureRates(){
    cacheRates = await ApiLF.fetchRates('BRL','USD,EUR');
    const { base, rates, date } = cacheRates;
    ratesInfo.textContent = `Base ${base} — USD ${rates.USD?.toFixed(3)} • EUR ${rates.EUR?.toFixed(3)} (atualizado ${date})`;
  }

  function daysBetween(a,b){
    const ms = new Date(b) - new Date(a);
    return Math.max(1, Math.ceil(ms / (1000*60*60*24)));
  }

  function passFilters(c){
    const term = q.value.trim().toLowerCase();
    if(term && !(c.name.toLowerCase().includes(term) || c.brand.toLowerCase().includes(term))) return false;
    if(category.value && c.category !== category.value) return false;
    if(transmission.value && c.transmission !== transmission.value) return false;
    if(seats.value && c.seats < Number(seats.value)) return false;
    if(maxPrice.value){
      let price = c.pricePerDay;
      if(currencySel.value !== 'BRL') price = ApiLF.convert(price,'BRL',currencySel.value,cacheRates);
      if(price > Number(maxPrice.value)) return false;
    }
    return true;
  }

  // Listagem de carros: agora o botão navega para a página de detalhes
  // Em vez de reservar diretamente aqui, seguimos o fluxo pedido.
  function render(){
    const cur = currencySel.value;
    grid.innerHTML = '';
    const filtered = cars.filter(passFilters);
    if(!filtered.length){
      grid.innerHTML = '<p class="muted">Nenhum carro encontrado com os filtros atuais.</p>';
      return;
    }
    for(const c of filtered){
      const price = cur==='BRL' ? c.pricePerDay : ApiLF.convert(c.pricePerDay,'BRL',cur,cacheRates);
      const card = document.createElement('div');
      card.className = 'card car-card';
      card.innerHTML = `
        <img loading="lazy" src="${c.image}" alt="${c.name}">
        <div class="row between center">
          <div>
            <div class="title">${c.brand} ${c.name}</div>
            <div class="car-meta">
              <span class="badge">${c.category}</span>
              <span class="badge">${c.transmission}</span>
              <span class="badge">${c.seats} lugares</span>
              <span class="badge">${c.fuel}</span>
            </div>
          </div>
          <div class="price">${formatCurrency(price)}/dia</div>
        </div>
        <p class="muted small">${c.description || ''}</p>
        <div class="row between center">
          <button class="btn small" data-id="${c.id}">Alugar</button>
        </div>
      `;
      const btn = card.querySelector('button');
      // Ao clicar, abrir a página de detalhes passando o id via query string
      btn.addEventListener('click', ()=>{
        location.href = `car.html?id=${encodeURIComponent(c.id)}`;
      });
      grid.appendChild(card);
    }
  }

  // A reserva não acontece mais na listagem; ela ocorre em car.html

  [q, category, transmission, seats, maxPrice].forEach(el=> el.addEventListener('input', render));
  document.getElementById('btnClear').addEventListener('click', ()=>{
    q.value=''; category.value=''; transmission.value=''; seats.value=''; start.value=''; end.value=''; maxPrice.value=''; render();
  });
  currencySel.addEventListener('change', ()=>{
    StorageLF.setCurrency(currencySel.value);
    render();
  });

  (async function init(){
    await ensureRates();
    render();
  })();
})();