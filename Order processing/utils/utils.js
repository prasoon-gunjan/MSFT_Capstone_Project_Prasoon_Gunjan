function euclideanDistance(a, b) {
  return Math.sqrt(Math.pow(Number(a.x) - Number(b.x), 2) + Math.pow(Number(a.y) - Number(b.y), 2));
}
function nearestPoint(origin, points) {
  if (!points.length) return null;
  return points.map(point => ({ point, distance: euclideanDistance(origin, point) }))
    .sort((a, b) => a.distance - b.distance)[0];
}
function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}
module.exports = { euclideanDistance, nearestPoint, delay };
