
function reverseBits(x, bits) {
  let result = 0;
  for (let i = 0; i < bits; i++) {
    result = (result << 1) | (x & 1);
    x >>= 1;
  }
  return result;
}

/**
 * In-place iterative FFT.
 * @param {Float64Array} real - real parts (modified in place)
 * @param {Float64Array} imag - imaginary parts (modified in place)
 */

export function fft(real, imag) {
  const n = real.length;
  if (n === 0) return;
  if ((n & (n - 1)) !== 0) {
    throw new Error('FFT size must be a power of 2, got ' + n);
  }

  const bits = Math.log2(n);

  for (let i = 0; i < n; i++) {
    const j = reverseBits(i, bits);
    if (j > i) {
      [real[i], real[j]] = [real[j], real[i]];
      [imag[i], imag[j]] = [imag[j], imag[i]];
    }
  }

  for (let size = 2; size <= n; size *= 2) {
    const halfSize = size / 2;
    const angleStep = (-2 * Math.PI) / size;

    for (let start = 0; start < n; start += size) {
      for (let k = 0; k < halfSize; k++) {
        const angle = angleStep * k;
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);

        const evenIndex = start + k;
        const oddIndex = start + k + halfSize;

        const oddReal = real[oddIndex] * cos - imag[oddIndex] * sin;
        const oddImag = real[oddIndex] * sin + imag[oddIndex] * cos;

        real[oddIndex] = real[evenIndex] - oddReal;
        imag[oddIndex] = imag[evenIndex] - oddImag;
        real[evenIndex] += oddReal;
        imag[evenIndex] += oddImag;
      }
    }
  }
}


export function hannWindow(samples) {
  const n = samples.length;
  const windowed = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const w = 0.5 * (1 - Math.cos((2 * Math.PI * i) / (n - 1)));
    windowed[i] = samples[i] * w;
  }
  return windowed;
}

export function magnitudeSpectrum(samples, { windowFn = hannWindow } = {}) {
  const n = samples.length;
  const windowed = windowFn ? windowFn(samples) : samples;

  const real = Float64Array.from(windowed);
  const imag = new Float64Array(n);

  fft(real, imag);

  const half = n / 2;
  const magnitudes = new Float64Array(half);
  for (let i = 0; i < half; i++) {
    magnitudes[i] = Math.sqrt(real[i] * real[i] + imag[i] * imag[i]);
  }
  return magnitudes;
}


export function binToFrequency(bin, fftSize, sampleRate) {
  return (bin * sampleRate) / fftSize;
}


export function frequencyToBin(freq, fftSize, sampleRate) {
  return Math.round((freq * fftSize) / sampleRate);
}

export function spectralCentroid(magnitudes, fftSize, sampleRate) {
  let weightedSum = 0;
  let magSum = 0;
  for (let i = 0; i < magnitudes.length; i++) {
    const freq = binToFrequency(i, fftSize, sampleRate);
    weightedSum += freq * magnitudes[i];
    magSum += magnitudes[i];
  }
  return magSum === 0 ? 0 : weightedSum / magSum;
}