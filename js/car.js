// Página de detalhes do carro
// Como funciona:
// - Recebe o `id` do carro via query string (?id=...)
// - Busca os dados do carro no localStorage (StorageLF.getCars)
// - Exibe imagem, especificações, descrição e preço com seletor de moeda
// - Integra ViaCEP: campo de CEP para preencher rua/bairro/cidade/UF
// - Efetiva a reserva a partir daqui, gravando em localStorage
(function(){
  const year = document.getElementById('year');
  if(year) year.textContent = new Date().getFullYear();

  const details = document.getElementById('carDetails');
  const currencySel = document.getElementById('currency');
  currencySel.value = StorageLF.getCurrency();

  // Parse id da URL
  const params = new URLSearchParams(location.search);
  const carId = params.get('id');
  const cars = StorageLF.getCars();
  const car = cars.find(c=> c.id === carId);
  if(!car){
    details.innerHTML = '<p class="muted">Carro não encontrado. <a class="link" href="index.html">Voltar</a></p>';
    return;
  }

  let cacheRates = null;
  function formatCurrency(value){
    return new Intl.NumberFormat('pt-BR', { style:'currency', currency: currencySel.value }).format(value);
  }

  function priceInSelectedCurrency(){
    if(currencySel.value === 'BRL') return car.pricePerDay;
    return ApiLF.convert(car.pricePerDay,'BRL',currencySel.value,cacheRates);
  }

  // Renderiza layout da página de detalhes
  function render(){
    const price = priceInSelectedCurrency();
    details.innerHTML = `
      <div class="card">
        <img src="${car.image}" alt="${car.brand} ${car.name}" style="border-radius:.8rem;border:1px solid #1f2937;aspect-ratio:16/10;object-fit:cover" />
      </div>
      <div class="card grid" style="gap:.8rem">
        <h2>${car.brand} ${car.name}</h2>
        <div class="car-meta">
          <span class="badge">${car.category}</span>
          <span class="badge">${car.transmission}</span>
          <span class="badge">${car.seats} lugares</span>
          <span class="badge">${car.fuel}</span>
        </div>
        <p class="muted">${car.description || ''}</p>
        <div class="price">${formatCurrency(price)}/dia</div>
        <hr style="border-color:#1f2937">
        <h3>Reservar</h3>
        <form id="reserveForm" class="grid" style="grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:.8rem;align-items:end">
          <div>
            <label for="start">Retirada</label>
            <input id="start" type="date" class="input" required />
          </div>
          <div>
            <label for="end">Devolução</label>
            <input id="end" type="date" class="input" required />
          </div>
          <div>
            <label for="cep">CEP</label>
            <input id="cep" class="input" placeholder="Ex.: 01001-000" />
          </div>
          <div>
            <label for="logradouro">Rua</label>
            <input id="logradouro" class="input" />
          </div>
          <div>
            <label for="bairro">Bairro</label>
            <input id="bairro" class="input" />
          </div>
          <div>
            <label for="localidade">Cidade</label>
            <input id="localidade" class="input" />
          </div>
          <div>
            <label for="uf">UF</label>
            <input id="uf" class="input" />
          </div>
          <div class="actions">
            <button class="btn" type="submit">Reservar</button>
          </div>
        </form>
        <p id="cepError" class="muted" style="color:#ef4444;display:none">CEP inválido ou não encontrado.</p>
        <p class="small muted">Endereço preenchido via <strong>ViaCEP</strong> (campo CEP).</p>
      </div>
    `;

    // Restaura último endereço (dados temporários no localStorage)
    const last = StorageLF.getLastAddress();
    if(last){
      ['cep','logradouro','bairro','localidade','uf'].forEach(id=>{
        const el = document.getElementById(id);
        if(last[id]) el.value = last[id];
      });
    }

    const form = document.getElementById('reserveForm');
    const cep = document.getElementById('cep');
    const cepError = document.getElementById('cepError');

    async function lookupCep(){
      cepError.style.display = 'none';
      const val = cep.value.trim();
      if(!val) return; // opcional
      try{
        const data = await ApiLF.fetchCEP(val);
        // Preenche os campos automaticamente
        document.getElementById('logradouro').value = data.logradouro;
        document.getElementById('bairro').value = data.bairro;
        document.getElementById('localidade').value = data.localidade;
        document.getElementById('uf').value = data.uf;
        StorageLF.setLastAddress(data); // guarda temporariamente
      }catch(err){
        cepError.style.display = 'block';
      }
    }

    cep.addEventListener('change', lookupCep);
    cep.addEventListener('blur', lookupCep);

    form.addEventListener('submit', (e)=>{
      e.preventDefault();
      const start = document.getElementById('start').value;
      const end = document.getElementById('end').value;
      if(!start || !end){ alert('Informe as datas.'); return; }
      if(new Date(end) <= new Date(start)){ alert('Devolução deve ser após a retirada.'); return; }

      const days = Math.max(1, Math.ceil((new Date(end)-new Date(start))/(1000*60*60*24)));
      const priceDay = priceInSelectedCurrency();
      const total = Number((priceDay * days).toFixed(2));

      const address = {
        cep: document.getElementById('cep').value.trim(),
        logradouro: document.getElementById('logradouro').value.trim(),
        bairro: document.getElementById('bairro').value.trim(),
        localidade: document.getElementById('localidade').value.trim(),
        uf: document.getElementById('uf').value.trim()
      };
      StorageLF.setLastAddress(address); // salva dados temporários

      const booking = {
        carId: car.id,
        carName: `${car.brand} ${car.name}`,
        image: car.image,
        from: start,
        to: end,
        days,
        currency: currencySel.value,
        pricePerDay: Number(priceDay.toFixed(2)),
        total,
        address
      };
      StorageLF.addBooking(booking);
      alert(`Reserva confirmada!\n${booking.carName}\n${days} dia(s) por ${formatCurrency(priceDay)} = ${formatCurrency(total)}`);
      location.href = 'reservations.html';
    });
  }

  (async function init(){
    // Traz cotações para conversão de moeda (Frankfurter)
    const cache = await ApiLF.fetchRates('BRL','USD,EUR');
    // Guarda na variável local e atualiza preço quando moeda mudar
    cacheRates = cache;
    currencySel.addEventListener('change', ()=>{
      StorageLF.setCurrency(currencySel.value);
      render();
    });
    render();
  })();
})();