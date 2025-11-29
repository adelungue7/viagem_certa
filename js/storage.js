(function(){
  const KEYS = {
    cars: 'lf_cars',
    bookings: 'lf_bookings',
    currency: 'lf_currency',
    rates: 'lf_rates_cache',
    // Admin login state
    admin: 'lf_is_admin',
    // Last address filled via ViaCEP for convenience
    lastAddress: 'lf_last_address',
    // Simple user login state
    user: 'lf_user'
  };

  function read(key, fallback){
    try{ return JSON.parse(localStorage.getItem(key)) ?? fallback; }
    catch{ return fallback; }
  }
  function write(key, value){
    localStorage.setItem(key, JSON.stringify(value));
  }
  function uid(){
    return 'id-' + Math.random().toString(36).slice(2) + Date.now().toString(36);
  }

  function getCars(){ return read(KEYS.cars, []); }
  function saveCars(cars){ write(KEYS.cars, cars); }
  function addCar(car){ const cars=getCars(); cars.push({...car,id:uid()}); saveCars(cars); return cars[cars.length-1]; }
  function removeCar(id){ const cars=getCars().filter(c=>c.id!==id); saveCars(cars); }

  function seedSampleCars(){
    const existing = getCars();
    if(existing && existing.length) return;
    const sample = [
      {name:'Onix LT', brand:'Chevrolet', category:'Hatch', transmission:'Automático', seats:5, fuel:'Flex', pricePerDay:129.90, image:'https://images.unsplash.com/photo-1549923746-c502d488b3ea?q=80&w=1200&auto=format&fit=crop', description:'Econômico e confortável, ar e multimídia.'},
      {name:'HB20 Vision', brand:'Hyundai', category:'Hatch', transmission:'Manual', seats:5, fuel:'Flex', pricePerDay:119.90, image:'https://images.unsplash.com/photo-1593941707874-ef25b8b4a92f?q=80&w=1200&auto=format&fit=crop', description:'Ótimo consumo, direção leve.'},
      {name:'Corolla XEi', brand:'Toyota', category:'Sedan', transmission:'Automático', seats:5, fuel:'Flex', pricePerDay:229.90, image:'https://images.unsplash.com/photo-1590362891991-f776e747a588?q=80&w=1200&auto=format&fit=crop', description:'Conforto e segurança para viagens.'},
      {name:'Compass Longitude', brand:'Jeep', category:'SUV', transmission:'Automático', seats:5, fuel:'Flex', pricePerDay:279.90, image:'https://images.unsplash.com/photo-1619767886558-efdc259cde1a?q=80&w=1200&auto=format&fit=crop', description:'SUV completo, porta-malas amplo.'},
      {name:'Hilux SRV', brand:'Toyota', category:'Pickup', transmission:'Automático', seats:5, fuel:'Diesel', pricePerDay:349.90, image:'https://images.unsplash.com/photo-1605559424843-9e4c228bf1cd?q=80&w=1200&auto=format&fit=crop', description:'Potente e robusta para qualquer terreno.'},
      {name:'Bolt EV', brand:'Chevrolet', category:'Elétrico', transmission:'Automático', seats:5, fuel:'Elétrico', pricePerDay:319.90, image:'https://images.unsplash.com/photo-1601924582971-b0c5be3d0f4a?q=80&w=1200&auto=format&fit=crop', description:'Zero emissões e alta tecnologia.'}
    ];
    // Assign ids
    write(KEYS.cars, sample.map(s=>({...s,id:uid()})));
  }

  function getBookings(){ return read(KEYS.bookings, []); }
  function saveBookings(b){ write(KEYS.bookings, b); }
  function addBooking(booking){ const all=getBookings(); all.push({...booking, id:uid(), createdAt:Date.now()}); saveBookings(all); return all[all.length-1]; }
  function removeBooking(id){ const all=getBookings().filter(r=>r.id!==id); saveBookings(all); }

  function getCurrency(){ return read(KEYS.currency, 'BRL'); }
  function setCurrency(cur){ write(KEYS.currency, cur); }

  function getRatesCache(){ return read(KEYS.rates, null); }
  function setRatesCache(cache){ write(KEYS.rates, cache); }

  // Admin helpers: store a boolean flag in localStorage
  function isAdmin(){ return read(KEYS.admin, false) === true; }
  function setAdmin(value){ write(KEYS.admin, !!value); }
  function clearAdmin(){ localStorage.removeItem(KEYS.admin); }

  // Address helpers: remember last address looked up via ViaCEP
  function getLastAddress(){ return read(KEYS.lastAddress, null); }
  function setLastAddress(addr){ write(KEYS.lastAddress, addr); }

  // User helpers: store basic profile for login state
  function getUser(){ return read(KEYS.user, null); }
  function setUser(user){ write(KEYS.user, user); }
  function clearUser(){ localStorage.removeItem(KEYS.user); }

  window.StorageLF = {
    KEYS,
    uid,
    getCars, saveCars, addCar, removeCar, seedSampleCars,
    getBookings, saveBookings, addBooking, removeBooking,
    getCurrency, setCurrency, getRatesCache, setRatesCache,
    // Admin helpers
    isAdmin, setAdmin, clearAdmin,
    // Address helpers
    getLastAddress, setLastAddress,
    // User helpers
    getUser, setUser, clearUser
  };
})();