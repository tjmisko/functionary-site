/**
 * Struct-shaped type popovers and Rust declarations, from heroFlowData's
 * types. The Canvas's wire popovers use these; they follow the Outline's
 * popover (HeroOutline.astro): `struct Name {` then a field a line, an enum
 * field's values under it, and a builtin as its one-line description.
 * The HTML is set as innerHTML, so its classes (tp-*) are styled globally
 * by the component that shows it.
 */
import { types, builtins, type Field, type TypeDecl } from "./heroFlowData";

export type TypeRef = {
  /** A declared type, a builtin (Document, Text), or a primitive (String). */
  type: string;
  /** A container around the type: "Table" shows Table<Type> above its struct. */
  wrap?: string;
  /** Words for what the value is here, e.g. "the prompt". */
  note?: string;
};

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** A type's fields; Matched spells out the Finding fields it carries, as the Outline does. */
export function fieldsOf(t: string): Field[] {
  const own = (types[t]?.fields ?? []).filter((f) => f.name !== "…");
  return t === "Matched" ? [...(types.Finding.fields ?? []), ...own] : own;
}

/** The enum a field's type names (`Change`, `Result<Basis>`), if any. */
export function enumOf(fieldType: string): TypeDecl | undefined {
  const name = fieldType.replace(/^Result<(\w+)>$/, "$1");
  return types[name]?.kind === "enum" ? types[name] : undefined;
}

/** `wrap<Type>` or `Type`, as text. */
export const typeName = (r: TypeRef) => (r.wrap ? `${r.wrap}<${r.type}>` : r.type);

const line = (html: string, cls = "") => `<span class="tp-line${cls ? ` ${cls}` : ""}">${html}</span>`;
const name = (t: string) => `<b>${esc(t)}</b>`;

/** The popover's body for a type: its container, then the struct, enum or builtin, then the note. */
export function typePopHtml(r: TypeRef): string {
  const out: string[] = [];
  if (r.wrap) out.push(line(`<span class="tp-wrap">${esc(r.wrap)}&lt;</span>${name(r.type)}<span class="tp-wrap">&gt;</span>`, "tp-head"));
  const decl = types[r.type];
  if (decl?.kind === "struct") {
    out.push(line(`<span class="tp-kw">struct</span> ${name(r.type)} {`));
    for (const f of fieldsOf(r.type)) {
      out.push(line(`${esc(f.name)}: <span class="tp-ty">${esc(f.type)}</span>`, "tp-field"));
      const e = enumOf(f.type);
      if (e) out.push(line(esc(e.variants!.join(" | ")), "tp-field tp-vals"));
    }
    out.push(line("}"));
  } else if (decl?.kind === "enum") {
    out.push(line(`<span class="tp-kw">enum</span> ${name(r.type)} { ${esc(decl.variants!.join(", "))} }`));
  } else if (!r.wrap) {
    const desc = builtins[r.type];
    out.push(line(`${name(r.type)}${desc ? `: <span class="tp-ty">${esc(desc)}</span>` : ""}`));
  }
  if (r.note) out.push(line(esc(r.note), "tp-note"));
  return out.join("");
}

/** The type declarations at the top of flow.rs, as Rust: structs a field a line, enums on one line. */
export function rustDecls(): string[] {
  const lines: string[] = [];
  for (const d of Object.values(types)) {
    if (d.kind === "enum") {
      lines.push(`enum ${d.name} { ${d.variants!.join(", ")} }`, "");
      continue;
    }
    lines.push(`struct ${d.name} {`, ...fieldsOf(d.name).map((f) => `    ${f.name}: ${f.type},`), "}", "");
  }
  lines.pop();
  return lines;
}
