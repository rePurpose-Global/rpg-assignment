import { gql } from '@apollo/client/core'

export const POSTS_QUERY = gql`
  query Posts {
    posts {
      id
      body
      createdAt
      author {
        id
        email
      }
    }
  }
`

export const CREATE_POST_MUTATION = gql`
  mutation CreatePost($input: CreatePostInput!) {
    createPost(input: $input) {
      id
      body
      createdAt
      author {
        id
        email
      }
    }
  }
`

export const POST_PUBLISHED_SUBSCRIPTION = gql`
  subscription PostPublished {
    postPublished {
      id
      body
      createdAt
      author {
        id
        email
      }
    }
  }
`
