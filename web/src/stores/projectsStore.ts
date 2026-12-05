import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { createProject as buildProject, duplicateProject as buildCopy } from '../projects/factory'
import type { EditorMeta, Project } from '../projects/types'
import type { LayoutDocument } from '../schema/layout'
import { normalizeProjectName } from '../lib/validation'

interface ProjectsState {
  projects: Project[]
  createProject: (rawName: string, templateId: string) => Project | null
  duplicateProject: (id: string) => Project | null
  deleteProject: (id: string) => boolean
  renameProject: (id: string, rawName: string) => boolean
  markOpened: (id: string) => void
  clearAll: () => void
  saveEditor: (id: string, document: LayoutDocument, editor: EditorMeta) => void
}

export const useProjectsStore = create<ProjectsState>()(
  persist(
    (set, get) => ({
      projects: [],

      createProject: (rawName, templateId) => {
        const name = normalizeProjectName(rawName)
        if (!name) return null
        const project = buildProject(name, templateId, Date.now())
        set({ projects: [project, ...get().projects] })
        return project
      },

      duplicateProject: (id) => {
        const source = get().projects.find((p) => p.id === id)
        if (!source) return null
        const copy = buildCopy(source, Date.now())
        set({ projects: [copy, ...get().projects] })
        return copy
      },

      deleteProject: (id) => {
        const before = get().projects
        const after = before.filter((p) => p.id !== id)
        if (after.length === before.length) return false
        set({ projects: after })
        return true
      },

      renameProject: (id, rawName) => {
        const name = normalizeProjectName(rawName)
        if (!name) return false
        if (!get().projects.some((p) => p.id === id)) return false
        const now = Date.now()
        set({
          projects: get().projects.map((p) => (p.id === id ? { ...p, name, updatedAt: now } : p)),
        })
        return true
      },

      markOpened: (id) => {
        const now = Date.now()
        set({
          projects: get().projects.map((p) => (p.id === id ? { ...p, lastOpenedAt: now } : p)),
        })
      },

      saveEditor: (id, document, editor) => {
        set({
          projects: get().projects.map((p) =>
            p.id === id ? { ...p, document, editor, updatedAt: Date.now() } : p,
          ),
        })
      },

      clearAll: () => set({ projects: [] }),
    }),
    { name: 'xoyo-gui-projects', version: 1 },
  ),
)
