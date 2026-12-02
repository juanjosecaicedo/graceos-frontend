import { WorshipSongAnalysis, WorshipSongResource } from "../types";

/** The analyzed song as an unsaved song, so the editor form opens filled with it. */
export function analysisToSong(a: WorshipSongAnalysis, churchId: number): WorshipSongResource {
  return {
    id: "",
    type: "worship-songs",
    attributes: {
      church_id: churchId,
      visibility: "private",
      source_song_id: null,
      title: a.title,
      artist: a.artist,
      default_key: a.default_key,
      original_key: a.default_key,
      capo: a.capo,
      tempo: a.tempo,
      time_signature: a.time_signature,
      themes: [],
      ccli_number: a.ccli_number,
      copyright: a.copyright,
      structure: a.structure,
      section_notes: a.section_notes ?? {},
      content: a.content,
    },
  };
}
