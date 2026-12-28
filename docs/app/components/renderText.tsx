/** Show the text between backticks as code */
export function renderText(text: string) {
  return text
    .split('`')
    .map((part, index) =>
      index % 2 === 1 ? <code key={index}>{part}</code> : part
    )
}
