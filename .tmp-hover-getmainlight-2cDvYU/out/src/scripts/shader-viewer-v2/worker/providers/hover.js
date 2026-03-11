"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.provideHover = provideHover;
const hover_resolver_1 = require("../resolver/hover-resolver");
async function provideHover(store, fileId, position, control) {
    return (0, hover_resolver_1.resolveHover)(store, fileId, position, control);
}
