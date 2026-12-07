export interface SyntaxItem {
  name: string;
  syntax: string;
  summary: string;
  href: string;
}

export interface SyntaxCategory {
  id: string;
  title: string;
  description: string;
  items: SyntaxItem[];
}

export const SYNTAX_CATEGORIES: SyntaxCategory[] = [
  {
    id: "lexical-basics",
    title: "Lexical Structure, Identifiers & Literals",
    description: "Comments, indentation, keywords, strings, f-strings, bytes, numbers, and delimiters.",
    items: [
      { name: "Keywords & Identifiers", syntax: "False, None, True, and, as, assert, async, await, ...", href: "/docs/reference/lexical_analysis#keywords", summary: "All 35 reserved keywords and soft keywords (match, case, type, _)." },
      { name: "Numeric Literals", syntax: "42, 3.14, 0xff, 0b1010, 1_000_000, 1+2j", href: "/docs/reference/lexical_analysis#numeric-literals", summary: "Integers, floats, complex numbers, binary/octal/hex, and underscore separators." },
      { name: "Strings & f-strings", syntax: "f\"{value!r:>10}\", r\"raw\", \"\"\"multi\"\"\"", href: "/docs/reference/lexical_analysis#f-strings", summary: "String literals, escape sequences, raw strings, and formatted string literals." },
      { name: "t-strings (Template Strings)", syntax: "t\"Hello {name}\"", href: "/docs/reference/lexical_analysis#template-string-literals", summary: "PEP 750 template string literals introduced in Python 3.14/3.15." },
      { name: "Indentation & Line Structure", syntax: "4-space blocks, \\, (...)", href: "/docs/reference/lexical_analysis#indentation", summary: "Significant whitespace, logical/physical lines, and implicit continuation." },
    ],
  },
  {
    id: "operators-expressions",
    title: "Operators & Expressions",
    description: "Arithmetic, bitwise, comparison, boolean, walrus, slicing, and operator precedence.",
    items: [
      { name: "Assignment Expressions (Walrus)", syntax: "if (n := len(a)) > 10:", href: "/docs/reference/expressions#assignment-expressions", summary: "Bind and return a value inside an expression." },
      { name: "Arithmetic & Matrix Operators", syntax: "+, -, *, @, /, //, %, **", href: "/docs/reference/expressions#binary-arithmetic-operations", summary: "Standard arithmetic, floor division, modulo, power, and @ matrix multiply." },
      { name: "Bitwise & Shift Operators", syntax: "&, |, ^, ~, <<, >>", href: "/docs/reference/expressions#binary-bitwise-operations", summary: "Bitwise AND, OR, XOR, NOT, and bit shifts." },
      { name: "Comparisons & Chaining", syntax: "a < b <= c, is, is not, in, not in", href: "/docs/reference/expressions#comparisons", summary: "Value equality, identity, membership, and chained comparisons." },
      { name: "Conditional Expression (Ternary)", syntax: "x if cond else y", href: "/docs/reference/expressions#conditional-expressions", summary: "Inline conditional evaluation." },
      { name: "Lambda Expressions", syntax: "lambda x, y=1: x + y", href: "/docs/reference/expressions#lambda", summary: "Anonymous inline single-expression functions." },
      { name: "Slicings & Subscriptions", syntax: "seq[start:stop:step]", href: "/docs/reference/expressions#slicings", summary: "Indexing and strided slicing on sequences and mappings." },
      { name: "Comprehensions & Generators", syntax: "[x*2 for x in it if x > 0]", href: "/docs/reference/expressions#displays-for-lists-sets-and-dictionaries", summary: "List, set, dict comprehensions and generator expressions." },
      { name: "Yield & Await Expressions", syntax: "yield val, yield from sub, await coro", href: "/docs/reference/expressions#yield-expressions", summary: "Generator suspension, delegation, and coroutine awaiting." },
      { name: "Operator Precedence Table", syntax: "(...) -> ** -> * -> + -> == -> not -> and -> or", href: "/docs/reference/expressions#operator-precedence", summary: "Complete precedence and associativity order." },
    ],
  },
  {
    id: "simple-statements",
    title: "Simple Statements",
    description: "Single-line statements for assignment, control transfer, imports, assertions, and type aliases.",
    items: [
      { name: "Assignment & Unpacking", syntax: "a, *rest, b = seq", href: "/docs/reference/simple_stmts#assignment-statements", summary: "Target binding, starred unpacking, and augmented assignment (+=, |=, etc.)." },
      { name: "Annotated Assignment", syntax: "count: int = 0", href: "/docs/reference/simple_stmts#annotated-assignment-statements", summary: "Variable type annotations with optional runtime initialization." },
      { name: "The type Statement", syntax: "type Point[T] = tuple[T, T]", href: "/docs/reference/simple_stmts#the-type-statement", summary: "Lazy type alias declarations with PEP 695 type parameters." },
      { name: "return, yield, raise, assert", syntax: "raise Err() from cause", href: "/docs/reference/simple_stmts#the-raise-statement", summary: "Function returns, exception raising/chaining, and debug assertions." },
      { name: "import & from ... import", syntax: "from pkg import mod as m", href: "/docs/reference/simple_stmts#the-import-statement", summary: "Absolute and relative module imports." },
      { name: "global & nonlocal", syntax: "global x; nonlocal y", href: "/docs/reference/simple_stmts#the-global-statement", summary: "Lexical scope binding declarations." },
      { name: "pass, del, break, continue", syntax: "del obj[key]", href: "/docs/reference/simple_stmts#the-del-statement", summary: "No-op placeholder, target deletion, and loop control." },
    ],
  },
  {
    id: "compound-statements",
    title: "Compound Statements & Control Flow",
    description: "Conditionals, loops, pattern matching, exceptions, context managers, functions, and classes.",
    items: [
      { name: "if / elif / else", syntax: "if cond: ... elif ...: ... else: ...", href: "/docs/reference/compound_stmts#the-if-statement", summary: "Multi-branch conditional execution." },
      { name: "for / while / else Loops", syntax: "for item in iterable: ... else: ...", href: "/docs/reference/compound_stmts#the-for-statement", summary: "Iteration and condition loops with optional no-break else clause." },
      { name: "Structural Pattern Matching", syntax: "match subject: case Point(x, y) if x > 0:", href: "/docs/reference/compound_stmts#the-match-statement", summary: "Literal, capture, sequence, mapping, class, OR (|), and guard patterns." },
      { name: "try / except / except* / finally", syntax: "try: ... except* ValueError as eg: ...", href: "/docs/reference/compound_stmts#the-try-statement", summary: "Exception handling, ExceptionGroup (except*), else, and finally cleanup." },
      { name: "with Context Managers", syntax: "with open(f) as fp, lock:", href: "/docs/reference/compound_stmts#the-with-statement", summary: "Deterministic resource setup and teardown." },
      { name: "Function Definitions & Decorators", syntax: "@dec\ndef fn[T](a, /, b, *, c=1, **kw) -> T:", href: "/docs/reference/compound_stmts#function-definitions", summary: "Positional-only (/), keyword-only (*), *args, **kwargs, defaults, and decorators." },
      { name: "Class Definitions", syntax: "class Child[T](Base, metaclass=Meta):", href: "/docs/reference/compound_stmts#class-definitions", summary: "Inheritance, metaclasses, generic type parameters, and decorators." },
      { name: "Async Statements", syntax: "async def, async for, async with", href: "/docs/reference/compound_stmts#coroutines", summary: "Native coroutines, asynchronous iterators, and async context managers." },
    ],
  },
  {
    id: "data-model-builtins",
    title: "Data Model, Dunder Methods & Built-ins",
    description: "Object model, special methods, built-in types, and all 71+ built-in functions.",
    items: [
      { name: "Special (Dunder) Methods", syntax: "__init__, __repr__, __iter__, __getitem__, __enter__", href: "/docs/reference/datamodel#special-method-names", summary: "Customize object creation, operators, iteration, attributes, and descriptors." },
      { name: "Built-in Functions (A-Z)", syntax: "len(), range(), enumerate(), zip(), map(), sorted(), ...", href: "/docs/library/functions", summary: "Every built-in function in Python 3.15." },
      { name: "Built-in Types", syntax: "int, float, str, list, tuple, dict, set, bytes", href: "/docs/library/stdtypes", summary: "Complete reference for sequences, mappings, sets, and numeric types." },
      { name: "Built-in Exceptions", syntax: "Exception, ValueError, TypeError, ExceptionGroup", href: "/docs/library/exceptions", summary: "Full exception class hierarchy." },
      { name: "Full EBNF Grammar", syntax: "Python 3.15 PEG Grammar", href: "/docs/reference/grammar", summary: "The complete machine-readable PEG grammar of Python 3.15." },
    ],
  },
];
