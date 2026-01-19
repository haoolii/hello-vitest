import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
// import userEvent from '@testing-library/user-event'
import App from './App'

vi.mock('./components', () => ({
    ConfigWrapper: ({ children }: any) => <div>{children}</div>,
    AuthWrapper: ({ children }: any) => <div>{children}</div>,
    PermissionWrapper: ({ children }: any) => <div>{children}</div>,
    Dashboard: () => <div>Vite + React</div>
}))

describe('App', () => {
    it('renders Vite + React heading', () => {
        render(<App />)
        expect(screen.getByText('Vite + React')).toBeInTheDocument()
    })

    // it('increments count when button is clicked', async () => {
    //     const user = userEvent.setup()
    //     render(<App />)

    //     const button = screen.getByRole('button', { name: /count is 0/i })
    //     await user.click(button)

    //     expect(screen.getByRole('button', { name: /count is 1/i })).toBeInTheDocument()
    // })
})
