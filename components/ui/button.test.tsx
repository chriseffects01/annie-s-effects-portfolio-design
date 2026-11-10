import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Button } from './button'

describe('Button', () => {
  it('renders the selected variant and forwards click events', () => {
    const onClick = vi.fn()
    render(<Button variant="outline" onClick={onClick}>Save changes</Button>)

    const button = screen.getByRole('button', { name: 'Save changes' })
    expect(button).toHaveClass('border-border')
    fireEvent.click(button)
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('prevents interaction when disabled', () => {
    const onClick = vi.fn()
    render(<Button disabled onClick={onClick}>Unavailable</Button>)

    const button = screen.getByRole('button', { name: 'Unavailable' })
    expect(button).toBeDisabled()
    fireEvent.click(button)
    expect(onClick).not.toHaveBeenCalled()
  })
})
