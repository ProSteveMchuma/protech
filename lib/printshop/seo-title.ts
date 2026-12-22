// Gift-set names list their contents in brackets; those stay on the page but push search titles past 60 characters.
// Short brackets such as "(white)" stay, because they tell two otherwise identical products apart.
export function productSeoTitle(product: { title: string }) {
  const name = product.title.replace(/\s*\([^)]*,[^)]*\)/g, "").trim();
  if (/kenya/i.test(name)) return name.replace(/\s+in\s+Kenya$/i, " in Nairobi, Kenya");
  const nairobi = `${name} in Nairobi, Kenya`;
  return nairobi.length <= 50 ? nairobi : `${name}, Kenya`;
}
