// Each group of 20 has the same mix at either WebGL density and in the
// fallback. Positions and twinkle phases are independent of temperature.
export function starColor(index: number) {
  const slot = index % 20;
  if (slot < 10) return "#62665F"; // 50% distant
  if (slot < 15) return "#BFC3B9"; // 25% neutral
  if (slot < 18) return "#F1EEE5"; // 15% white
  return slot === 18 ? "#C2A58A" : "#C16C52"; // 5% warm, 5% infrared
}
