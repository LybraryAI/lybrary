"""Static, advisory checks for proposed Python changes. Never execute project code."""
import ast
import builtins
import json
import symtable
import sys


def runtime_table(source, file):
    # Remove conventional type-checking guards, including module-qualified forms.
    # Skip annotations when looking for new reads of type-only globals.
    tree = ast.parse(source, file)
    def guard(n):
        return ((isinstance(n, ast.Name) and n.id == "TYPE_CHECKING") or
                (isinstance(n, ast.Attribute) and n.attr == "TYPE_CHECKING"
                 and isinstance(n.value, ast.Name) and n.value.id in ("typing", "typing_extensions")))
    type_only = set()
    for node in tree.body:
        if isinstance(node, ast.If) and guard(node.test):
            for child in node.body:
                if isinstance(child, (ast.Import, ast.ImportFrom)):
                    type_only.update(a.asname or a.name.split(".")[0] for a in child.names)
    if not type_only:
        return set()
    class Runtime(ast.NodeTransformer):
        def visit_If(self, node):
            if guard(node.test):
                return node.orelse or ast.Pass()
            return self.generic_visit(node)
        def visit_arg(self, node):
            node.annotation = None
            return node
        def visit_AnnAssign(self, node):
            node.annotation = ast.Constant(None)
            return self.generic_visit(node)
        def visit_FunctionDef(self, node):
            node.returns = None
            return self.generic_visit(node)
        visit_AsyncFunctionDef = visit_FunctionDef
    runtime = ast.unparse(ast.fix_missing_locations(Runtime().visit(tree)))
    return missing(runtime, file) & type_only


def missing(source, file):
    table = symtable.symtable(source, file, "exec")
    defined = set(dir(builtins)) | {"__file__", "__cached__", "__path__", "__builtins__"}
    defined.update(s.get_name() for s in table.get_symbols()
                   if s.is_imported() or s.is_assigned() or s.is_namespace())
    pending = [table]
    result = set()
    while pending:
        scope = pending.pop()
        pending.extend(scope.get_children())
        result.update(s.get_name() for s in scope.get_symbols()
                      if s.is_global() and s.is_referenced() and s.get_name() not in defined)
    return result


def imports(tree, file, files):
    # Follow explicit top-level edges only. A function-local import is deferred.
    package = file.split("/")[:-1]
    for node in tree.body:
        if isinstance(node, ast.Import):
            candidates = [a.name for a in node.names]
        elif isinstance(node, ast.ImportFrom):
            mod = node.module or ""
            if node.level:
                if node.level > len(package):
                    continue
                mod = ".".join(package[:len(package)+1-node.level] + ([mod] if mod else []))
            candidates = [mod] + [mod+"."+a.name for a in node.names]
        else:
            continue
        for name in candidates:
            stem = name.replace(".", "/")
            for path in [stem+".py", stem+"/__init__.py"]:
                matches = [p for p in files if p == path or p.endswith("/"+path)]
                if len(matches) == 1 and matches[0] != file:
                    yield matches[0], node.lineno


def cycles(graph):
    for start in graph:
        for target in graph[start]:
            seen = set()
            stack = [target]
            while stack:
                current = stack.pop()
                if current == start:
                    yield start, target
                    break
                if current not in seen:
                    seen.add(current)
                    stack.extend(graph[current])


def check(changes):
    files = [c["file"] for c in changes]
    issues = []
    graphs = [{}, {}]
    for change in changes:
        file = change["file"]
        unknown = []
        for i, key in enumerate(("before", "after")):
            source = change[key]
            try:
                tree = ast.parse(source, file)
                names = missing(source, file) | runtime_table(source, file)
            except SyntaxError as exc:
                issues.append(dict(file=file, line=exc.lineno, kind="syntax", message=key+" "+exc.msg))
                graphs[i][file] = {}
                unknown.append(None)
                continue
            graphs[i][file] = dict(imports(tree, file, files))
            unknown.append(names)
        if None not in unknown:
            for name in sorted(unknown[1] - unknown[0])[:32]:
                line = min((n.lineno for n in ast.walk(tree) if isinstance(n, ast.Name)
                            and isinstance(n.ctx, ast.Load) and n.id == name), default=1)
                issues.append(dict(file=file, line=line, kind="unbound",
                                   message="Check new global '"+name+"' and its import or alias"))
    for src, dst in sorted(set(cycles(graphs[1])) - set(cycles(graphs[0]))):
        if dst not in graphs[0][src]:
            issues.append(dict(file=src, line=graphs[1][src][dst], kind="cycle",
                               message="Possible new top-level import cycle through "+dst))
    return dict(ok=not issues, files=files, issues=issues)


if __name__ == "__main__":
    print(json.dumps(check(json.loads(sys.stdin.buffer.read()))))

