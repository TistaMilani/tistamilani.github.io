/**
 * Custom page components, used by `page: '<key>'` in tree.ts.
 * Pages without a component are drawn from their `intro` and `sections`.
 */
import type { ComponentType } from 'react'
import MainPage from '../../components/main-page'

export const pages: Record<string, ComponentType> = {
  home: MainPage,
}
