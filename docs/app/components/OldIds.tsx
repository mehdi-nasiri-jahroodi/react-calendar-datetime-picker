/** Ids of removed sections, so old links still go to the right place */
export function OldIds({ ids }: { ids: string[] }) {
  return (
    <>
      {ids.map((id) => (
        <span key={id} id={id} />
      ))}
    </>
  )
}
