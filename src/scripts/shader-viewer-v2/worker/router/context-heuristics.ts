export function isLikelyTypePositionContext(left: string, right: string): boolean {
  const trimmed = left.trimEnd();
  if (!trimmed) return true;
  if (/:\s*[A-Za-z_0-9]*$/.test(trimmed)) return true;
  if (/^\s*[\(\.\[]/.test(right.trimStart())) return false;
  if (/\b(?:const|static|uniform|in|out|inout|precise|volatile)\s+[A-Za-z_0-9]*$/i.test(trimmed)) return true;
  if (/[,(]\s*(?:const|in|out|inout|uniform|precise|volatile)?\s*[A-Za-z_0-9]*$/i.test(trimmed)) return true;
  return false;
}

export function inferMemberExpressionFromLeftText(left: string): string | null {
  const memberMatch = /([A-Za-z_][A-Za-z0-9_.\[\]()]*)\.\s*[A-Za-z0-9_]*$/.exec(left);
  return memberMatch ? memberMatch[1] : null;
}
