import { keepPreviousData, useInfiniteQuery, useQuery } from "@tanstack/react-query";
import type { ApiError } from "@/types/Api";
import { attendancesApi } from "../api-client/attendances";
import { attendanceKeys } from "../types/attendance-keys";
import type { AttendanceTrend, Gathering, GatheringFilters, GatheringRef, PeopleFilters, RosterResponse } from "../types/gatherings";
import { refKey } from "../utils/gatherings";

export const useGatherings = (filters: GatheringFilters = {}) =>
  useInfiniteQuery({
    queryKey: attendanceKeys.gatherings(filters),
    queryFn: ({ pageParam }) => attendancesApi.getGatherings({ ...filters, before: pageParam }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: ({ meta }) => (meta.has_more ? meta.from : undefined),
    select: ({ pages }) => ({
      items: pages.flatMap((page): Gathering[] => page.data.map(({ attributes }) => attributes)),
      /** Sunday of the current week. */
      thisWeekEnd: pages[0].meta.to,
    }),
    placeholderData: keepPreviousData,
  });

export const useAttendanceTrend = (serviceId?: number) =>
  useQuery<{ data: AttendanceTrend | null }, ApiError>({
    queryKey: attendanceKeys.trend(serviceId),
    queryFn: () => attendancesApi.getTrend(serviceId),
    placeholderData: keepPreviousData,
  });

export const useAttendancePeople = (filters: PeopleFilters) =>
  useInfiniteQuery({
    queryKey: attendanceKeys.people(filters),
    queryFn: ({ pageParam }) => attendancesApi.getPeople({ ...filters, page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: ({ meta }) => (meta.current_page < meta.last_page ? meta.current_page + 1 : undefined),
    select: ({ pages }) => ({ people: pages.flatMap((page) => page.data), counts: pages[0].meta.counts }),
    placeholderData: keepPreviousData,
  });

export const useRoster = (ref: GatheringRef) =>
  useQuery<RosterResponse, ApiError>({
    queryKey: attendanceKeys.roster(refKey(ref)),
    queryFn: () => attendancesApi.getRoster(ref),
  });
