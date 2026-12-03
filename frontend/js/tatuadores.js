const API = 'http://127.0.0.1:8000'
protegerPagina()
const formTatuador = document.getElementById('form-tatuador')
const botaoSubmit = document.getElementById('btn-submit-tatuador')

function limparFormulario() {
  formTatuador.reset()
  delete formTatuador.dataset.idTatuador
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

async function carregarSenioridades() {
  const resposta = await verificarResposta(await fetchAutenticado(`${API}/senioridade`))
  const senioridades = await resposta.json()
  const select = document.getElementById('idsenioridade')
  select.innerHTML = '<option value="">Senioridade...</option>'
  senioridades.forEach(s => {
    const option = document.createElement('option')
    option.value = s.idsenioridade
    option.textContent = s.nome
    select.append(option)
  })
}
carregarSenioridades().catch(alertarErro)

async function carregarEstilos() {
  const resposta = await verificarResposta(await fetchAutenticado(`${API}/estilos`))
  const estilos = await resposta.json()
  const lista = document.getElementById('lista-estilos')
  lista.replaceChildren()

  estilos.forEach(estilo => {
    const bloco = document.createElement('div')
    const checkbox = document.createElement('input')
    const label = document.createElement('label')
    bloco.className = 'form-check'
    checkbox.className = 'form-check-input'
    checkbox.type = 'checkbox'
    checkbox.value = estilo.idestilo
    checkbox.id = `estilo-${estilo.idestilo}`
    label.className = 'form-check-label'
    label.htmlFor = checkbox.id
    label.textContent = estilo.descricao
    bloco.append(checkbox, label)
    lista.append(bloco)
  })
}
const estilosCarregados = carregarEstilos()
estilosCarregados.catch(alertarErro)

async function listarTatuadores() {
  const resposta = await verificarResposta(await fetchAutenticado(`${API}/tatuadores`))
  const tatuadores = await resposta.json()
  const corpo = document.getElementById('corpo-tabela')
  corpo.replaceChildren()

  tatuadores.forEach(tatuador => {
    const linha = document.createElement('tr')
    const valores = [
      tatuador.idtatuador,
      tatuador.nometatuador,
      tatuador.cpf,
      tatuador.email || '-',
      tatuador.telefone || '-',
      tatuador.senioridade,
      tatuador.estilos ?? '-'
    ]

    valores.forEach(valor => {
      const celula = document.createElement('td')
      celula.textContent = valor
      linha.append(celula)
    })

    const acoes = document.createElement('td')
    const editar = document.createElement('button')
    const excluir = document.createElement('button')
    editar.type = 'button'
    editar.className = 'btn btn-sm btn-warning me-2'
    editar.textContent = 'Editar'
    editar.addEventListener('click', () => {
      preencherFormularioEdicao(tatuador).catch(alertarErro)
    })
    excluir.type = 'button'
    excluir.className = 'btn btn-sm btn-danger'
    excluir.textContent = 'Excluir'
    excluir.addEventListener('click', () => deletarTatuador(tatuador.idtatuador))
    acoes.append(editar, excluir)
    linha.append(acoes)
    corpo.append(linha)
  })
}
listarTatuadores().catch(alertarErro)

formTatuador.addEventListener('submit', async (e) => {
  e.preventDefault()

  try {
    await estilosCarregados

    const tatuador = {
      nometatuador: document.getElementById('nometatuador').value,
      cpf: document.getElementById('cpf').value,
      email: document.getElementById('email').value || null,
      telefone: document.getElementById('telefone').value || null,
      datacontratacao: new Date().toISOString().split('T')[0],
      idsenioridade: Number(document.getElementById('idsenioridade').value)
    }

    let idTatuador = formTatuador.dataset.idTatuador
    if (idTatuador) {
      await verificarResposta(await fetchAutenticado(`${API}/tatuadores/${idTatuador}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(tatuador)
      }))
    } else {
      const resposta = await verificarResposta(await fetchAutenticado(`${API}/tatuadores`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(tatuador)
      }))
      const dados = await resposta.json()
      idTatuador = dados.idtatuador
      if (!idTatuador) throw new Error('A API não retornou o ID do tatuador cadastrado.')
      formTatuador.dataset.idTatuador = idTatuador
      botaoSubmit.textContent = 'Salvar alteração'
      botaoSubmit.classList.remove('btn-primary')
      botaoSubmit.classList.add('btn-success')
    }

    const idsMarcados = Array.from(document.querySelectorAll('#lista-estilos input:checked'))
      .map(checkbox => Number(checkbox.value))

    await verificarResposta(await fetchAutenticado(`${API}/tatuadores/${idTatuador}/estilos`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idestilos: idsMarcados })
    }))

    limparFormulario()
    await listarTatuadores()
  } catch (erro) {
    alertarErro(erro)
  }
})

async function preencherFormularioEdicao(tatuador) {
  await estilosCarregados
  document.getElementById('nometatuador').value = tatuador.nometatuador
  document.getElementById('cpf').value = tatuador.cpf
  document.getElementById('email').value = tatuador.email || ''
  document.getElementById('telefone').value = tatuador.telefone || ''
  document.getElementById('idsenioridade').value = tatuador.idsenioridade
  formTatuador.dataset.idTatuador = tatuador.idtatuador

  document.querySelectorAll('#lista-estilos input').forEach(checkbox => {
    checkbox.checked = false
  })

  const resposta = await verificarResposta(
    await fetchAutenticado(`${API}/tatuadores/${tatuador.idtatuador}/estilos`)
  )
  const estilosDoTatuador = await resposta.json()
  estilosDoTatuador.forEach(estilo => {
    const checkbox = document.getElementById(`estilo-${estilo.idestilo}`)
    if (checkbox) checkbox.checked = true
  })

  botaoSubmit.textContent = 'Salvar alteração'
  botaoSubmit.classList.remove('btn-primary')
  botaoSubmit.classList.add('btn-success')
}

async function deletarTatuador(id) {
  if (!confirm('Tem certeza que deseja excluir este tatuador?')) return
  try {
    await verificarResposta(await fetchAutenticado(`${API}/tatuadores/${id}`, { method: 'DELETE' }))
    await listarTatuadores()
  } catch (erro) {
    alertarErro(erro)
  }
}
