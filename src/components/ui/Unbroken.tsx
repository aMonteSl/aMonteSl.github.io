/** Only in Latin script: elsewhere what comes between two spaces can be the whole sentence */
const LATIN = /^[\p{Script=Latin}\p{N}\p{P}]+$/u

/** Any run without spaces; Chinese puts none around its brackets and quotes, which end it too */
const HYPHENATED = /([^\s\u3000-\u303f\uff00-\uffef“”]*-[^\s\u3000-\u303f\uff00-\uffef“”]*)/

/** Text whose hyphenated words (`full-stack`, a project code) are never split at the hyphen */
export function Unbroken({ children }: { children: string }) {
  // Splitting by a group leaves the hyphenated words in the odd places
  return children.split(HYPHENATED).map((piece, index) =>
    index % 2 === 1 && LATIN.test(piece) ? (
      <span key={index} className="whitespace-nowrap">
        {piece}
      </span>
    ) : (
      piece
    )
  )
}
