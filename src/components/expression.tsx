export function Expression({ text }: { text: string }) {
  return text.split(/(×)/).map((part, index) =>
    part === "×" ? <span className="multiplication-sign" key={index}>×</span> : part,
  );
}
