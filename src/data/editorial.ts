import type { Collection, Inspiration, Photo } from '../types'
import { img } from './images'

const i = (id: string, title: string, category: string, photo: Photo, ratio: Inspiration['ratio'], plants: string, note: string): Inspiration => ({ id, title, category, photo, ratio, note, plants: plants.split(' ') })
export const inspirations: Inspiration[] = [
  i('canopy', 'The living canopy', 'Indoor jungle', img.jungleRoom, 'tall', 'monstera-deliciosa areca-palm golden-pothos', 'Fill three heights: floor, table and ceiling.'),
  i('window-garden', 'A window full of pots', 'Balcony transformations', img.shopWindow, 'wide', 'aloe-vera jade-plant echeveria', 'Timber stools turn a bright edge into a tiered garden.'),
  i('library', 'Books and leaves', 'Plant shelves', img.shelves, 'square', 'golden-pothos peperomia-obtusifolia haworthia', 'Leave a third of each shelf empty.'),
  i('trail', 'Soft cascades', 'Hanging arrangements', img.trio, 'tall', 'heartleaf-philodendron spider-plant boston-fern', 'Stagger hanging heights by at least 20 cm.'),
  i('one-leaf', 'The single statement', 'Minimalist corners', img.wall, 'tall', 'snake-plant rubber-plant', 'A bare wall is part of the composition.'),
  i('ceramics', 'White on white', 'Creative planters', img.whiteGreen, 'square', 'zz-plant peperomia-obtusifolia', 'Vary glaze texture rather than colour.'),
  i('blocks', 'Plinths and blocks', 'Creative planters', img.snakeBlocks, 'wide', 'snake-plant haworthia', 'Raise small plants on timber blocks.'),
  i('lounge', 'A chair among greens', 'Living room greenery', img.chairRoom, 'wide', 'monstera-deliciosa parlor-palm', 'Let one leaf overlap the chair line.'),
  i('daylight-lounge', 'Daylight lounge', 'Living room greenery', img.bigWindow, 'square', 'fiddle-leaf-fig areca-palm', 'Place height beside the glass, not in front of it.'),
  i('study', 'Desk companions', 'Office styling', img.snakeTable, 'tall', 'zz-plant haworthia peperomia-obtusifolia', 'Keep the plant outside your mouse arm’s reach.'),
  i('sunroom', 'Dining in the light', 'Office styling', img.sunroom, 'wide', 'rubber-plant phalaenopsis-orchid', 'A long table doubles as a bright workspace.'),
  i('studio', 'Small flat, big green', 'Small apartment ideas', img.collection, 'tall', 'golden-pothos monstera-deliciosa snake-plant', 'Use a stool to buy vertical space.'),
  i('tile', 'Colour underfoot', 'Small apartment ideas', img.tiled, 'square', 'parlor-palm spider-plant', 'One floor pot defines an entry zone.'),
  i('blush', 'A blush accent', 'Minimalist corners', img.pinkPot, 'square', 'peperomia-obtusifolia african-violet', 'Repeat the pot colour once elsewhere in the room.'),
]

