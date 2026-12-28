// The switch for the whole shop: true = open, false = every page says it is closed for now.
const open = false;

// The tests always check the open shop.
export const siteOpen = open || import.meta.env.MODE === "test";
