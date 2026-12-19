import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Link, MemoryRouter, Route, Routes, useNavigate } from 'react-router-dom'
import { RolarParaOTopo } from './App'

function Voltar() {
  const navegar = useNavigate()
  return (
    <button type="button" onClick={() => navegar(-1)}>
      Voltar
    </button>
  )
}

describe('RolarParaOTopo', () => {
  it('leva ao topo ao trocar de página, mas não ao voltar nem em link com âncora', async () => {
    const usuario = userEvent.setup()
    const rolar = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
    render(
      <MemoryRouter initialEntries={['/']}>
        <RolarParaOTopo />
        <Routes>
          <Route path="/" element={<Link to="/como-funciona">Como funciona</Link>} />
          <Route
            path="/como-funciona"
            element={
              <>
                <Voltar />
                <Link to="/como-funciona#duvidas">Dúvidas</Link>
              </>
            }
          />
        </Routes>
      </MemoryRouter>,
    )
    rolar.mockClear()

    await usuario.click(screen.getByRole('link', { name: 'Como funciona' }))
    expect(rolar).toHaveBeenCalledWith(0, 0)

    rolar.mockClear()
    await usuario.click(screen.getByRole('link', { name: 'Dúvidas' }))
    expect(rolar).not.toHaveBeenCalled()

    await usuario.click(screen.getByRole('button', { name: 'Voltar' }))
    expect(rolar).not.toHaveBeenCalled()
  })
})