const c = (id: string, title: string, kicker: string, photo: Photo, plants: string, description: string, styling: string): Collection => ({ id, title, kicker, photo, description, styling, plants: plants.split(' ') })
export const collections: Collection[] = [
  c('small-apartments', 'Plants for Small Apartments', 'Compact living', img.collection, 'peperomia-obtusifolia haworthia golden-pothos spider-plant', 'Compact and trailing plants that use height instead of floor.', 'Work upward: sill, shelf, then ceiling hook.'),
  c('beginners', 'Beginner-Friendly Plants', 'First leaves', img.snake, 'snake-plant zz-plant golden-pothos spider-plant jade-plant', 'Resilient companions that forgive a missed watering.', 'Start with three shapes: upright, trailing and rounded.'),
  c('low-light', 'Plants for Low-Light Homes', 'Shade lovers', img.woodPot, 'zz-plant snake-plant parlor-palm heartleaf-philodendron peace-lily', 'Greenery for north rooms and shaded flats.', 'Use pale pots and a mirror to lift dim corners.'),
  c('balconies', 'Beautiful Balcony Plants', 'Open air', img.shopWindow, 'bird-of-paradise aloe-vera echeveria jade-plant english-ivy', 'Sun and breeze tolerant choices for outdoor rooms.', 'Keep one terracotta family and vary the heights.'),
  c('modern', 'Plants for Modern Interiors', 'Architecture', img.fiddle, 'fiddle-leaf-fig monstera-deliciosa rubber-plant snake-plant', 'Strong silhouettes for clean-lined rooms.', 'One large specimen per sightline.'),
  c('workspaces', 'Plants for Workspaces', 'Focus', img.shelves, 'zz-plant haworthia peperomia-obtusifolia rubber-plant', 'Tidy, low-maintenance plants for desks and studios.', 'Frame the screen with one low and one tall.'),
  c('bedrooms', 'Peaceful Bedroom Plants', 'Rest', img.wall, 'snake-plant peace-lily parlor-palm heartleaf-philodendron', 'Soft forms for a calm room.', 'Limit the palette to white, sage and timber.'),
  c('tropical', 'Tropical Indoor Gardens', 'Humidity', img.lush, 'monstera-deliciosa areca-palm calathea-orbifolia boston-fern anthurium', 'Layered foliage for warm, humid rooms.', 'Group closely so plants share moisture.'),
]

export const seasons = {
  spring: { label: 'Spring', headline: 'Repot, refresh, begin again', style: 'Add fresh blooms and lighter linens.', tasks: ['Repot rootbound plants.', 'Resume monthly feeding.', 'Take pothos and philodendron cuttings.'], plants: ['phalaenopsis-orchid', 'anthurium', 'golden-pothos'] },
  summer: { label: 'Summer', headline: 'Shade, water and abundance', style: 'Layer big leaves and open the balcony.', tasks: ['Check soil more often.', 'Shield leaves from harsh afternoon sun.', 'Inspect for pests weekly.'], plants: ['bird-of-paradise', 'areca-palm', 'aloe-vera'] },
  autumn: { label: 'Autumn', headline: 'Warm tones, slower growth', style: 'Bring in terracotta and amber lamplight.', tasks: ['Reduce feeding.', 'Move balcony tender plants inside.', 'Clean leaves and windows.'], plants: ['rubber-plant', 'jade-plant', 'calathea-orbifolia'] },
  winter: { label: 'Winter', headline: 'Rest, light and gentle care', style: 'Cluster plants near light and add wool textures.', tasks: ['Water less often.', 'Keep leaves off cold glass and away from heaters.', 'Pause fertilizer for most plants.'], plants: ['zz-plant', 'snake-plant', 'peace-lily'] },
}
/** Meteorological seasons; southern hemisphere is offset by six months. */
export function seasonFor(date: Date, southern = false): keyof typeof seasons {
  const m = (date.getMonth() + (southern ? 6 : 0)) % 12
  return m < 2 || m === 11 ? 'winter' : m < 5 ? 'spring' : m < 8 ? 'summer' : 'autumn'
}
export const problems = [
  ['Yellow lower leaves', 'Usually too much water. Let the soil dry further and check drainage holes.'],
  ['Brown crispy tips', 'Dry air, irregular watering or mineral build-up. Water evenly and flush the pot.'],
  ['Drooping', 'Feel the soil. Dry means water thoroughly; wet means wait and check roots for rot.'],
  ['Leggy, pale growth', 'Not enough light. Move closer to a window gradually.'],
  ['Tiny flies around soil', 'Fungus gnats. Dry the top layer and use sticky traps.'],
  ['Webbing or speckles', 'Likely spider mites. Isolate, rinse leaves and treat with insecticidal soap.'],
]
