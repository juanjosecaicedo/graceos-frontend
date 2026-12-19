import { useQuery } from "@tanstack/react-query";
import { kidRoomsApi } from "../api-client/kid-rooms";
import { KidRoomFilters, kidRoomKeys } from "../types";

export const useKidRooms = (filters: KidRoomFilters) =>
  useQuery({
    queryKey: kidRoomKeys.list(filters),
    queryFn: () => kidRoomsApi.index(filters),
    enabled: Boolean(filters.church_id),
  });

export const useKidRoom = (id?: string | number) =>
  useQuery({
    queryKey: kidRoomKeys.detail(id ?? ""),
    queryFn: () => kidRoomsApi.get(id as string | number),
    enabled: Boolean(id),
  });
