'use server'

import { ChurchEmailUtils } from '@/lib/churchEmailUtils';
import { SMTPConfig } from '@/services/emailManager';

export async function getSMTPSettingsAction(): Promise<SMTPConfig> {
  return await ChurchEmailUtils.getSMTPSettings();
}

export async function testSMTPConnectionAction() {
  return await ChurchEmailUtils.testSMTPConnection();
}

export async function validateCompleteSetupAction() {
  return await ChurchEmailUtils.validateCompleteSetup();
}
