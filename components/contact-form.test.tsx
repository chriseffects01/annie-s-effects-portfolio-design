import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ContactForm } from './contact-form'

afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
})

async function fillContactForm(user: ReturnType<typeof userEvent.setup>, email = 'alex@example.com') {
  await user.type(screen.getByLabelText(/^Full name/), 'Alex Morgan')
  await user.type(screen.getByLabelText(/^Email address/), email)
  await user.type(screen.getByLabelText(/^Subject/), 'A project inquiry')
  await user.type(screen.getByLabelText(/^Message/), 'I would love to talk about a project.')
}

describe('ContactForm', () => {
  it('requires all fields and rejects an invalid email before submitting', async () => {
    const user = userEvent.setup()
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    render(<ContactForm />)

    expect(screen.getByLabelText(/^Full name/)).toBeRequired()
    expect(screen.getByLabelText(/^Email address/)).toHaveAttribute('type', 'email')
    await fillContactForm(user, 'not-an-email')
    await user.click(screen.getByRole('button', { name: 'Send Message' }))

    expect(fetchMock).not.toHaveBeenCalled()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('shows loading, prevents duplicate submission, and reports success', async () => {
    const user = userEvent.setup()
    let resolveFetch: ((response: Response) => void) | undefined
    const fetchMock = vi.fn(() => new Promise<Response>((resolve) => { resolveFetch = resolve }))
    vi.stubGlobal('fetch', fetchMock)
    render(<ContactForm />)
    await fillContactForm(user)
    await user.click(screen.getByRole('button', { name: 'Send Message' }))
    expect(screen.getByRole('dialog')).toHaveTextContent("You're about to send this message to Annie.")
    expect(fetchMock).not.toHaveBeenCalled()
    await user.click(screen.getByRole('button', { name: 'Confirm and Send' }))

    const sendingButton = screen.getByRole('button', { name: /Sending/ })
    expect(sendingButton).toBeDisabled()
    expect(fetchMock).toHaveBeenCalledOnce()

    await act(async () => {
      resolveFetch?.(new Response(JSON.stringify({ success: true, data: { message: 'Thank you for reaching out.' } }), {
        status: 201,
        headers: { 'Content-Type': 'application/json' },
      }))
    })

    expect(await screen.findByRole('status')).toHaveTextContent('Your message has been received')
    expect(screen.getByLabelText(/^Full name/)).toHaveValue('')
    expect(fetchMock).toHaveBeenCalledWith('/api/backend/api/contact', expect.objectContaining({
      method: 'POST',
      body: expect.stringContaining('"name":"Alex Morgan"'),
    }))
  })

  it('does not send when the visitor cancels confirmation', async () => {
    const user = userEvent.setup()
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    render(<ContactForm />)
    await fillContactForm(user)
    await user.click(screen.getByRole('button', { name: 'Send Message' }))

    await user.click(screen.getByRole('button', { name: 'Cancel' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('displays the server error without claiming the message was sent', async () => {
    const user = userEvent.setup()
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify({
      success: false,
      error: { code: 'PERSISTENCE_NOT_CONFIGURED', message: 'Message storage is not configured yet.' },
    }), {
      status: 503,
      headers: { 'Content-Type': 'application/json' },
    })))
    render(<ContactForm />)
    await fillContactForm(user)
    await user.click(screen.getByRole('button', { name: 'Send Message' }))
    await user.click(screen.getByRole('button', { name: 'Confirm and Send' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Message storage is not configured yet.')
    expect(screen.getByLabelText(/^Full name/)).toHaveValue('Alex Morgan')
  })
})
