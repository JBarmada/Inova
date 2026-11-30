export function PoopIcon({ size = 16 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 16 16" shapeRendering="crispEdges"
    aria-hidden="true" focusable="false">
    <path fill="#4a2b22" d="M8 1h3v2H9v2h3v3h2v3h1v3H1v-3h1V8h3V5h2V3h1z"/>
    <path fill="#9f623a" d="M8 4h1v2h3v3h2v3H2v-2h2V8h2V6h2z"/>
    <path fill="#c48a55" d="M7 6h3v1H7zM5 9h5v1H5zM3 11h9v1H3z"/>
    <path fill="#fff1cc" d="M5 10h2v2H5zM9 10h2v2H9z"/>
    <path fill="#4a2b22" d="M6 10h1v1H6zM10 10h1v1h-1z"/>
  </svg>;
}
