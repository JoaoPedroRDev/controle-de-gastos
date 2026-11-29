const STORAGE_KEY = "gastos";

const form = document.getElementById("formulario");
const nome = document.getElementById("nome");
const descricao = document.getElementById("descricao");
const data = document.getElementById("data");
const valor = document.getElementById("valor");
const listagem = document.getElementById("listagem");
const total = document.getElementById("total");
const quantidadeGastos = document.getElementById("quantidade-gastos");
const estadoVazio = document.getElementById("estado-vazio");
const mensagemFormulario = document.getElementById("mensagem-formulario");
const botaoEnviar = document.getElementById("botao-enviar");
const botaoCancelar = document.getElementById("botao-cancelar");
const modoEdicao = document.getElementById("modo-edicao");

let lista = carregarGastos();
let idEmEdicao = null;

function criarId() {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function converterParaCentavos(valorInformado) {
  if (
    valorInformado === "" ||
    valorInformado === null ||
    valorInformado === undefined
  ) {
    return null;
  }

  const valorNumerico = Number(String(valorInformado).replace(",", "."));
  if (!Number.isFinite(valorNumerico) || valorNumerico < 0.01) return null;
  return Math.round((valorNumerico + Number.EPSILON) * 100);
}

function normalizarGasto(gasto) {
  if (!gasto || typeof gasto !== "object") return null;

  const nomeLimpo = String(gasto.nome || "").trim();
  const dataLimpa = String(gasto.data || "");
  const dataValida = dataEhValida(dataLimpa);
  let valorEmCentavos;

  if (Number.isInteger(gasto.valorEmCentavos)) {
    valorEmCentavos = gasto.valorEmCentavos;
  } else {
    valorEmCentavos = converterParaCentavos(gasto.valor);
  }

  if (
    !nomeLimpo ||
    valorEmCentavos === null ||
    valorEmCentavos < 1 ||
    !dataValida
  ) {
    return null;
  }

  return {
    id: String(gasto.id || criarId()),
    nome: nomeLimpo.slice(0, 60),
    descricao: String(gasto.descricao || "")
      .trim()
      .slice(0, 180),
    data: dataLimpa,
    valorEmCentavos,
  };
}

function carregarGastos() {
  try {
    const dados = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!Array.isArray(dados)) return [];

    const listaLimpa = dados
      .map((gasto) => normalizarGasto(gasto))
      .filter((gasto) => gasto !== null);

    if (JSON.stringify(listaLimpa) !== JSON.stringify(dados)) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(listaLimpa));
      } catch (error) {
        console.error("Não foi possível atualizar os gastos salvos.", error);
      }
    }

    return listaLimpa;
  } catch (error) {
    console.warn("Não foi possível carregar os gastos salvos.", error);
    return [];
  }
}

function formatarMoeda(valorEmCentavos) {
  return new Intl.NumberFormat("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(valorEmCentavos / 100);
}

function formatarData(dataISO) {
  const [ano, mes, dia] = dataISO.split("-");
  if (!ano || !mes || !dia) return dataISO;
  return `${dia}/${mes}/${ano}`;
}

function dataEhValida(dataISO) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dataISO)) return false;

  const [ano, mes, dia] = dataISO.split("-").map(Number);
  if (ano < 1900 || ano > 2100) return false;

  const data = new Date(ano, mes - 1, dia);
  return (
    data.getFullYear() === ano &&
    data.getMonth() === mes - 1 &&
    data.getDate() === dia
  );
}

function salvarGastos() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(lista));
    return true;
  } catch (error) {
    console.error("Não foi possível salvar os gastos.", error);
    mostrarMensagem(
      "Não foi possível salvar. Verifique o armazenamento do navegador.",
    );
    return false;
  }
}

function mostrarMensagem(texto) {
  mensagemFormulario.textContent = texto;
}

function limparFormulario() {
  form.reset();
  idEmEdicao = null;
  botaoEnviar.textContent = "Adicionar gasto";
  botaoCancelar.hidden = true;
  modoEdicao.hidden = true;
  mostrarMensagem("");
  definirDataAtual();
  nome.focus();
}

function validarFormulario() {
  const nomeLimpo = nome.value.trim();
  const valorEmCentavos = converterParaCentavos(valor.value);

  if (!nomeLimpo) return "Informe o nome do gasto.";
  if (!data.value) return "Selecione a data do gasto.";
  if (!dataEhValida(data.value)) return "Informe uma data válida.";

  if (valorEmCentavos === null)
    return "Informe um valor válido a partir de R$ 0,01.";
  return null;
}

function criarElemento(tag, classe, texto) {
  const elemento = document.createElement(tag);
  if (classe) elemento.className = classe;
  if (texto !== undefined) elemento.textContent = texto;
  return elemento;
}

