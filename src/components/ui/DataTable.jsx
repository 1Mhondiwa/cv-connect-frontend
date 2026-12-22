// `columns`: [{ header, cell(row), align? }]
const DataTable = ({ caption, columns, rows, rowKey }) => (
  <div className="ui-table">
    <table>
      <caption className="visually-hidden">{caption}</caption>
      <thead>
        <tr>{columns.map(({ header, align }) => <th key={header} scope="col" style={{ textAlign: align }}>{header}</th>)}</tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row[rowKey]}>
            {columns.map(({ header, cell, align }) => (
              <td key={header} data-label={header} style={{ textAlign: align }}><div>{cell(row) ?? '–'}</div></td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export default DataTable;
