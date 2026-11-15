import { createContext } from 'react'

/** Set to 'h1' when a section is rendered as its own standalone route page. */
export const HeadingLevelContext = createContext<'h1' | 'h2'>('h2')
