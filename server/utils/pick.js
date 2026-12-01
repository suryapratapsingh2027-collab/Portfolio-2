/** Return a shallow copy of obj containing only the listed keys that are defined. */
export default function pick(obj = {}, keys = []) {
  return keys.reduce((acc, k) => {
    if (Object.prototype.hasOwnProperty.call(obj, k) && obj[k] !== undefined) acc[k] = obj[k];
    return acc;
  }, {});
}
