// Generates a random 6-character uppercase room code like "A3FX9K"
// Math.random() gives a float like 0.724...
// .toString(36) converts it to base-36 (digits 0-9 + letters a-z): "0.p3kx9..."
// .slice(2, 8) cuts off the "0." prefix and takes 6 characters
// .toUpperCase() makes it look cleaner
export function generateRoomCode() {
  return Math.random().toString(36).slice(2, 8).toUpperCase()
}
