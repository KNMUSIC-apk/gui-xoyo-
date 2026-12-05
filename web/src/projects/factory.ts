import { MAX_PROJECT_NAME } from '../lib/validation'
import { newId } from '../lib/ids'
import { findTemplate } from '../templates/templates'
import type { Project } from './types'

export function createProject(name: string, templateId: string, now: number): Project {
  const template = findTemplate(templateId)
  return {
    id: newId(),
    name,
    templateId: template.id,
    document: template.build(),
    createdAt: now,
    updatedAt: now,
    lastOpenedAt: null,
  }
}

/** Bản sao độc lập: id mới, tên có hậu tố, không kế thừa lần mở. */
export function duplicateProject(source: Project, now: number): Project {
  const suffix = ' (bản sao)'
  const base =
    source.name.length + suffix.length > MAX_PROJECT_NAME
      ? source.name.slice(0, MAX_PROJECT_NAME - suffix.length)
      : source.name
  return {
    ...structuredClone(source),
    id: newId(),
    name: base + suffix,
    createdAt: now,
    updatedAt: now,
    lastOpenedAt: null,
  }
}
