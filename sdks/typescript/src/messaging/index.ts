import { type BulkOptions, submitBatches } from '../core/bulk'
import { ConjoinConfigurationError } from '../core/errors'
import type { ConjoinClient } from '../core/types'
import { createMessagingChannelAnalytics } from '../generated/modules/messaging-channel-analytics'
import { createMessagingContacts } from '../generated/modules/messaging-contact'
import { createMessagingContactProperties } from '../generated/modules/messaging-contact-properties'
import { createMessagingConversations } from '../generated/modules/messaging-conversation'
import { createMessagingEmails as createEmails } from '../generated/modules/messaging-email'
import { createMessagingEmailSenders } from '../generated/modules/messaging-email-sender'
import { createMessagingEmailSenderPools } from '../generated/modules/messaging-email-sender-pool'
import { createMessagingMultisends } from '../generated/modules/messaging-multisend'
import { createMessagingPhoneNumbers } from '../generated/modules/messaging-phone-number'
import { createMessagingProfiles } from '../generated/modules/messaging-profile'
import { createMessagingSMs } from '../generated/modules/messaging-sms'
import { createMessagingSMSBrands } from '../generated/modules/messaging-sms-brand'
import { createMessagingSMSCampaigns } from '../generated/modules/messaging-sms-campaign'
import { createMessagingSMSSenders } from '../generated/modules/messaging-sms-sender'
import { createMessagingSMSSenderPools } from '../generated/modules/messaging-sms-sender-pool'
import { createMessagingTemplates } from '../generated/modules/messaging-template'
import { createMessagingVerifications } from '../generated/modules/messaging-verification'

export * from '../generated/modules/messaging-index'

export type MessagingConfig = {
  profileId?: string
}

type SendEmail = ReturnType<typeof createEmails>['send']
type EmailRequest = Parameters<SendEmail>[0]
type EmailResult = Awaited<ReturnType<SendEmail>>

export const createMessagingEmails = (client: ConjoinClient) => {
  const emails = createEmails(client)
  return {
    ...emails,
    sendBulk: async (data: EmailRequest, options: BulkOptions = {}): Promise<EmailResult[]> => {
      const { to = [], cc, bcc, ...message } = data
      if (cc?.length || bcc?.length)
        throw new ConjoinConfigurationError('Use send for email with Cc or Bcc recipients.')
      return submitBatches('email', to, { ...message, to: [] }, options, (recipients, request) =>
        client.fetch<EmailResult>('messaging/email-messages/', {
          ...request,
          method: 'POST',
          body: { ...message, to: recipients },
          scopes: ['messagingProfileId'],
          acceptsIdempotencyKey: true,
        }),
      )
    },
  }
}

export function createMessaging(client: ConjoinClient, config: MessagingConfig = {}) {
  const profiled = config.profileId === undefined ? client : client.withScope({ messagingProfileId: config.profileId })

  return {
    emails: createMessagingEmails(profiled),
    sms: createMessagingSMs(profiled),
    multisend: createMessagingMultisends(profiled),
    contacts: createMessagingContacts(profiled),
    contactProperties: createMessagingContactProperties(profiled),
    conversations: createMessagingConversations(profiled),
    templates: createMessagingTemplates(profiled),
    verifications: createMessagingVerifications(profiled),
    analytics: createMessagingChannelAnalytics(profiled),
    emailSenders: createMessagingEmailSenders(profiled),
    emailSenderPools: createMessagingEmailSenderPools(profiled),
    smsSenders: createMessagingSMSSenders(profiled),
    smsSenderPools: createMessagingSMSSenderPools(profiled),
    smsBrands: createMessagingSMSBrands(profiled),
    smsCampaigns: createMessagingSMSCampaigns(profiled),
    phoneNumbers: createMessagingPhoneNumbers(profiled),
    profiles: createMessagingProfiles(profiled),
  }
}
