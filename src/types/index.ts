export type Light = 'low' | 'medium' | 'bright'
export type Difficulty = 'easy' | 'moderate' | 'expert'
export type Humidity = 'low' | 'medium' | 'high'
export type Size = 'small' | 'medium' | 'large'
export type Form = 'broad' | 'upright' | 'trailing' | 'palm' | 'rosette' | 'bloom' | 'fern'
export type Category = 'low-light' | 'easy-care' | 'air-purifying' | 'hanging' | 'statement' | 'pet-friendly' | 'flowering' | 'bedroom' | 'office' | 'balcony' | 'succulent' | 'foliage'
export type RoomId = 'living-room' | 'bedroom' | 'balcony' | 'kitchen' | 'bathroom' | 'home-office' | 'entrance' | 'dining' | 'staircase' | 'window-corner'

export interface Photo { src: string; alt: string; representative?: boolean }
export interface Plant {
  slug: string; name: string; scientific: string; photo: Photo; description: string
  difficulty: Difficulty; light: Light[]; waterDays: number; humidity: Humidity; heightCm: number
  size: Size; placement: string; petSafe: boolean; styling: string; care: string[]
  categories: Category[]; form: Form
}
export interface Space {
  id: RoomId; name: string; photo: Photo; intro: string; plants: string[]
  placement: string; planters: string; floor: string; tabletop: string; hanging: string
  shelf: string; corner: string; lighting: string; furniture: string; palette: string[]
}
export interface Theme { id: string; name: string; mood: string; description: string; palette: string[]; planters: string; materials: string; plants: string[]; photo: Photo }
export interface Inspiration { id: string; title: string; category: string; photo: Photo; note: string; plants: string[]; ratio: 'tall' | 'square' | 'wide' }
export interface Collection { id: string; title: string; kicker: string; photo: Photo; description: string; styling: string; plants: string[] }
