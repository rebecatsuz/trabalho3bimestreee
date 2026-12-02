const produtos = [
  { id: 'espresso', nome: 'Café Espresso', preco: 6.50 },
  { id: 'cappuccino', nome: 'Cappuccino Cremoso', preco: 11.90 },
  { id: 'cafe-leite', nome: 'Café com Leite', preco: 9.80 },
  { id: 'mocha', nome: 'Mocha', preco: 12.50 },
  { id: 'frappe-chocolate', nome: 'Frappe de Chocolate', preco: 16.90 },
  { id: 'frappe-caramelo', nome: 'Frappe de Caramelo', preco: 17.50 },
  { id: 'cold-coffee', nome: 'Cold Coffee', preco: 14.90 },
  { id: 'cha-gelado', nome: 'Chá Gelado', preco: 12.90 },
  { id: 'brownie', nome: 'Brownie', preco: 8.50 },
  { id: 'bolo-chocolate', nome: 'Bolo de Chocolate', preco: 9.90 },
  { id: 'croissant', nome: 'Croissant', preco: 10.50 },
  { id: 'pao-queijo', nome: 'Pão de Queijo', preco: 7.90 }
];

let carrinho = JSON.parse(localStorage.getItem('graoAromaCarrinho')) || [];

function formatarMoeda(valor) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function salvarCarrinho() {
  localStorage.setItem('graoAromaCarrinho', JSON.stringify(carrinho));
}

function adicionarProduto(id, quantidade) {
  const produto = produtos.find((item) => item.id === id);
  const quantidadeValida = Number(quantidade);

  if (!produto || !Number.isInteger(quantidadeValida) || quantidadeValida < 1) {
    mostrarFeedback('Informe uma quantidade válida maior que zero.', 'danger');
    return false;
  }

  const itemExistente = carrinho.find((item) => item.id === id);
  if (itemExistente) {
    itemExistente.quantidade += quantidadeValida;
  } else {
    carrinho.push({ id: produto.id, nome: produto.nome, preco: produto.preco, quantidade: quantidadeValida });
  }

  salvarCarrinho();
  atualizarCarrinho();
  mostrarFeedback(`${produto.nome} foi adicionado ao pedido.`, 'success');
  return true;
}

function alterarQuantidade(id, diferenca) {
  const item = carrinho.find((produto) => produto.id === id);
  if (!item) return;

  item.quantidade += diferenca;
  if (item.quantidade < 1) {
    removerProduto(id);
    return;
  }

  salvarCarrinho();
  atualizarCarrinho();
}

function removerProduto(id) {
  carrinho = carrinho.filter((produto) => produto.id !== id);
  salvarCarrinho();
  atualizarCarrinho();
  mostrarFeedback('Produto removido do carrinho.', 'warning');
}

function calcularTotal() {
  return carrinho.reduce((total, item) => total + item.preco * item.quantidade, 0);
}

function atualizarCarrinho() {
  const corpo = document.getElementById('carrinhoItens');
  const total = document.getElementById('carrinhoTotal');
  const mensagemVazia = document.getElementById('carrinhoVazio');
  const contador = document.getElementById('contadorCarrinho');

  if (contador) {
    const quantidadeTotal = carrinho.reduce((totalItens, item) => totalItens + item.quantidade, 0);
    contador.textContent = quantidadeTotal;
  }

  if (!corpo || !total) {
    atualizarResumoContato();
    return;
  }

  corpo.innerHTML = '';

  if (carrinho.length === 0) {
    if (mensagemVazia) mensagemVazia.classList.remove('d-none');
  } else {
    if (mensagemVazia) mensagemVazia.classList.add('d-none');
    carrinho.forEach((item) => {
      const linha = document.createElement('tr');
      linha.innerHTML = `
        <td class="produto-carrinho">${item.nome}</td>
        <td>
          <div class="quantidade-carrinho" aria-label="Quantidade de ${item.nome}">
            <button type="button" class="btn btn-outline-secondary btn-sm" data-acao="diminuir" data-id="${item.id}" aria-label="Diminuir ${item.nome}">−</button>
            <strong>${item.quantidade}</strong>
            <button type="button" class="btn btn-outline-secondary btn-sm" data-acao="aumentar" data-id="${item.id}" aria-label="Aumentar ${item.nome}">+</button>
          </div>
        </td>
        <td>${formatarMoeda(item.preco)}</td>
        <td>${formatarMoeda(item.preco * item.quantidade)}</td>
        <td><button type="button" class="btn btn-outline-danger btn-sm" data-acao="remover" data-id="${item.id}">Remover</button></td>
      `;
      corpo.appendChild(linha);
    });
  }

  total.textContent = formatarMoeda(calcularTotal());
  atualizarResumoContato();
}

function mostrarFeedback(mensagem, tipo) {
  let feedback = document.getElementById('feedbackCarrinho');
  if (!feedback) return;

  feedback.className = `alert alert-${tipo} mt-3`;
  feedback.textContent = mensagem;
  feedback.classList.remove('d-none');
  window.clearTimeout(feedback.timer);
  feedback.timer = window.setTimeout(() => feedback.classList.add('d-none'), 2500);
}

