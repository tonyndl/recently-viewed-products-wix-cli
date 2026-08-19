// Resolves which Wix editor the installing site uses.
//
// `getAppInstance()` does not return this. The site-scoped Editor URLs API
// does (WIX_EDITOR / WIX_STUDIO / ODEDITOR). The install event and instance
// payload are scanned too, in case Wix starts shipping the field there.
//
// Stored values match the Purple CMS List options: Classic, Studio, Harmony.

import { auth } from '@wix/essentials';
import { editor } from '@wix/urls';

const elevatedGetEditorUrls = auth.elevate(editor.getEditorUrls);

const EDITOR_TYPE_KEYS = new Set(['editortype', 'editor_type', 'htmleditortype']);

const LABEL_BY_RAW: Record<string, string> = {
  editor: 'Classic',
  wix_editor: 'Classic',
  classic: 'Classic',
  adi: 'ADI',
  editorx: 'Editor X',
  editor_x: 'Editor X',
  studio: 'Studio',
  wix_studio: 'Studio',
  studio_two: 'Studio',
  odeditor: 'Harmony',
  harmony: 'Harmony',
  vibe: 'Vibe',
  wixel: 'Wixel',
  editorless: 'Headless',
  headless: 'Headless',
};

export function normalizeEditorType(raw: string | null | undefined): string | null {
  if (!raw?.trim()) return null;
  const key = raw.trim().toLowerCase().replace(/[\s-]+/g, '_');
  return LABEL_BY_RAW[key] ?? raw.trim();
}

function findEditorType(value: unknown, depth = 0): string | null {
  if (!value || typeof value !== 'object' || depth > 3) return null;
  const rec = value as Record<string, unknown>;
  for (const [k, v] of Object.entries(rec)) {
    if (EDITOR_TYPE_KEYS.has(k.toLowerCase()) && typeof v === 'string' && v.trim()) {
      return v;
    }
  }
  for (const v of Object.values(rec)) {
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      const found = findEditorType(v, depth + 1);
      if (found) return found;
    }
  }
  return null;
}

export async function resolveEditorType(...sources: unknown[]): Promise<string | null> {
  for (const source of sources) {
    const fromPayload = normalizeEditorType(findEditorType(source));
    if (fromPayload) return fromPayload;
  }

  try {
    const res = await elevatedGetEditorUrls();
    const raw =
      (res as { urls?: { editorType?: string } })?.urls?.editorType ??
      (res as { editorType?: string })?.editorType;
    return normalizeEditorType(raw);
  } catch (err) {
    console.warn('[editor-type] getEditorUrls failed:', err);
    return null;
  }
}
