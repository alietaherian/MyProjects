export const flattenCategoryOptions = (nodes, level = 0) => {
  const rows = [];
  (nodes || []).forEach((node) => {
    if (node?.isActive === false) return;
    rows.push({
      value: String(node._id),
      label: `${"—".repeat(level)}${level ? " " : ""}${node.title}`,
    });
    if (node.children?.length) {
      rows.push(...flattenCategoryOptions(node.children, level + 1));
    }
  });
  return rows;
};