function prepararProdutosDoCardapio() {
  document.querySelectorAll('.menu-card').forEach((card) => {
    const titulo = card.querySelector('h3')?.textContent.trim();
    const produto = produtos.find((item) => item.nome === titulo);
    if (!produto) return;

    const areaPreco = card.querySelector('.card-body > .mt-auto');
    if (!areaPreco || areaPreco.querySelector('[data-adicionar]')) return;

    areaPreco.className = 'mt-auto';
    areaPreco.innerHTML = `
      <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 w-100">
        <strong>${formatarMoeda(produto.preco)}</strong>
        <div class="produto-acoes">
          <label class="visually-hidden" for="quantidade-${produto.id}">Quantidade de ${produto.nome}</label>
          <input id="quantidade-${produto.id}" type="number" min="1" step="1" value="1" class="form-control form-control-sm quantidade-produto" aria-label="Quantidade de ${produto.nome}" />
          <button type="button" class="btn btn-primary btn-sm" data-adicionar="${produto.id}">Adicionar ao pedido</button>
        </div>
      </div>
    `;
  });
}

function atualizarResumoContato() {
  const resumo = document.getElementById('resumoPedidoContato');
  if (!resumo) return;

  if (carrinho.length === 0) {
    resumo.innerHTML = '<div class="alert alert-warning mb-0">Seu carrinho está vazio. Adicione produtos na página do cardápio.</div>';
    const totalContato = document.getElementById('totalPedidoContato');
    if (totalContato) totalContato.textContent = formatarMoeda(0);
    return;
  }

  resumo.innerHTML = `
    <div class="table-responsive">
      <table class="table table-sm align-middle mb-2">
        <thead><tr><th>Produto</th><th>Qtd.</th><th>Subtotal</th></tr></thead>
        <tbody>
          ${carrinho.map((item) => `<tr><td>${item.nome}</td><td>${item.quantidade}</td><td>${formatarMoeda(item.preco * item.quantidade)}</td></tr>`).join('')}
        </tbody>
      </table>
    </div>
  `;
  const totalContato = document.getElementById('totalPedidoContato');
  if (totalContato) totalContato.textContent = formatarMoeda(calcularTotal());
}

function validarTelefone(telefone) {
  const digitos = telefone.replace(/\D/g, '');
  return digitos.length >= 10 && digitos.length <= 11;
}

function configurarFormularioPedido() {
  const formulario = document.getElementById('pedidoForm');
  if (!formulario) return;

  formulario.addEventListener('submit', (evento) => {
    evento.preventDefault();

    const nome = document.getElementById('nome');
    const email = document.getElementById('email');
    const telefone = document.getElementById('telefone');
    const data = document.getElementById('data');
    const pagamento = document.getElementById('pagamento');

    [nome, email, telefone, data, pagamento].forEach((campo) => campo.classList.remove('is-invalid'));

    let valido = true;
    const erros = [];

    if (!nome.value.trim()) {
      nome.classList.add('is-invalid'); erros.push('Informe seu nome.'); valido = false;
    }

    const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());
    if (!emailValido) {
      email.classList.add('is-invalid'); erros.push('Informe um e-mail válido.'); valido = false;
    }

    if (!validarTelefone(telefone.value)) {
      telefone.classList.add('is-invalid'); erros.push('Informe um telefone válido com DDD.'); valido = false;
    }

    if (!pagamento.value) {
      pagamento.classList.add('is-invalid'); erros.push('Selecione uma forma de pagamento.'); valido = false;
    }

    if (!data.value || data.value < data.min) {
      data.classList.add('is-invalid'); erros.push('Informe uma data de retirada válida.'); valido = false;
    }

    if (carrinho.length === 0) {
      erros.push('Adicione pelo menos um produto ao carrinho.'); valido = false;
    }

    const sucesso = document.getElementById('pedidoSucesso');
    const erro = document.getElementById('pedidoErros');

    if (!valido) {
      sucesso.classList.add('d-none');
      erro.classList.remove('d-none');
      erro.innerHTML = `<strong>Confira os dados:</strong><ul class="mb-0"><li>${erros.join('</li><li>')}</li></ul>`;
      return;
    }

    erro.classList.add('d-none');
    sucesso.classList.remove('d-none');
    sucesso.textContent = `Pedido confirmado, ${nome.value.trim()}! Pagamento: ${pagamento.value}. Total: ${formatarMoeda(calcularTotal())}.`;
    carrinho = [];
    salvarCarrinho();
    atualizarCarrinho();
  });
}

prepararProdutosDoCardapio();

const carrinhoContainer = document.getElementById('carrinhoItens');
if (carrinhoContainer) {
  carrinhoContainer.addEventListener('click', (evento) => {
    const botao = evento.target.closest('[data-acao]');
    if (!botao) return;

    const id = botao.dataset.id;
    if (botao.dataset.acao === 'aumentar') alterarQuantidade(id, 1);
    if (botao.dataset.acao === 'diminuir') alterarQuantidade(id, -1);
    if (botao.dataset.acao === 'remover') removerProduto(id);
  });
}

document.addEventListener('click', (evento) => {
  const botao = evento.target.closest('[data-adicionar]');
  if (!botao) return;

  const card = botao.closest('.menu-card');
  const quantidade = card.querySelector('.quantidade-produto')?.value;
  adicionarProduto(botao.dataset.adicionar, quantidade);
});

configurarFormularioPedido();
atualizarCarrinho();

const campoDataPedido = document.getElementById('data');
if (campoDataPedido) {
  const hoje = new Date();
  const dataLocal = new Date(hoje.getTime() - hoje.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  campoDataPedido.min = dataLocal;
}
