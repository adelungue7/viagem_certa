(function(){
  const form = document.getElementById('carForm');
  const tableWrap = document.getElementById('carsTable');

  function renderTable(){
    const cars = StorageLF.getCars();
    if(!cars.length){ tableWrap.innerHTML = '<p class="muted">Nenhum carro cadastrado ainda.</p>'; return; }
    const rows = cars.map(c=>`
      <tr>
        <td style="width:140px"><img src="${c.image}" alt="${c.name}" style="width:120px;height:80px;object-fit:cover;border-radius:.4rem;border:1px solid #1f2937"/></td>
        <td>
          <strong>${c.brand} ${c.name}</strong><br>
          <span class="muted small">${c.category} • ${c.transmission} • ${c.seats} lugares • ${c.fuel}</span>
        </td>
        <td><strong>R$ ${c.pricePerDay.toFixed(2)}</strong>/dia</td>
        <td class="actions"><button class="btn outline small" data-del="${c.id}">Remover</button></td>
      </tr>
    `).join('');
    tableWrap.innerHTML = `<div class="table"><table><thead><tr><th>Imagem</th><th>Modelo</th><th>Preço</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>`;
    tableWrap.querySelectorAll('[data-del]').forEach(btn=> btn.addEventListener('click', e=>{
      StorageLF.removeCar(btn.getAttribute('data-del'));
      renderTable();
    }));
  }

  form.addEventListener('submit', (e)=>{
    e.preventDefault();
    const car = {
      name: document.getElementById('name').value.trim(),
      brand: document.getElementById('brand').value.trim(),
      category: document.getElementById('category').value,
      pricePerDay: Number(document.getElementById('price').value),
      seats: Number(document.getElementById('seats').value),
      transmission: document.getElementById('transmission').value,
      fuel: document.getElementById('fuel').value,
      image: document.getElementById('image').value.trim(),
      description: document.getElementById('description').value.trim()
    };
    if(!/^https?:\/\//i.test(car.image)){
      alert('Informe uma URL de imagem válida começando com http(s)://');
      return;
    }
    StorageLF.addCar(car);
    form.reset();
    alert('Carro adicionado com sucesso!');
    renderTable();
  });

  renderTable();
})();