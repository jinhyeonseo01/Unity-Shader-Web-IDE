export function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

export function assertSourceOrder(source, markers, message) {
  let cursor = -1;
  for (const marker of markers) {
    const next = source.indexOf(marker, cursor + 1);
    if (next < 0) {
      throw new Error(`${message}: missing marker ${marker}`);
    }
    cursor = next;
  }
}

export function assertIncludesAll(source, markers, message) {
  for (const marker of markers) {
    assert(source.includes(marker), `${message}: missing marker ${marker}`);
  }
}

export function assertExcludesAll(source, markers, message) {
  for (const marker of markers) {
    assert(!source.includes(marker), `${message}: unexpected marker ${marker}`);
  }
}
