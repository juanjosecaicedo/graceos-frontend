"use client";

import { useMutation } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { worshipSongAnalysisApi } from "../api-client";
import { WorshipSongAnalysisInput } from "../types";

/** Reads a song with the smart importer. Nothing is cached: the result only fills the form. */
export function useWorshipSongAnalysis() {
  return useMutation({
    mutationFn: (input: WorshipSongAnalysisInput) => worshipSongAnalysisApi.analyze(input),
    onError: (e: Error) => toast.error(e.message, { position: "top-right" }),
  });
}
