import { ApolloClient, HttpLink, InMemoryCache, from, split } from '@apollo/client/core'
import { setContext } from '@apollo/client/link/context'
import { GraphQLWsLink } from '@apollo/client/link/subscriptions'
import { getMainDefinition } from '@apollo/client/utilities'
import { createClient } from 'graphql-ws'
import { getStoredToken } from './auth-storage'

const graphQlHttpUrl =
  import.meta.env.VITE_GRAPHQL_HTTP_URL ?? 'http://127.0.0.1:3200/graphql'
const graphQlWsUrl =
  import.meta.env.VITE_GRAPHQL_WS_URL ?? toWebSocketUrl(graphQlHttpUrl)

const httpLink = new HttpLink({
  uri: graphQlHttpUrl,
})

const authLink = setContext((_, { headers }) => {
  const token = getStoredToken()

  return {
    headers: {
      ...headers,
      ...(token
        ? {
            authorization: `Bearer ${token}`,
          }
        : {}),
    },
  }
})

const httpTransportLink = from([authLink, httpLink])

const subscriptionLink =
  typeof window !== 'undefined'
    ? new GraphQLWsLink(
        createClient({
          url: graphQlWsUrl,
          lazy: true,
          connectionParams: () => {
            const token = getStoredToken()

            return token
              ? {
                  authorization: `Bearer ${token}`,
                }
              : {}
          },
        }),
      )
    : null

const transportLink = subscriptionLink
  ? split(
      ({ query }) => {
        const definition = getMainDefinition(query)

        return definition.kind === 'OperationDefinition' && definition.operation === 'subscription'
      },
      subscriptionLink,
      httpTransportLink,
    )
  : httpTransportLink

export const apolloClient = new ApolloClient({
  cache: new InMemoryCache(),
  link: transportLink,
})

function toWebSocketUrl(httpUrl: string) {
  if (httpUrl.startsWith('https://')) {
    return httpUrl.replace('https://', 'wss://')
  }

  if (httpUrl.startsWith('http://')) {
    return httpUrl.replace('http://', 'ws://')
  }

  return httpUrl
}
