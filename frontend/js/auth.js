class AuthRedirectError extends Error {}

function redirecionarParaLogin() {
  localStorage.removeItem('token')
  window.location.replace('login.html')
}

function protegerPagina() {
  if (!localStorage.getItem('token')) {
    redirecionarParaLogin()
    return false
  }
  return true
}

async function fetchAutenticado(url, opcoes = {}) {
  const token = localStorage.getItem('token')
  if (!token) {
    redirecionarParaLogin()
    throw new AuthRedirectError('Sessão encerrada.')
  }

  const headers = new Headers(opcoes.headers || {})
  headers.set('Authorization', `Bearer ${token}`)

  const resposta = await fetch(url, { ...opcoes, headers })
  if (resposta.status === 401) {
    redirecionarParaLogin()
    throw new AuthRedirectError('Sessão encerrada.')
  }

  return resposta
}

function sair() {
  redirecionarParaLogin()
}

function alertarErro(erro) {
  if (!(erro instanceof AuthRedirectError)) {
    alert(erro.message)
  }
}

window.addEventListener('unhandledrejection', (evento) => {
  if (evento.reason instanceof AuthRedirectError) {
    evento.preventDefault()
  }
})
