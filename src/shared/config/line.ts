/** Something said in a conversation. */
export interface Line {
  /** 'me' is the player. */
  from: 'them' | 'me'
  text: string
  /** Answers to pick from. What follows depends on the one chosen. */
  choices?: { text: string; then: Line[] }[]
}
