import { act, type ReactNode } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import PetCard from '@/components/PetCard'
import type { Pet } from '@/types'

let container: HTMLDivElement
let root: Root

function render(element: ReactNode) {
  act(() => root.render(element))
}

const thor: Pet = {
  id: 'pet-1',
  name: 'Thor',
  type: 'Cachorro',
  breed: 'SRD',
  age: '4',
  weight: '12',
  vaccine: '',
  icon: '🐾',
  description: '',
  photoUrl: '',
}

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  container = document.body.appendChild(document.createElement('div'))
  root = createRoot(container)
})

afterEach(() => {
  act(() => root.unmount())
  container.remove()
})

describe('PetCard', { tags: ['RF-02'] }, () => {
  test('mostra a foto quando há photoUrl', () => {
    render(<PetCard pet={{ ...thor, photoUrl: 'https://photos.test/thor.jpg' }} />)

    const img = container.querySelector('img')
    expect(img?.getAttribute('alt')).toBe('Foto de Thor')
    expect(img?.getAttribute('src')).toBe('https://photos.test/thor.jpg')
    expect(container.textContent).not.toContain('🐶')
  })

  test('mostra o emoji sem foto', () => {
    render(<PetCard pet={thor} />)

    expect(container.querySelector('img')).toBeNull()
    expect(container.textContent).toContain('🐶')
  })
})
