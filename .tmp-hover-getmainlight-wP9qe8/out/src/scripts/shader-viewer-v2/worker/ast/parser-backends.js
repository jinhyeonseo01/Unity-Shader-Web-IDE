"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.resolveHlslParserBackend = resolveHlslParserBackend;
const hlsl_parser_1 = require("../hlsl-parser");
const fallbackRegexBackend = {
    id: "fallback-regex",
    parse: (options) => (0, hlsl_parser_1.parseHlslWithFallback)(options),
};
function resolveExternalGrammarBackend() {
    // Placeholder: external grammar parser is not wired yet.
    // Keep dedicated backend hook so adapter call-site stays stable during migration.
    return null;
}
function resolveHlslParserBackend(preferred) {
    if (preferred === "external-grammar") {
        const external = resolveExternalGrammarBackend();
        if (external)
            return external;
    }
    return fallbackRegexBackend;
}