function iniciarEdicao(id) {
  const gasto = lista.find((item) => item.id === id);
  if (!gasto) return;

  idEmEdicao = id;
  nome.value = gasto.nome;
  descricao.value = gasto.descricao;
  data.value = gasto.data;
  valor.value = (gasto.valorEmCentavos / 100).toFixed(2);
  botaoEnviar.textContent = "Salvar alterações";
  botaoCancelar.hidden = false;
  modoEdicao.hidden = false;
  mostrarMensagem("");
  document
    .getElementById("novo-gasto")
    .scrollIntoView({ behavior: "smooth", block: "start" });
  nome.focus();
}

function removerGasto(id) {
  const gasto = lista.find((item) => item.id === id);
  if (!gasto) return;
  if (!window.confirm(`Remover o gasto "${gasto.nome}"?`)) return;

  const anterior = lista;
  lista = lista.filter((item) => item.id !== id);
  if (!salvarGastos()) {
    lista = anterior;
    return;
  }
  if (idEmEdicao === id) limparFormulario();
  renderizar();
}

function mostrarGasto(gasto) {
  const item = criarElemento("li", "gasto");
  item.dataset.id = gasto.id;

  const conteudo = criarElemento("div", "gasto__conteudo");
  conteudo.appendChild(criarElemento("strong", "gasto__nome", gasto.nome));
  if (gasto.descricao) {
    conteudo.appendChild(
      criarElemento("p", "gasto__descricao", gasto.descricao),
    );
  }

  const dataElemento = criarElemento(
    "time",
    "gasto__data",
    formatarData(gasto.data),
  );
  dataElemento.dateTime = gasto.data;
  conteudo.appendChild(dataElemento);
  item.appendChild(conteudo);

  const lateral = criarElemento("div", "gasto__lateral");
  lateral.appendChild(
    criarElemento(
      "strong",
      "gasto__valor",
      `R$ ${formatarMoeda(gasto.valorEmCentavos)}`,
    ),
  );

  const acoes = criarElemento("div", "gasto__acoes");
  const botaoEditar = criarElemento("button", "botao--editar", "Editar");
  botaoEditar.type = "button";
  botaoEditar.setAttribute("aria-label", `Editar ${gasto.nome}`);
  botaoEditar.addEventListener("click", () => iniciarEdicao(gasto.id));

  const botaoRemover = criarElemento("button", "botao--remover", "Remover");
  botaoRemover.type = "button";
  botaoRemover.setAttribute("aria-label", `Remover ${gasto.nome}`);
  botaoRemover.addEventListener("click", () => removerGasto(gasto.id));

  acoes.append(botaoEditar, botaoRemover);
  lateral.appendChild(acoes);
  item.appendChild(lateral);
  listagem.appendChild(item);
}

function compararPorData(a, b) {
  if (a.data === b.data) return 0;
  return a.data < b.data ? 1 : -1;
}

function renderizar() {
  listagem.replaceChildren();
  [...lista].sort(compararPorData).forEach(mostrarGasto);

  const somaEmCentavos = lista.reduce(
    (soma, gasto) => soma + gasto.valorEmCentavos,
    0,
  );

  total.textContent = formatarMoeda(somaEmCentavos);
  quantidadeGastos.textContent = `${lista.length} ${lista.length === 1 ? "gasto" : "gastos"}`;
  estadoVazio.hidden = lista.length > 0;
  listagem.hidden = lista.length === 0;
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const erro = validarFormulario();
  if (erro) {
    mostrarMensagem(erro);
    return;
  }

  const dadosGasto = {
    nome: nome.value.trim(),
    descricao: descricao.value.trim(),
    data: data.value,
    valorEmCentavos: converterParaCentavos(valor.value),
  };

  const anterior = lista.slice();

  if (idEmEdicao) {
    const indice = lista.findIndex((gasto) => gasto.id === idEmEdicao);
    if (indice === -1) {
      mostrarMensagem("Não foi possível encontrar este gasto para edição.");
      return;
    }
    lista[indice] = { ...lista[indice], ...dadosGasto };
  } else {
    lista = [...lista, { id: criarId(), ...dadosGasto }];
  }

  if (!salvarGastos()) {
    lista = anterior;
    return;
  }
  limparFormulario();
  renderizar();
});

botaoCancelar.addEventListener("click", limparFormulario);

function definirDataAtual() {
  const hoje = new Date();
  const ano = hoje.getFullYear();
  const mes = String(hoje.getMonth() + 1).padStart(2, "0");
  const dia = String(hoje.getDate()).padStart(2, "0");
  data.value = `${ano}-${mes}-${dia}`;
}

definirDataAtual();
renderizar();
