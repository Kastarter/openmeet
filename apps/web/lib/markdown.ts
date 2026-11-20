function splitTableCells(line: string) {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());
}

function isTableRow(line: string) {
  const trimmed = line.trim();
  return trimmed.startsWith("|") && trimmed.endsWith("|") && splitTableCells(trimmed).length > 1;
}

function isSeparatorRow(line: string) {
  const cells = splitTableCells(line);

  return cells.length > 1 && cells.every((cell) => /^:?-{3,}:?$/.test(cell));
}

function tableBlockToBullets(lines: string[]) {
  const headers = splitTableCells(lines[0]);
  const rows = lines.slice(2).map(splitTableCells);

  if (rows.length === 0) {
    return lines;
  }

  return rows.map((row) => {
    const values = row
      .map((value, index) => ({
        label: headers[index] || `Column ${index + 1}`,
        value,
      }))
      .filter(({ value }) => value);

    if (values.length === 0) {
      return "-";
    }

    return `- ${values
      .map(({ label, value }) => `**${label}:** ${value}`)
      .join("; ")}`;
  });
}

export function pipeTablesToBullets(markdown: string) {
  const lines = markdown.split("\n");
  const normalized: string[] = [];

  for (let index = 0; index < lines.length; index += 1) {
    if (
      index + 1 < lines.length &&
      isTableRow(lines[index]) &&
      isSeparatorRow(lines[index + 1])
    ) {
      const tableLines = [lines[index], lines[index + 1]];
      let cursor = index + 2;

      while (cursor < lines.length && isTableRow(lines[cursor])) {
        tableLines.push(lines[cursor]);
        cursor += 1;
      }

      normalized.push(...tableBlockToBullets(tableLines));
      index = cursor - 1;
      continue;
    }

    normalized.push(lines[index]);
  }

  return normalized.join("\n");
}
