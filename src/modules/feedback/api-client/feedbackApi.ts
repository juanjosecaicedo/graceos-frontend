import { CrudApi } from "@/lib/api/CrudApi";
import { FeedbackResponse, CreateFeedbackInput, UpdateFeedbackInput } from "../types";

class FeedbackApi extends CrudApi<
  FeedbackResponse,
  unknown,
  Record<string, never>,
  CreateFeedbackInput,
  UpdateFeedbackInput
> {
  constructor() {
    super("/api", "/feedback");
  }
}

export const feedbackApi = new FeedbackApi();
