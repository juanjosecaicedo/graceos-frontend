import {CrudApi} from "@/lib/api/CrudApi";
import {CommunicationTemplate, Root, Filters, CreateData, UpdateData} from "@/types/communicationTemplates";

class CommunicationTemplateApi extends CrudApi<CommunicationTemplate, Root, Filters, CreateData, UpdateData>{
  constructor(baseUrl: string) {
    super(baseUrl, '/communication-templates')
  }
}

export const communicationTemplate = new CommunicationTemplateApi('/api');