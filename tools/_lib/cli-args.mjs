export function parseCliArgsWithHandlers(argv, defaults, handlers) {
  const result = { ...defaults };
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    const next = argv[i + 1];
    const consumeNext = () => {
      i += 1;
      return next;
    };
    const handler = handlers[token];
    if (handler) {
      handler(result, consumeNext);
    }
  }
  return result;
}
