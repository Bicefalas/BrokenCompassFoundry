export const capitalize = (str) => str.charAt(0).toUpperCase() + str.slice(1);

/**
 * Three diamonds per rating. Clicking the third filled diamond lowers the value to 2
 * (same behaviour as the original sheet).
 */
export function rankPips(value) {
  return [
    { value: 1, icon: "icon-diamond_black_down" },
    { value: 2, icon: value > 1 ? "icon-diamond_black_up" : "icon-diamond_white_up" },
    value > 2 ? { value: 2, icon: "icon-diamond_black_down" } : { value: 3, icon: "icon-diamond_white_down" },
  ];
}
