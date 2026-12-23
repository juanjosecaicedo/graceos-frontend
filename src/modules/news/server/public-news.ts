import axios from "axios";
import { cache } from "react";
import api from "@/lib/api";
import { PublicNewsCollection, PublicNewsResource } from "../types/public";

/** Null when the entry does not exist or is not open to everyone. */
export const getPublicNews = cache(async (id: string): Promise<PublicNewsResource | null> => {
  if (!/^\d+$/.test(id)) return null;

  try {
    const { data } = await api.get<{ data: PublicNewsResource }>(`/public/news/${id}`);
    return data.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) return null;
    throw error;
  }
});

export async function listPublicNews(params: Record<string, string | number>): Promise<PublicNewsCollection> {
  const { data } = await api.get<PublicNewsCollection>("/public/news", { params });
  return data;
}
