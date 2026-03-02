import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import App from '../App'

describe('UI smoke', () => {
  it('renders and shows title', () => {
    render(<App />)
    expect(screen.getByText('瓶子填色解谜')).toBeInTheDocument()
  })
})
