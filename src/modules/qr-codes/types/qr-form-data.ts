export interface UrlData {
  url: string;
}

export interface EmailData {
  email: string;
  subject: string;
  body: string;
}

export interface PhoneData {
  phone: string;
}

export interface WifiData {
  ssid: string;
  password: string;
  security: string;
  hidden: boolean;
}

export interface VcardData {
  first_name: string;
  last_name: string;
  organization: string;
  title: string;
  phone: string;
  email: string;
  website: string;
  address: string;
}

export interface EventData {
  title: string;
  description: string;
  location: string;
  start_date: string;
  end_date: string;
  start_time: string;
  end_time: string;
}

