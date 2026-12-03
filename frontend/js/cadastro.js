const API = 'http://127.0.0.1:8000'
const formCadastro = document.getElementById('form-cadastro')
const botaoCadastrar = document.getElementById('btn-cadastrar')
const mensagemCadastro = document.getElementById('mensagem-cadastro')

formCadastro.addEventListener('submit', async (e) => {
  e.preventDefault()
  mensagemCadastro.textContent = ''
  botaoCadastrar.disabled = true

  const usuario = {
    nome: document.getElementById('nome').value,
    email: document.getElementById('email').value,
    senha: document.getElementById('senha').value
  }

  try {
    const resposta = await fetch(`${API}/usuarios`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(usuario)
    })
    const resultado = await resposta.json()

    if (!resposta.ok) {
      throw new Error(resultado.detail || resultado.erro || 'Não foi possível concluir o cadastro.')
    }

    alert('Cadastro feito com sucesso!')
    window.location.href = 'index.html'
  } catch (erro) {
    mensagemCadastro.textContent = erro.message
    mensagemCadastro.className = 'small mb-3 text-danger'
  } finally {
    botaoCadastrar.disabled = false
  }
})
