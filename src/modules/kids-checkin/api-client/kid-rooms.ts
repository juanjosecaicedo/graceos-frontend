import { CrudApi } from "@/lib/api/CrudApi";
import { KidRoomCollection, KidRoomData, KidRoomFilters, KidRoomResource } from "../types";

class KidRoomsApi extends CrudApi<{ data: KidRoomResource }, KidRoomCollection, KidRoomFilters, KidRoomData, KidRoomData> {
  constructor() {
    super("/api/", "kid-rooms");
  }
}

export const kidRoomsApi = new KidRoomsApi();
