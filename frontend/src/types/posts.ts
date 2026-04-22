export interface PostAuthor {
  id: string
  email: string
}

export interface BlogPost {
  id: string
  body: string
  createdAt: string
  author: PostAuthor
}
