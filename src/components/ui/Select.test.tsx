import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import Select, { type SelectOption } from './Select'

type Fruit = 'apple' | 'banana' | 'cherry' | 'date'

const OPTIONS: SelectOption<Fruit>[] = [
  { value: 'apple', label: 'Apple' },
  { value: 'banana', label: 'Banana' },
  { value: 'cherry', label: 'Cherry' },
  { value: 'date', label: 'Date' },
]

/** Controlled host, as every caller in the app uses the Select. */
function Harness({ initial, onChange }: { initial: Fruit; onChange: (value: Fruit) => void }) {
  const [value, setValue] = useState<Fruit>(initial)
  return (
    <>
      <label htmlFor="fruit">Fruit</label>
      <Select
        id="fruit"
        value={value}
        options={OPTIONS}
        onChange={(next) => {
          setValue(next)
          onChange(next)
        }}
      />
      <button type="button">Outside</button>
    </>
  )
}

function setup(initial: Fruit = 'banana') {
  const onChange = vi.fn()
  const user = userEvent.setup()
  render(<Harness initial={initial} onChange={onChange} />)
  const trigger = screen.getByRole('combobox', { name: 'Fruit' })
  return { user, onChange, trigger }
}

const labelOf = (value: Fruit) => OPTIONS.find((option) => option.value === value)!.label
const activeOption = (trigger: HTMLElement) => {
  const id = trigger.getAttribute('aria-activedescendant')
  return id ? document.getElementById(id) : null
}

describe('Select', () => {
  it('shows the label of the current value on a closed trigger associated with its <label>', () => {
    const initial: Fruit = 'cherry'
    const { trigger } = setup(initial)

    expect(trigger).toHaveTextContent(labelOf(initial))
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(trigger).not.toHaveAttribute('aria-activedescendant')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('opens on click with every option and marks only the current value as selected', async () => {
    const initial: Fruit = 'banana'
    const { user, trigger } = setup(initial)

    await user.click(trigger)

    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    const options = screen.getAllByRole('option')
    expect(options.map((option) => option.textContent)).toEqual(OPTIONS.map((option) => option.label))
    const selected = options.filter((option) => option.getAttribute('aria-selected') === 'true')
    expect(selected).toHaveLength(1)
    expect(selected[0]).toHaveTextContent(labelOf(initial))
    // The highlighted option starts on the selected one
    expect(activeOption(trigger)).toBe(selected[0])
  })

  it('selects an option with the pointer, reports the new value and closes', async () => {
    const { user, onChange, trigger } = setup('apple')
    const target = OPTIONS[2]

    await user.click(trigger)
    await user.click(screen.getByRole('option', { name: target.label }))

    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenCalledWith(target.value)
    expect(trigger).toHaveTextContent(target.label)
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
  })

  it('does not report a change when the already selected option is chosen again', async () => {
    const initial: Fruit = 'date'
    const { user, onChange, trigger } = setup(initial)

    await user.click(trigger)
    await user.click(screen.getByRole('option', { name: labelOf(initial) }))

    expect(onChange).not.toHaveBeenCalled()
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
  })

  it.each(['{ArrowDown}', '{ArrowUp}', '{Enter}', ' '])('opens from the keyboard with %s', async (key) => {
    const { user, onChange, trigger } = setup()

    trigger.focus()
    await user.keyboard(key)

    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    expect(onChange).not.toHaveBeenCalled()
  })

  it('moves the highlight with ArrowDown/ArrowUp, clamping at both ends', async () => {
    const { user, trigger } = setup('apple')
    trigger.focus()
    await user.keyboard('{ArrowDown}') // open on the selected (first) option

    await user.keyboard('{ArrowUp}')
    expect(activeOption(trigger)).toHaveTextContent(OPTIONS[0].label)

    await user.keyboard('{ArrowDown}{ArrowDown}')
    expect(activeOption(trigger)).toHaveTextContent(OPTIONS[2].label)

    for (let i = 0; i < OPTIONS.length + 2; i++) await user.keyboard('{ArrowDown}')
    expect(activeOption(trigger)).toHaveTextContent(OPTIONS[OPTIONS.length - 1].label)
  })

  it('jumps to the first and last option with Home and End', async () => {
    const { user, trigger } = setup('banana')
    trigger.focus()
    await user.keyboard('{Enter}')

    await user.keyboard('{End}')
    expect(activeOption(trigger)).toHaveTextContent(OPTIONS[OPTIONS.length - 1].label)

    await user.keyboard('{Home}')
    expect(activeOption(trigger)).toHaveTextContent(OPTIONS[0].label)
  })

  it.each([
    ['Enter', '{Enter}'],
    ['Space', ' '],
  ])('selects the highlighted option with %s', async (_name, key) => {
    const initial: Fruit = 'apple'
    const { user, onChange, trigger } = setup(initial)
    const initialIndex = OPTIONS.findIndex((option) => option.value === initial)
    const expected = OPTIONS[initialIndex + 1]

    trigger.focus()
    await user.keyboard('{ArrowDown}') // open
    await user.keyboard('{ArrowDown}') // highlight next
    await user.keyboard(key)

    expect(onChange).toHaveBeenCalledWith(expected.value)
    expect(trigger).toHaveTextContent(expected.label)
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
  })

  it('closes with Escape without changing the value', async () => {
    const initial: Fruit = 'cherry'
    const { user, onChange, trigger } = setup(initial)
    trigger.focus()
    await user.keyboard('{Enter}{ArrowDown}{Escape}')

    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(onChange).not.toHaveBeenCalled()
    expect(trigger).toHaveTextContent(labelOf(initial))
  })

  it('closes with Tab and lets focus move on', async () => {
    const { user, onChange, trigger } = setup()
    trigger.focus()
    await user.keyboard('{Enter}')
    await user.tab()

    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(screen.getByRole('button', { name: 'Outside' })).toHaveFocus()
    expect(onChange).not.toHaveBeenCalled()
  })

  it('closes when clicking outside and on a second click of the trigger', async () => {
    const { user, trigger } = setup()

    await user.click(trigger)
    await user.click(screen.getByRole('button', { name: 'Outside' }))
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    await waitFor(() => expect(screen.queryByRole('listbox')).not.toBeInTheDocument())

    await user.click(trigger)
    await user.click(trigger)
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
  })

  it('reopens highlighting the currently selected option, not the last highlighted one', async () => {
    const initial: Fruit = 'banana'
    const { user, trigger } = setup(initial)
    trigger.focus()
    await user.keyboard('{Enter}{End}{Escape}')
    await user.keyboard('{Enter}')

    expect(activeOption(trigger)).toHaveTextContent(labelOf(initial))
  })

  it('falls back to the first option label when the value is not among the options', () => {
    render(<Select value={'unknown' as Fruit} options={OPTIONS} onChange={vi.fn()} />)

    expect(screen.getByRole('combobox')).toHaveTextContent(OPTIONS[0].label)
  })

  it('cannot be opened or changed while disabled', async () => {
    const onChange = vi.fn()
    const user = userEvent.setup()
    render(<Select value="apple" options={OPTIONS} onChange={onChange} disabled />)
    const trigger = screen.getByRole('combobox')

    expect(trigger).toBeDisabled()
    await user.click(trigger)
    await user.keyboard('{ArrowDown}{Enter}')

    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(onChange).not.toHaveBeenCalled()
  })
})
