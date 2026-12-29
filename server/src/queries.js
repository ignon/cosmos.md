export const ALL_NOTES = `#graphql
  query ALL_NOTES {
    allNotes {
      title
      zettelId
      tags
    }
  }
`

export const ADD_NOTE = `#graphql
  mutation addNote($note: NoteArgs){
    addNote(note: $note) {
      title
      zettelId
      text
      tags
      wikilinks
      backlinks { title }
    }
  }
`

export const REGISTER = `#graphql
  mutation register($username: String!, $password: String!){
    register(username: $username, password: $password) {
      token
    }
  }
`

export const LOGIN = `#graphql
  mutation login($username: String!, $password: String!){
    login(username: $username, password: $password) {
      token
    }
  }
`

export const SEARCH_NOTES = `#graphql
  query searchNotes($input: String!) {
    searchNotes(input: $input) {
      title
    }
  }
`

export const FIND_NOTE = `#graphql
  query findNote($query: String) {
    findNote(query: $query) {
      title
      wikilinks
      backlinks { title }
    }
  }
`
