// Binder (first slice): single pass over the AST with a scope stack.
// Produces the symbol table and the occurrence table (identifier token ->
// symbol). Member access (`a.b`) and overload choice need types and come with
// the type checker; here calls bind to the visible function set by name.
//
// Scopes: file (globals, functions, structs, cbuffer members) -> function
// (parameters) -> blocks. Values are visible only after their declaration;
// functions may be referenced before their definition (resolved at the end).

import type { PPToken, Location } from "../preprocess/preprocessor";
import type { Block, Decl, Expr, FunctionDecl, Stmt, TranslationUnitAst, TypeRef, VarDecl } from "../hlsl/ast";

export type SymbolKind = "function" | "variable" | "parameter" | "field" | "struct" | "cbuffer" | "typedef";

export type BoundSymbol = {
  id: string;
  kind: SymbolKind;
  name: string;
  declToken: number;
  location: Location; // expansion location if declared through a macro
  container: string | null; // owning struct/cbuffer/function symbol id
  typeName: string | null;
};

export type OccurrenceRole = "decl" | "read" | "write" | "call" | "type";
export type Occurrence = { token: number; symbolId: string; role: OccurrenceRole };

export type BindResult = {
  symbols: Map<string, BoundSymbol>;
  occurrences: Occurrence[];
  unresolved: number[]; // identifier tokens with no visible declaration
};

export function tokenLocation(token: PPToken): Location {
  return token.expansion ?? { fileId: token.fileId, start: token.start, end: token.end };
}

export function bindUnit(ast: TranslationUnitAst, tokens: PPToken[]): BindResult {
  const symbols = new Map<string, BoundSymbol>();
  const occurrences: Occurrence[] = [];
  const unresolved: number[] = [];
  const pendingCalls: Array<{ token: number; name: string }> = [];
  const scopes: Array<Map<string, BoundSymbol[]>> = [new Map()];
  const globals = scopes[0];
  let localCounter = 0;

  const declare = (kind: SymbolKind, name: string, declToken: number, container: string | null, typeName: string | null, idSuffix = ""): BoundSymbol => {
    const location = tokenLocation(tokens[declToken]);
    const base = container && (kind === "parameter" || kind === "variable" && scopes.length > 1)
      ? `${container}/${name}#${localCounter++}`
      : `${location.fileId}#${kind}:${container && kind === "field" ? `${container.split(":").pop()}.` : ""}${name}${idSuffix}`;
    let id = base;
    for (let n = 2; symbols.has(id); n += 1) id = `${base}~${n}`; // same name in another #if branch
    const symbol: BoundSymbol = { id, kind, name, declToken, location, container, typeName };
    symbols.set(id, symbol);
    if (kind !== "field") {
      const scope = scopes[scopes.length - 1];
      const list = scope.get(name) ?? [];
      list.push(symbol);
      scope.set(name, list);
    }
    occurrences.push({ token: declToken, symbolId: id, role: "decl" });
    return symbol;
  };

  const lookup = (name: string): BoundSymbol[] | null => {
    for (let i = scopes.length - 1; i >= 0; i -= 1) {
      const found = scopes[i].get(name);
      if (found && found.length > 0) return found;
    }
    return null;
  };

  const bindType = (type: TypeRef) => {
    const found = lookup(type.name);
    const target = found?.find((s) => s.kind === "struct" || s.kind === "typedef" || s.kind === "cbuffer");
    if (target) occurrences.push({ token: type.nameToken, symbolId: target.id, role: "type" });
    for (const arg of type.templateArgs) if (arg.kind === "TypeRef") bindType(arg);
  };

  const bindExpr = (expr: Expr | null, role: OccurrenceRole = "read") => {
    if (!expr) return;
    switch (expr.kind) {
      case "Ident": {
        const found = lookup(expr.name);
        if (found) {
          const pick = role === "call" ? (found.find((s) => s.kind === "function") ?? found[found.length - 1]) : found[found.length - 1];
          occurrences.push({ token: expr.token, symbolId: pick.id, role });
        } else if (role === "call") pendingCalls.push({ token: expr.token, name: expr.name });
        else unresolved.push(expr.token);
        return;
      }
      case "Call":
        bindExpr(expr.callee, "call");
        expr.args.forEach((a) => bindExpr(a));
        return;
      case "Constructor":
        bindType(expr.type);
        expr.args.forEach((a) => bindExpr(a));
        return;
      case "Member":
        bindExpr(expr.object, role === "write" ? "write" : "read");
        return;
      case "Index":
        bindExpr(expr.object, role === "write" ? "write" : "read");
        bindExpr(expr.index);
        return;
      case "Unary":
        bindExpr(expr.operand, expr.op === "++" || expr.op === "--" ? "write" : "read");
        return;
      case "Binary":
        bindExpr(expr.left);
        bindExpr(expr.right);
        return;
      case "Assign":
        bindExpr(expr.target, "write");
        bindExpr(expr.value);
        return;
      case "Ternary":
        bindExpr(expr.cond);
        bindExpr(expr.then);
        bindExpr(expr.else);
        return;
      case "Cast":
        bindType(expr.type);
        bindExpr(expr.operand);
        return;
      case "InitList":
      case "Comma":
        expr.items.forEach((i) => bindExpr(i));
        return;
      default:
        return;
    }
  };

  const bindVarDecl = (decl: VarDecl, kind: SymbolKind, container: string | null) => {
    bindType(decl.type);
    for (const d of decl.declarators) {
      d.arrayDims.forEach((e) => bindExpr(e));
      bindExpr(d.init);
      declare(kind, d.name, d.nameToken, container, decl.type.name);
    }
  };

  const withScope = (fn: () => void) => {
    scopes.push(new Map());
    try {
      fn();
    } finally {
      scopes.pop();
    }
  };

  const bindStmt = (stmt: Stmt | null, fnId: string) => {
    if (!stmt) return;
    switch (stmt.kind) {
      case "Block":
        withScope(() => stmt.statements.forEach((s) => bindStmt(s, fnId)));
        return;
      case "DeclStmt":
        if (stmt.decl.kind === "VarDecl") bindVarDecl(stmt.decl, "variable", fnId);
        else bindDecl(stmt.decl);
        return;
      case "ExprStmt":
        bindExpr(stmt.expr);
        return;
      case "If":
        bindExpr(stmt.cond);
        bindStmt(stmt.then, fnId);
        bindStmt(stmt.else, fnId);
        return;
      case "For":
        withScope(() => {
          bindStmt(stmt.init, fnId);
          bindExpr(stmt.cond);
          bindExpr(stmt.step);
          bindStmt(stmt.body, fnId);
        });
        return;
      case "While":
      case "DoWhile":
        bindExpr(stmt.cond);
        bindStmt(stmt.body, fnId);
        return;
      case "Switch":
        bindExpr(stmt.value);
        bindStmt(stmt.body, fnId);
        return;
      case "Case":
      case "Return":
        bindExpr(stmt.value);
        return;
      default:
        return;
    }
  };

  const bindFunction = (fn: FunctionDecl, container: string | null) => {
    bindType(fn.returnType);
    fn.params.forEach((p) => bindType(p.type));
    const signature = `(${fn.params.map((p) => p.type.name).join(",")})`;
    const symbol = declare("function", fn.name, fn.nameToken, container, fn.returnType.name, signature);
    if (!fn.body) return;
    const body: Block = fn.body;
    withScope(() => {
      for (const p of fn.params) {
        bindExpr(p.init);
        if (p.name !== null && p.nameToken !== null) declare("parameter", p.name, p.nameToken, symbol.id, p.type.name);
      }
      body.statements.forEach((s) => bindStmt(s, symbol.id));
    });
  };

  function bindDecl(decl: Decl) {
    switch (decl.kind) {
      case "VarDecl":
        bindVarDecl(decl, "variable", null);
        return;
      case "StructDecl": {
        const struct = decl.name !== null && decl.nameToken !== null ? declare("struct", decl.name, decl.nameToken, null, decl.name) : null;
        for (const field of decl.fields) {
          bindType(field.type);
          for (const d of field.declarators) declare("field", d.name, d.nameToken, struct?.id ?? null, field.type.name);
        }
        decl.methods.forEach((m) => bindFunction(m, struct?.id ?? null));
        for (const d of decl.trailing) declare("variable", d.name, d.nameToken, null, decl.name);
        return;
      }
      case "CBufferDecl": {
        const cbuffer = declare("cbuffer", decl.name, decl.nameToken, null, null);
        // cbuffer members live in the global scope
        decl.members.forEach((m) => bindVarDecl(m, "variable", null));
        void cbuffer;
        return;
      }
      case "TypedefDecl":
        bindType(decl.type);
        declare("typedef", decl.name, decl.nameToken, null, decl.type.name);
        return;
      case "FunctionDecl":
        bindFunction(decl, null);
        return;
    }
  }

  ast.decls.forEach(bindDecl);

  // Calls to functions defined later in the unit.
  for (const call of pendingCalls) {
    const fn = globals.get(call.name)?.find((s) => s.kind === "function");
    if (fn) occurrences.push({ token: call.token, symbolId: fn.id, role: "call" });
    else unresolved.push(call.token);
  }

  occurrences.sort((a, b) => a.token - b.token);
  return { symbols, occurrences, unresolved };
}

