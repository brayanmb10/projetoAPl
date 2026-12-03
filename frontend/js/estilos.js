const API = 'http://127.0.0.1:8000'
protegerPagina()
const formEstilo = document.getElementById('form-estilo')
const botaoSubmit = document.getElementById('btn-submit-estilo')

function limparFormulario() {
  formEstilo.reset()
  delete formEstilo.dataset.idEstilo
  botaoSubmit.textContent = 'Cadastrar'
  botaoSubmit.classList.remove('btn-success')
  botaoSubmit.classList.add('btn-primary')
}

async function verificarResposta(resposta) {
  if (!resposta.ok) {
    const erro = await resposta.json()
    throw new Error(erro.detail || `Falha na requisição (${resposta.status})`)
  }
  return resposta
}

async function listarEstilos() {
  const resposta = await verificarResposta(await fetchAutenticado(`${API}/estilos`))
  const estilos = await resposta.json()
  const corpo = document.getElementById('corpo-tabela')
  corpo.replaceChildren()

  estilos.forEach(estilo => {
    const linha = document.createElement('tr')
    const id = document.createElement('td')
    const descricao = document.createElement('td')
    const acoes = document.createElement('td')
    const editar = document.createElement('button')
    const excluir = document.createElement('button')

    id.textContent = estilo.idestilo
    descricao.textContent = estilo.descricao
    editar.type = 'button'
    editar.className = 'btn btn-sm btn-warning me-2'
    editar.textContent = 'Editar'
    editar.addEventListener('click', () => preencherFormularioEdicao(estilo))
    excluir.type = 'button'
    excluir.className = 'btn btn-sm btn-danger'
    excluir.textContent = 'Excluir'
    excluir.addEventListener('click', () => deletarEstilo(estilo.idestilo))

    acoes.append(editar, excluir)
    linha.append(id, descricao, acoes)
    corpo.append(linha)
  })
}

async function carregarEstilos() {
  try {
    await listarEstilos()
  } catch (erro) {
    alertarErro(erro)
  }
}

carregarEstilos()

formEstilo.addEventListener('submit', async (e) => {
  e.preventDefault()
  const estilo = { descricao: document.getElementById('descricao').value }
  const idEstilo = formEstilo.dataset.idEstilo

  try {
    const resposta = await verificarResposta(await fetchAutenticado(
      idEstilo ? `${API}/estilos/${idEstilo}` : `${API}/estilos`,
      {
        method: idEstilo ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(estilo)
      }
    ))
    await resposta.json()
    limparFormulario()
    await listarEstilos()
  } catch (erro) {
    alertarErro(erro)
  }
})

function preencherFormularioEdicao(estilo) {
  document.getElementById('descricao').value = estilo.descricao
  formEstilo.dataset.idEstilo = estilo.idestilo
  botaoSubmit.textContent = 'Salvar alteração'
  botaoSubmit.classList.remove('btn-primary')
  botaoSubmit.classList.add('btn-success')
}

async function deletarEstilo(id) {
  if (!confirm('Tem certeza que deseja excluir este estilo?')) return
  try {
    await verificarResposta(await fetchAutenticado(`${API}/estilos/${id}`, { method: 'DELETE' }))
    await listarEstilos()
  } catch (erro) {
    alertarErro(erro)
  }
}
