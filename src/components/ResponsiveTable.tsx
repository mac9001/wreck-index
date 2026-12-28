import type { CSSProperties, ReactNode } from 'react';
import { useId } from 'react';

interface Props {
  caption: string;
  headers: string[];
  rows: Array<{
    key: string;
    header: ReactNode;
    cells: ReactNode[];
    numericIndices?: number[];
  }>;
}

export function ResponsiveTable({ caption, headers, rows }: Props) {
  const captionId = useId();
  const labelVars: Record<string, string> = {};
  headers.forEach((h, i) => {
    labelVars[`--label-${i + 1}`] = `"${h.replaceAll('"', '\\"')}"`;
  });

  return (
    <div tabIndex={0} role="region" aria-labelledby={captionId} className="table-wrapper">
      <table className="data-table responsive-table" style={labelVars as CSSProperties}>
        <caption id={captionId} className="table-caption">
          {caption}
        </caption>
        <thead>
          <tr>
            {headers.map((h) => (
              <th key={h} scope="col">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.key}>
              <th scope="row">{r.header}</th>
              {r.cells.map((cell, idx) => (
                <td key={`${r.key}-${idx}`} className={r.numericIndices?.includes(idx + 1) ? 'num' : undefined}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