// ---- macros ----
// Macro names are consumed by the preprocessor, so their occurrences are kept
// as source locations rather than output-token indices.

import type { MacroDefinition, PreprocessResult } from "../preprocess/preprocessor";

export type MacroSymbol = { id: string; name: string; location: Location; predefined: boolean; functionLike: boolean };
export type MacroOccurrence = { location: Location; symbolId: string | null; role: "decl" | "use" | "condition" };

export function bindMacros(result: PreprocessResult): { symbols: Map<string, MacroSymbol>; occurrences: MacroOccurrence[] } {
  const symbols = new Map<string, MacroSymbol>();
  const idOf = new Map<MacroDefinition, string>();
  const register = (def: MacroDefinition): string => {
    const known = idOf.get(def);
    if (known) return known;
    const base = `${def.location.fileId}#macro:${def.name}`;
    let id = base;
    for (let n = 2; symbols.has(id); n += 1) id = `${base}~${n}`;
    symbols.set(id, { id, name: def.name, location: def.location, predefined: def.predefined, functionLike: def.params !== null });
    idOf.set(def, id);
    return id;
  };
  const occurrences: MacroOccurrence[] = [];
  for (const def of result.macroDefinitions) occurrences.push({ location: def.location, symbolId: register(def), role: "decl" });
  const seen = new Set<string>();
  for (const use of result.macroUses) {
    const key = `${use.location.fileId}:${use.location.start}`;
    if (seen.has(key)) continue;
    seen.add(key);
    occurrences.push({ location: use.location, symbolId: use.definition ? register(use.definition) : null, role: use.inDirective ? "condition" : "use" });
  }
  return { symbols, occurrences };
}
