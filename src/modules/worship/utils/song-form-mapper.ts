import { SaveWorshipSongPayload, WorshipSongResource } from "../types";
import { parseUniqueList, SongFormValues } from "../validations";
import { parseSections, sectionNotes, serializeSections } from "./song-sections";

export function songFormDefaults(song?: WorshipSongResource): SongFormValues {
  const a = song?.attributes;
  const sections = parseSections(a?.content ?? "", a?.section_notes ?? {});
  return {
    title: a?.title ?? "",
    artist: a?.artist ?? "",
    default_key: a?.default_key ?? "G",
    visibility: a?.visibility ?? "private",
    capo: a?.capo != null ? String(a.capo) : "",
    tempo: a?.tempo ? String(a.tempo) : "",
    time_signature: a?.time_signature ?? "",
    themes_text: (a?.themes ?? []).join(", "),
    ccli_number: a?.ccli_number ?? "",
    copyright: a?.copyright ?? "",
    description: a?.description ?? "",
    folder_ids: a?.folder_ids ?? [],
    sections: sections.length > 0 ? sections : [{ name: "", body: "", note: "" }],
    structure: a?.structure ?? [],
  };
}

export function songFormPayload(vals: SongFormValues): SaveWorshipSongPayload {
  const content = serializeSections(vals.sections);
  return {
    title: vals.title,
    artist: vals.artist.trim() || null,
    default_key: vals.default_key,
    visibility: vals.visibility,
    capo: vals.capo.trim() ? Number(vals.capo) : null,
    tempo: vals.tempo.trim() ? Number(vals.tempo) : null,
    time_signature: vals.time_signature.trim() || null,
    themes: parseUniqueList(vals.themes_text).slice(0, 4),
    ccli_number: vals.ccli_number.trim() || null,
    copyright: vals.copyright.trim() || null,
    description: vals.description.trim() || null,
    content: content || null,
    structure: vals.structure.map(({ name, repeat }) => ({ name: name.trim(), repeat })),
    section_notes: sectionNotes(vals.sections),
    folder_ids: vals.folder_ids,
  };
}
