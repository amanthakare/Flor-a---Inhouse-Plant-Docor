import type { Photo } from '../types'

/** All remote photography lives here. Source: Unsplash search listings (Unsplash License). */
const u = (id: string, alt: string, representative = false): Photo => ({ src: `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&q=70&w=1200`, alt, representative })

export const img = {
  whitePot: u('1592150621744-aca64f48394a', 'Green plant in a white ceramic pot'),
  shopWindow: u('1601985705806-5b9a71f6004f', 'Potted plants on wooden stools and shelves in a sunlit window'),
  paleePot: u('1604762524889-3e2fcc145683', 'Green plant in a white ceramic pot'),
  collection: u('1583753075968-1236ccb83c66', 'Collection of potted houseplants with a large monstera on a wooden stool'),
  vase: u('1567225557594-88d73e55f2cb', 'Snake plant in a vase'),
  leafy: u('1521334884684-d80222895322', 'Leafy green plant'),
  trio: u('1569350080887-dd38c27caad0', 'Three leafy green plants'),
  monstera: u('1614594975525-e45190c55d0b', 'Green plant in a white ceramic pot'),
  redGreen: u('1604762525950-13c07ecdab8b', 'Red and green leaves on a white background'),
  leaves: u('1604762511431-6280a12cb835', 'Green leaves on a white background'),
  ceramic: u('1600411833196-7c1f6b1a8b90', 'Green plant in a white ceramic pot'),
  jungleRoom: u('1701186598427-5eb8f1717d2a', 'Room filled with many potted plants'),
  whiteGreen: u('1604762525953-2c80447cc4a6', 'Green plant in a white pot'),
  woodPot: u('1582131503261-fca1d1c0589f', 'Green plant in a brown wooden pot'),
  bigWhite: u('1698659036245-35d318caeea5', 'Large green plant in a white pot'),
  snake: u('1599719840163-1cd5b7c1fabe', 'Snake plant in a white ceramic pot'),
  snake2: u('1613498717076-c0d2d82ecf2d', 'Snake plant in a white ceramic pot'),
  snakeBlocks: u('1740392961139-09a06ac8e98c', 'Two potted plants on wooden blocks in a room'),
  snakeTable: u('1600277952449-779af671cebd', 'Potted plant on a brown wooden table'),
  snakeRoom: u('1737043851462-be1020f20a9b', 'Living room with furniture and a potted plant'),
  spotted: u('1642004346232-7717892cec48', 'Close-up of a green plant with pale markings'),
  tabletop: u('1696508902086-2a82cdef9f48', 'Potted plant on a table'),
  tiled: u('1679411216531-d899cb6da3d9', 'Potted plant on a tiled floor'),
  pinkPot: u('1620127252536-03bdfcf6d5c3', 'Green plant in a pink pot'),
  fiddle: u('1763616310356-883d6931321a', 'Tall fiddle-leaf fig in a pot'),
  fiddleWhite: u('1545239705-1564e58b9e4a', 'Leafy plant in a white pot'),
  sunroom: u('1773847469674-189153e5e32d', 'Bright sunroom with plants and a dining table'),
  closeLeaf: u('1774918624346-99c97f175d05', 'Close-up of large green leaves'),
  dewLeaf: u('1580133318324-f2f76d987dd8', 'Green leaf with drops of water'),
  daylight: u('1531875985735-f135dac5f230', 'Leafy green plant in daylight'),
  lush: u('1782184580723-35ea28c76275', 'Lush leaves of a tropical houseplant'),
  wall: u('1453904300235-0f2f60b15b5d', 'Potted plant beside a wall'),
  shelves: u('1761375211973-86625f5c5cba', 'Books and plants arranged on shelves'),
  bigWindow: u('1721932547078-38a815bb6b17', 'Living room with furniture and a large window'),
  chairRoom: u('1721908406342-b216fb7a0d0f', 'Living room with a chair and a potted plant'),
  woodFloor: u('1638741280384-36839c90f329', 'Potted plant on a wooden floor'),
}
export const asRepresentative = (p: Photo): Photo => ({ ...p, representative: true })
