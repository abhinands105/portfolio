
export interface ParticleData {
  positions: Float32Array;
  original: Float32Array;
  velocities: Float32Array;
  colors: Float32Array;
}

export function generateParticles(imageData: ImageData, step = 1): ParticleData {
  const pixels = imageData.data;

  const width = imageData.width;
  const height = imageData.height;

  const positions: number[] = [];
  const colors: number[] = [];


  const SCALE = 190;

  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < width; x += step) {
      const index = (y * width + x) * 4;

      const r = pixels[index];
      const g = pixels[index + 1];
      const b = pixels[index + 2];
      const a = pixels[index + 3];
 


      const brightness = (r + g + b) / 3;

      if (a < 35) continue;

      if (brightness < 20) continue;

      const px = (x - width / 2) / SCALE;
      const py = -(y - height / 2) / SCALE;
      const depth = 1 - (px / 2.25) ** 2 - ((py - .45) / 3) ** 2;
      const pz = .72 * Math.sqrt(Math.max(0, depth)) + (Math.random() - .5) * .07;

      positions.push(px, py, pz);
      colors.push(r / 255, g / 255, b / 255);
    }
  }

  return {
    positions: new Float32Array(positions),
    original: new Float32Array(positions),
    velocities: new Float32Array(positions.length),
    colors: new Float32Array(colors),
  };
}
