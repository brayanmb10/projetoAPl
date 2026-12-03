const API = 'http://127.0.0.1:8000'
const formLogin = document.getElementById('form-login')
const botaoLogin = document.getElementById('btn-login')
const mensagemLogin = document.getElementById('mensagem-login')

formLogin.addEventListener('submit', async (e) => {
  e.preventDefault()
  mensagemLogin.textContent = ''
  mensagemLogin.className = 'small mb-3'
  botaoLogin.disabled = true
  localStorage.removeItem('token')

  const dados = {
    email: document.getElementById('email').value,
    senha: document.getElementById('senha').value
  }

  try {
    const resposta = await fetch(`${API}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dados)
    })
    const resultado = await resposta.json()

    if (!resposta.ok) {
      throw new Error(resultado.erro || resultado.detail || 'Não foi possível entrar. Verifique seus dados.')
    }
    if (!resultado.access_token) {
      throw new Error('A resposta do servidor não trouxe um token de acesso.')
    }

    localStorage.setItem('token', resultado.access_token)
    window.location.href = 'dashboard.html'
  } catch (erro) {
    mensagemLogin.textContent = erro.message
    mensagemLogin.className = 'small mb-3 text-danger'
  } finally {
    botaoLogin.disabled = false
  }
})
