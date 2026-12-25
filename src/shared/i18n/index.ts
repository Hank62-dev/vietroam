export type Language = 'vi' | 'en'
export type Dictionary = Readonly<Record<string, string>>

/** The game is written in Vietnamese; every other language is a list of what each sentence becomes. */
let words: Dictionary | null = null

/** Has to happen before the rest of the game is loaded, because names and descriptions are looked up only once. */
export const speak = (dictionary: Dictionary) => { words = dictionary }

export const language = (): Language => (words ? 'en' : 'vi')

/** The sentence in the player's language, with `{0}`, `{1}` and so on replaced by the values. */
export function t(sentence: string, ...values: (string | number)[]): string {
  const said = words?.[sentence] ?? sentence
  return values.length ? said.replace(/\{(\d)\}/g, (_, i: string) => String(values[Number(i)])) : said
}
