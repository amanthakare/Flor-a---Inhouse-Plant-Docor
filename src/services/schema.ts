import { z } from 'zod'
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/)
const days = z.number().int().min(0).max(3650)
export const myPlantSchema = z.object({
  id: z.string(), slug: z.string(), nickname: z.string().min(1), adopted: date,
  light: z.enum(['low', 'medium', 'bright']), health: z.enum(['thriving', 'steady', 'struggling']),
  every: z.object({ water: days, fertilize: days, repot: days }),
  last: z.object({ water: date.optional(), fertilize: date.optional(), repot: date.optional() }),
  notes: z.string(), log: z.array(z.object({ id: z.string(), date, text: z.string() })),
})
export const journalSchema = z.object({ id: z.string(), date, plantId: z.string(), type: z.enum(['growth', 'note', 'observation', 'milestone']), title: z.string(), text: z.string(), heightCm: z.number().optional(), photo: z.string().startsWith('data:image/').optional() })
export const itemSchema = z.object({ id: z.string(), slug: z.string(), x: z.number(), y: z.number(), size: z.enum(['small', 'medium', 'large']), pot: z.enum(['terracotta', 'ceramic', 'stone', 'basket', 'charcoal']) })
export const designSchema = z.object({ id: z.string(), name: z.string(), room: z.string(), theme: z.string(), items: z.array(itemSchema), photo: z.string().startsWith('data:image/').optional(), saved: date })
export type MyPlant = z.infer<typeof myPlantSchema>
export type JournalEntry = z.infer<typeof journalSchema>
export type DesignItem = z.infer<typeof itemSchema>
export type Design = z.infer<typeof designSchema>
