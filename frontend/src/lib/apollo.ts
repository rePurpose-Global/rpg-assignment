import { ApolloClient, HttpLink, InMemoryCache, from } from '@apollo/client/core'
import { setContext } from '@apollo/client/link/context'
import { getStoredToken } from './auth-storage'

const graphQlHttpUrl =
  import.meta.env.VITE_GRAPHQL_HTTP_URL ?? 'http://127.0.0.1:3200/graphql'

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

export const apolloClient = new ApolloClient({
  cache: new InMemoryCache(),
  link: from([authLink, httpLink]),
})
