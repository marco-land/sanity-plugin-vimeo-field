import {useSecrets} from '@sanity/studio-secrets'
import {useClient} from 'sanity'

/** `@sanity/studio-secrets` namespace the Vimeo access token is stored under. */
export const SECRETS_NAMESPACE = 'vimeo'
export const SECRET_KEYS = [{key: 'accessToken', title: 'Vimeo Access Token'}]

const API_VERSION = '2024-01-01'

interface VimeoSecrets {
  accessToken?: string
}

export function useVimeoToken(): {accessToken: string | undefined; loading: boolean} {
  const {secrets, loading} = useSecrets<VimeoSecrets>(SECRETS_NAMESPACE)
  return {accessToken: secrets?.accessToken, loading}
}

export function useVimeoClient() {
  return useClient({apiVersion: API_VERSION})
}
