# Viagem Certa - Aluguel de Carros (HTML/CSS/JS)

Site simples de aluguel de carros feito apenas com HTML, CSS e JavaScript.

Requisitos do trabalho atendidos:
- HTML, CSS e JavaScript puro (sem backend)
- Responsividade (grid/flex + media queries)
- Consumo de API externa: cotações em tempo real via [Frankfurter API](https://www.frankfurter.app/)
- Uso de `localStorage`: carros cadastrados, reservas e preferência de moeda
- Admin: adicionar carros por link de imagem, listar e remover

## Como rodar
Basta abrir `index.html` no navegador. Como é tudo estático, não precisa de servidor.

Caso o navegador bloqueie algo (raro), você pode subir um servidor estático:

```powershell
# Se tiver Python instalado
python -m http.server 8080
# Depois, acesse http://localhost:8080
```

## Páginas
- `index.html`: lista de carros, filtros, escolha de datas e moeda; navega para detalhes
- `reservations.html`: lista/cancela reservas gravadas em localStorage
- `admin.html`: formulário para adicionar carros (imagem via URL) e remover
- `car.html`: detalhes do carro + reserva com ViaCEP
- `login.html`: login de usuário simples (localStorage)

## Observações
- As imagens são links (ex.: Unsplash). Você pode colar qualquer URL pública.
- A conversão de moedas usa BRL como base e converte para USD/EUR.
- Em caso de queda da internet, há um fallback simples de câmbio em cache.
