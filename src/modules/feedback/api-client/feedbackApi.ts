import { CrudApi } from "@/lib/api/CrudApi";
import { 
  FeedbackItemResponse, 
  FeedbackListResponse, 
  FeedbackQueryInput, 
  CreateFeedbackInput, 
  UpdateFeedbackInput 
} from "../types";

class FeedbackApi extends CrudApi<
  FeedbackItemResponse, 
  FeedbackListResponse, 
  FeedbackQueryInput, 
  CreateFeedbackInput, 
  UpdateFeedbackInput
> {
  constructor() {
    super('/api/', 'feedback')
  }
}

export const feedbackApi = new FeedbackApi();
