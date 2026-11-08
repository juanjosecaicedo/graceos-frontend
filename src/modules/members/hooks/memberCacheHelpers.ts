import { QueryClient, QueryKey } from "@tanstack/react-query";
import {
  MemberAttributes,
  MemberResource,
  MembersCollection,
  UpdateData,
} from "@/modules/members/types/members";

export type CreateContext = {
  previousLists: [QueryKey, MembersCollection | undefined][] | undefined;
  tempItem: MemberResource;
};

export type UpdateContext = {
  previousItem: { data: MemberResource } | undefined;
  previousLists: [QueryKey, MembersCollection | undefined][] | undefined;
  id: string | number;
};

export type DeleteContext = {
  previousItem: { data: MemberResource } | undefined;
  previousLists: [QueryKey, MembersCollection | undefined][] | undefined;
  id: string | number;
};

export function rollbackMemberLists(
  queryClient: QueryClient,
  previousLists?: [QueryKey, MembersCollection | undefined][],
) {
  previousLists?.forEach(([queryKey, data]) => {
    queryClient.setQueryData(queryKey, data);
  });
}

export async function optimisticCreateMember(
  queryClient: QueryClient,
  attrs: Partial<MemberAttributes>,
): Promise<CreateContext> {
  await queryClient.cancelQueries({ queryKey: ["members"] });
  const previousLists = queryClient.getQueriesData<MembersCollection>({
    queryKey: ["members", "index"],
  }) as [QueryKey, MembersCollection | undefined][];

  const tempItem: MemberResource = {
    id: String(Date.now()),
    type: "members",
    attributes: {
      ...attrs,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    } as MemberAttributes,
  };

  queryClient.setQueriesData(
    { queryKey: ["members", "index"], exact: false },
    (oldData: MembersCollection | undefined) =>
      oldData?.data
        ? {
            ...oldData,
            data: [tempItem, ...oldData.data],
            meta: { ...oldData.meta, total: (oldData.meta?.total ?? 0) + 1 },
          }
        : oldData,
  );
  return { previousLists, tempItem };
}

export async function optimisticUpdateMember(
  queryClient: QueryClient,
  { id, ...data }: UpdateData,
): Promise<UpdateContext> {
  await queryClient.cancelQueries({ queryKey: ["members"] });
  const previousItem = queryClient.getQueryData<{ data: MemberResource }>(["members", "show", id]);
  const previousLists = queryClient.getQueriesData<MembersCollection>({
    queryKey: ["members", "index"],
  }) as [QueryKey, MembersCollection | undefined][];

  queryClient.setQueriesData(
    { queryKey: ["members", "index"], exact: false },
    (oldData: MembersCollection | undefined) =>
      oldData?.data
        ? {
            ...oldData,
            data: oldData.data.map((item) =>
              String(item.id) === String(id)
                ? { ...item, attributes: { ...item.attributes, ...data, updated_at: new Date().toISOString() } as MemberAttributes }
                : item,
            ),
          }
        : oldData,
  );
  return { previousItem, previousLists, id };
}

