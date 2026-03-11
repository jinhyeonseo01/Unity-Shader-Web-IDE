"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseHlslWithAstAdapter = parseHlslWithAstAdapter;
const parser_backends_1 = require("./parser-backends");
function hashString(input) {
    let hash = 2166136261;
    for (let i = 0; i < input.length; i += 1) {
        hash ^= input.charCodeAt(i);
        hash += (hash << 1) + (hash << 4) + (hash << 7) + (hash << 8) + (hash << 24);
    }
    return `h${(hash >>> 0).toString(16)}`;
}
// Adapter boundary for future external grammar (tree-sitter) integration.
// Current runtime keeps regex fallback parser but returns stable AST snapshot metadata.
function parseHlslWithAstAdapter(options) {
    const source = options.source.replace(/\r\n/g, "\n");
    const backend = (0, parser_backends_1.resolveHlslParserBackend)(options.parserBackend || null);
    const parsed = backend.parse({
        fileId: options.fileId,
        source,
        lineOffset: options.lineOffset || 0,
        lineLimit: options.lineLimit || null,
    });
    const ast = {
        parser: backend.id,
        sourceHash: hashString(source),
        lineCount: source.split("\n").length,
        version: options.version,
    };
    return {
        ...parsed,
        ast,
    };
}
