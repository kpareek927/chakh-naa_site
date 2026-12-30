/**
 * Every picture on the site, by name. The list itself is `register.json`, so the picture tool can read it too.
 * `standIn` says what a picture is holding the place of; null means it is final. `npm run pictures -- --stand-ins`
 * prints the stand-ins still in use. Nothing on that list should go live without a decision.
 */
import register from './register.json'
import manifest from './manifest.generated.json'

export type PieceName = keyof typeof register
export type PictureEntry = { kind: 'drawing' | 'real'; standIn: string | null }
/** `mark` is part of the name of every file the piece was cut to: see files.mts. */
export type PieceGeometry = { w: number; h: number; ox: number; oy: number; widths: number[]; mark: string }

export const REGISTER: Record<PieceName, PictureEntry> = register as Record<PieceName, PictureEntry>
export const GEOMETRY: Record<PieceName, PieceGeometry> = manifest
