import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { ESTUDANTE, logarComo, PROFESSOR, renderizarApp, simularApi } from '../../testes/auxiliares'
import CabecalhoEstudante from './CabecalhoEstudante'

describe('Cabeçalho do estudante', () => {
  it('marca o link da página atual como ativo', async () => {
    logarComo(ESTUDANTE)
    renderizarApp('/materiais')

    const navegacao = await screen.findByRole('navigation', { name: 'Navegação principal' })
    expect(within(navegacao).getByRole('link', { name: 'Materiais' })).toHaveAttribute('aria-current', 'page')
  })

  it('no computador, o estudante conectado tem Histórico e Sair; o visitante não', async () => {
    logarComo(ESTUDANTE)
    const { unmount } = renderizarApp('/materiais')
    const navegacao = await screen.findByRole('navigation', { name: 'Navegação principal' })
    expect(within(navegacao).getByRole('link', { name: 'Histórico' })).toHaveAttribute('href', '/historico')
    expect(screen.getByRole('button', { name: 'Sair da conta' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Jogar agora' })).not.toBeInTheDocument()
    unmount()

    simularApi()
    renderizarApp('/materiais')
    const visitante = await screen.findByRole('navigation', { name: 'Navegação principal' })
    expect(within(visitante).queryByRole('link', { name: 'Histórico' })).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Jogar agora' })).toBeInTheDocument()
  })

  it('abre e fecha o menu mobile pelo botão e pela tecla Esc', async () => {
    const usuario = userEvent.setup()
    render(
      <MemoryRouter>
        <CabecalhoEstudante />
      </MemoryRouter>,
    )

    const botao = screen.getByRole('button', { name: 'Abrir menu' })
    expect(botao).toHaveAttribute('aria-expanded', 'false')

    await usuario.click(botao)
    expect(screen.getByRole('link', { name: 'Digitar PIN' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Fechar menu' })).toHaveAttribute('aria-expanded', 'true')

    await usuario.keyboard('{Escape}')
    expect(screen.queryByRole('link', { name: 'Digitar PIN' })).not.toBeInTheDocument()
  })

  it('só mostra "Sair da conta" quando há ação de sair', async () => {
    const usuario = userEvent.setup()
    const aoSair = vi.fn()
    render(
      <MemoryRouter>
        <CabecalhoEstudante aoSair={aoSair} />
      </MemoryRouter>,
    )

    await usuario.click(screen.getByRole('button', { name: 'Abrir menu' }))
    const menu = document.getElementById('menu-estudante')
    await usuario.click(within(menu).getByRole('button', { name: 'Sair da conta' }))

    expect(aoSair).toHaveBeenCalledOnce()
  })
})

describe('Rotas', () => {
  it('a raiz abre a página do projeto', () => {
    simularApi()
    renderizarApp('/')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Aprender pode ser a melhor jogada')
  })

  it('manda quem não está logado para a tela de entrar', () => {
    simularApi()
    renderizarApp('/historico')
    expect(screen.getAllByRole('heading', { name: 'Entrar na conta' }).length).toBeGreaterThan(0)
  })

  it('mostra a barra inferior apenas nas telas do estudante logado', async () => {
    logarComo(ESTUDANTE)
    const { unmount } = renderizarApp('/historico')
    expect(await screen.findByRole('navigation', { name: 'Navegação do estudante' })).toBeInTheDocument()
    unmount()

    simularApi()
    renderizarApp('/criar-conta')
    expect(screen.queryByRole('navigation', { name: 'Navegação do estudante' })).not.toBeInTheDocument()
  })

  it('a barra inferior continua na tela de digitar o PIN, com "Jogar" ativo', async () => {
    logarComo(ESTUDANTE)
    const { unmount } = renderizarApp('/entrar-pin')
    const barra = await screen.findByRole('navigation', { name: 'Navegação do estudante' })
    expect(within(barra).getByRole('link', { name: 'Jogar' })).toHaveAttribute('aria-current', 'page')
    unmount()

    simularApi()
    renderizarApp('/entrar-pin')
    expect(await screen.findByRole('heading', { name: 'Entre no jogo. Digite o PIN.' })).toBeInTheDocument()
    expect(screen.queryByRole('navigation', { name: 'Navegação do estudante' })).not.toBeInTheDocument()
  })
})

describe('Painel do professor', () => {
  it('não deixa estudante entrar no painel', async () => {
    logarComo(ESTUDANTE)
    renderizarApp('/adm')
    expect(await screen.findByRole('heading', { name: 'Entre no jogo. Digite o PIN.' })).toBeInTheDocument()
  })

  it('destaca só o Dashboard na raiz do painel e mostra o professor', async () => {
    logarComo(PROFESSOR)
    renderizarApp('/adm')

    const menu = await screen.findByRole('complementary', { name: 'Menu do painel administrativo' })
    expect(within(menu).getByRole('link', { name: 'Dashboard' })).toHaveAttribute('aria-current', 'page')
    expect(within(menu).getByRole('link', { name: 'Perguntas' })).not.toHaveAttribute('aria-current')
    expect(screen.getByText('Prof. Állex Thierry')).toBeInTheDocument()
  })

  it('abre o menu lateral no mobile e fecha ao navegar', async () => {
    const usuario = userEvent.setup()
    logarComo(PROFESSOR, {
      'GET /perguntas/': [200, { count: 0, results: [] }],
      'GET /categorias/': [200, []],
    })
    renderizarApp('/adm')

    await usuario.click(await screen.findByRole('button', { name: 'Abrir menu' }))
    expect(screen.getByRole('button', { name: 'Fechar menu' })).toBeInTheDocument()

    const menu = screen.getByRole('complementary', { name: 'Menu do painel administrativo' })
    await usuario.click(within(menu).getByRole('link', { name: 'Perguntas' }))
    expect(screen.queryByRole('button', { name: 'Fechar menu' })).not.toBeInTheDocument()
    expect(await screen.findByRole('heading', { name: 'Banco de Perguntas' })).toBeInTheDocument()
  })

  it('mostra a barra inferior do painel com o item da página atual', async () => {
    logarComo(PROFESSOR, {
      'GET /perguntas/': [200, { count: 0, results: [] }],
      'GET /categorias/': [200, []],
    })
    renderizarApp('/adm/perguntas')

    const barra = await screen.findByRole('navigation', { name: 'Navegação do painel' })
    expect(within(barra).getByRole('link', { name: 'Perguntas' })).toHaveAttribute('aria-current', 'page')
    expect(within(barra).getByRole('link', { name: 'Dashboard' })).not.toHaveAttribute('aria-current')
  })

  it('sair do painel encerra a sessão e volta para a tela de entrar do professor', async () => {
    const usuario = userEvent.setup()
    const chamadas = logarComo(PROFESSOR)
    renderizarApp('/adm')

    await usuario.click(await screen.findByRole('button', { name: 'Sair' }))

    expect(await screen.findAllByRole('heading', { name: 'Entrar no painel' })).not.toHaveLength(0)
    expect(chamadas.some((c) => c.caminho === '/auth/sair/' && c.corpo.refresh === 'token-renovacao')).toBe(true)
    expect(sessionStorage.getItem('sabia.tokens')).toBeNull()
  })
})
