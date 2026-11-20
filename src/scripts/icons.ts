/** Clone a server-rendered icon (see <template id="ico-*"> in Base.astro). */
export function icon(name: string): string {
  const t = document.getElementById(`ico-${name}`) as HTMLTemplateElement | null;
  return t ? t.innerHTML : '';
}
