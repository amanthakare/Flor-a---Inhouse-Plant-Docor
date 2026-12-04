import type { MyPlant } from '../services/schema'
import { addDays, daysBetween } from './dates'

export type TaskKind = 'water' | 'fertilize' | 'repot'
export interface Task { plantId: string; plantName: string; kind: TaskKind; due: string; inDays: number }
export const taskLabel: Record<TaskKind, string> = { water: 'Water', fertilize: 'Fertilize', repot: 'Repot' }

export function tasksFor(p: MyPlant, today: string): Task[] {
  return (['water', 'fertilize', 'repot'] as const).flatMap((kind) => {
    const every = p.every[kind]
    if (!every) return []
    const due = addDays(p.last[kind] ?? p.adopted, every)
    return [{ plantId: p.id, plantName: p.nickname, kind, due, inDays: daysBetween(today, due) }]
  })
}
export const allTasks = (list: MyPlant[], today: string) => list.flatMap((p) => tasksFor(p, today)).sort((a, b) => a.due.localeCompare(b.due))
export function completeTask(p: MyPlant, kind: TaskKind, today: string, logId: string): MyPlant {
  return { ...p, last: { ...p.last, [kind]: today }, log: [{ id: logId, date: today, text: `${taskLabel[kind]} completed` }, ...p.log] }
}
