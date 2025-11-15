import {useQuery, UseQueryOptions} from "@tanstack/react-query";
import {ApiError} from "@/types/Api";
import {MembersApi} from "@/modules/members/api-client/members";
import {ChurchBirthdayGroup} from "@/modules/members/types";

export const useBirthdays = (
  date: string,
  options?: Omit<UseQueryOptions<ChurchBirthdayGroup[], ApiError>, 'queryKey'>
) => {
  return useQuery({
    queryKey: ['members-birthdays', date],
    queryFn: () => MembersApi.getBirthdaysByDate(date),
    meta: {
      tags: ['members', 'birthdays'],
      errorMessage: 'Error al obtener los cumpleaños del día'
    },
    ...options,
  })
}