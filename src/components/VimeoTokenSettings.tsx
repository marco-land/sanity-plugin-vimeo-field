import {SettingsView} from '@sanity/studio-secrets'
import {Button, Card, Flex, Text} from '@sanity/ui'
import type {ReactElement} from 'react'

import {SECRET_KEYS, SECRETS_NAMESPACE} from '../lib/studio'

export function VimeoTokenSettings({onClose}: {onClose: () => void}): ReactElement {
  return (
    <SettingsView
      title="Vimeo Credentials"
      namespace={SECRETS_NAMESPACE}
      keys={SECRET_KEYS}
      onClose={onClose}
    />
  )
}

export function MissingTokenNotice({
  message,
  padding = 3,
  onConfigure,
}: {
  message: string
  padding?: number
  onConfigure: () => void
}): ReactElement {
  return (
    <Card padding={padding} border radius={2} tone="caution">
      <Flex direction="column" gap={3}>
        <Text size={1}>{message}</Text>
        <Button text="Configure Access Token" tone="primary" onClick={onConfigure} />
      </Flex>
    </Card>
  )
}
