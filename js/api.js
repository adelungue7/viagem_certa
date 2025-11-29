(function(){
  const BASE = 'https://api.frankfurter.app/latest';
  const TTL = 1000 * 60 * 60; // 1h

  async function fetchRates(base='BRL', symbols='USD,EUR'){
    const now = Date.now();
    const cached = StorageLF.getRatesCache();
    if(cached && cached.base===base && (now - cached.timestamp) < TTL){
      return cached;
    }
    try{
      const url = `${BASE}?from=${encodeURIComponent(base)}&to=${encodeURIComponent(symbols)}`;
      const res = await fetch(url);
      if(!res.ok) throw new Error('Falha ao obter cotações');
      const data = await res.json();
      const cache = { base, rates:data.rates, date:data.date, timestamp:now };
      StorageLF.setRatesCache(cache);
      return cache;
    }catch(err){
      // Fallback: mantém cache anterior se existir
      if(cached) return cached;
      // fallback estático mínimo
      const fallback = { base, rates: { USD: 0.20, EUR: 0.18 }, date: 'offline', timestamp: now };
      StorageLF.setRatesCache(fallback);
      return fallback;
    }
  }

  function convert(amount, from='BRL', to='BRL', rates){
    if(from===to) return amount;
    const cache = rates || StorageLF.getRatesCache();
    if(!cache) return amount;
    if(from===cache.base){
      return amount * (cache.rates[to] || 1);
    }
    // If converting from another base, approximate by going to base first (not used here)
    return amount;
  }

  window.ApiLF = { fetchRates, convert };
  
  // ViaCEP integration
  // Fetches address data by CEP from https://viacep.com.br/ws/<CEP>/json/
  // Returns { cep, logradouro, bairro, localidade, uf } or throws on invalid CEP
  async function fetchCEP(cep){
    const clean = String(cep).replace(/\D/g,'');
    if(clean.length !== 8) throw new Error('CEP deve ter 8 dígitos');
    const url = `https://viacep.com.br/ws/${clean}/json/`;
    const res = await fetch(url);
    if(!res.ok) throw new Error('Falha ao consultar CEP');
    const data = await res.json();
    if(data.erro) throw new Error('CEP não encontrado');
    return {
      cep: clean,
      logradouro: data.logradouro || '',
      bairro: data.bairro || '',
      localidade: data.localidade || '',
      uf: data.uf || ''
    };
  }

  window.ApiLF.fetchCEP = fetchCEP;
})();