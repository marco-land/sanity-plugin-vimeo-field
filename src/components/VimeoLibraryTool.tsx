import {Box, Flex, Spinner} from '@sanity/ui'
import type {ReactElement} from 'react'
import {useState} from 'react'

import {useVimeoToken} from '../lib/studio'
import {MissingTokenNotice, VimeoTokenSettings} from './VimeoTokenSettings'
import {VimeoVideoGrid} from './VimeoVideoGrid'

export function VimeoLibraryTool(): ReactElement {
  const {accessToken, loading} = useVimeoToken()
  const [showSettings, setShowSettings] = useState(false)

  if (showSettings) {
    return (
      <Box padding={4}>
        <VimeoTokenSettings onClose={() => setShowSettings(false)} />
      </Box>
    )
  }

  if (loading) {
    return (
      <Flex justify="center" padding={5}>
        <Spinner muted />
      </Flex>
    )
  }

  if (!accessToken) {
    return (
      <Box padding={4}>
        <MissingTokenNotice
          padding={4}
          message="No Vimeo access token configured. Add your token to start syncing videos."
          onConfigure={() => setShowSettings(true)}
        />
      </Box>
    )
  }

  return (
    <Box padding={4}>
      <VimeoVideoGrid
        minCardWidth={260}
        gap={4}
        showVideo
        onConfigureToken={() => setShowSettings(true)}
      />
    </Box>
  )
}
