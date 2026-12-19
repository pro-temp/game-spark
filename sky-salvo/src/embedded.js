// Shared by the embedded sound bank and the nine CSS backdrops.
export function bytes(data){
  const raw=atob(data)
  const buffer=new Uint8Array(raw.length)
  for(let i=0;i<raw.length;i++)buffer[i]=raw.charCodeAt(i)
  return buffer
}

// The chart reuses each sea as a CSS image in multiple dialogs. Parsing a
// multi-megabyte style declaration on first visit delays the next frame.
// Create these URLs once, scoped to the lifetime of this document.
export function backdropURL(src){
  const data=bytes(src.slice(src.indexOf(',')+1))
  return URL.createObjectURL(new Blob([data],{type:'image/webp'}))
}
