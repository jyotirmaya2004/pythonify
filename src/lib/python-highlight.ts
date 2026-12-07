export interface HighlightToken {
  text: string;
  className: string;
}

const KEYWORDS = new Set([
  "False", "None", "True", "and", "as", "assert", "async", "await", "break",
  "class", "continue", "def", "del", "elif", "else", "except", "finally",
  "for", "from", "global", "if", "import", "in", "is", "lambda", "nonlocal",
  "not", "or", "pass", "raise", "return", "try", "while", "with", "yield",
  "match", "case", "type",
]);

const CONSTANTS = new Set(["True", "False", "None", "self", "cls"]);

const BUILTINS = new Set([
  "abs", "all", "any", "ascii", "bin", "bool", "breakpoint", "bytearray",
  "bytes", "callable", "chr", "classmethod", "compile", "complex", "delattr",
  "dict", "dir", "divmod", "enumerate", "eval", "exec", "filter", "float",
  "format", "frozenset", "getattr", "globals", "hasattr", "hash", "help",
  "hex", "id", "input", "int", "isinstance", "issubclass", "iter", "len",
  "list", "locals", "map", "max", "memoryview", "min", "next", "object",
  "oct", "open", "ord", "pow", "print", "property", "range", "repr",
  "reversed", "round", "set", "setattr", "slice", "sorted", "staticmethod",
  "str", "sum", "super", "tuple", "type", "vars", "zip",
]);

const TOKEN_REGEX =
  /(#[^\n]*)|([fFrRbBuU]{0,2}(?:"""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'))|(@[A-Za-z_][A-Za-z0-9_.]*)|(\b0[xXoObB][0-9a-fA-F_]+\b|\b\d+(?:_\d+)*(?:\.\d+(?:_\d+)*)?(?:[eE][+-]?\d+)?[jJ]?\b)|(\b[A-Za-z_][A-Za-z0-9_]*\b)|(->|:=|==|!=|<=|>=|\*\*|\/\/|[+\-*/%@&|^~<>!=()[\]{}.,:;])/g;

export function tokenizePython(code: string): HighlightToken[] {
  const tokens: HighlightToken[] = [];
  let lastIndex = 0;
  let prevKeyword = "";

  for (const match of code.matchAll(TOKEN_REGEX)) {
    const idx = match.index ?? 0;
    if (idx > lastIndex) {
      const gap = code.slice(lastIndex, idx);
      tokens.push({ text: gap, className: "text-white" });
      if (gap.trim() !== "") prevKeyword = "";
    }

    const [full, comment, str, decorator, num, ident, op] = match;

    if (comment) {
      tokens.push({ text: full, className: "text-neutral-500 italic" });
      prevKeyword = "";
    } else if (str) {
      tokens.push({ text: full, className: "text-emerald-400" });
      prevKeyword = "";
    } else if (decorator) {
      tokens.push({ text: full, className: "text-yellow-400" });
      prevKeyword = "";
    } else if (num) {
      tokens.push({ text: full, className: "text-amber-300" });
      prevKeyword = "";
    } else if (ident) {
      if (CONSTANTS.has(ident)) {
        tokens.push({ text: full, className: "text-rose-400 font-medium" });
        prevKeyword = "";
      } else if (KEYWORDS.has(ident)) {
        tokens.push({ text: full, className: "text-purple-400 font-medium" });
        prevKeyword = ident === "def" || ident === "class" ? ident : "";
      } else if (prevKeyword === "def" || prevKeyword === "class") {
        tokens.push({
          text: full,
          className: prevKeyword === "class" ? "text-amber-200 font-semibold" : "text-sky-400 font-semibold",
        });
        prevKeyword = "";
      } else if (BUILTINS.has(ident)) {
        tokens.push({ text: full, className: "text-cyan-400" });
        prevKeyword = "";
      } else {
        tokens.push({ text: full, className: "text-white" });
        prevKeyword = "";
      }
    } else if (op) {
      tokens.push({ text: full, className: "text-fuchsia-300" });
      prevKeyword = "";
    }

    lastIndex = idx + full.length;
  }

  if (lastIndex < code.length) {
    tokens.push({ text: code.slice(lastIndex), className: "text-white" });
  }

  return tokens;
}
