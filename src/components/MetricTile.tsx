type Props = {
  label: string
  value: string
  loading?: boolean
  hint?: string
}

export function MetricTile({ label, value, loading, hint }: Props) {
  return (
    <div className="tile" title={hint}>
      <span>{label}</span>
      {loading ? <b className="tile-skeleton">···</b> : <b>{value}</b>}
    </div>
  )
}
