// Picks a photo from the phone (or computer), crops it to a square, resizes it, compresses it
// and returns it as base64 text that fits in a Firestore document.
// Generic on purpose: the target size is a parameter, so post photos can reuse it later.
import * as ImagePicker from 'expo-image-picker';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

const QUALITY_STEPS = [0.7, 0.5, 0.35]; // tried in order until the image is small enough

// Turns a picked image into a square JPEG of `size` px, as base64. Lowers the quality step by step
// if the result is bigger than maxBytes. Returns { base64, width, height }.
async function compressToSquare(asset, size, maxBytes) {
  const side = Math.min(asset.width, asset.height);
  const crop = {
    originX: Math.floor((asset.width - side) / 2),
    originY: Math.floor((asset.height - side) / 2),
    width: side,
    height: side,
  };
  const imageRef = await ImageManipulator.manipulate(asset.uri)
    .crop(crop)
    .resize({ width: size, height: size })
    .renderAsync();

  for (const quality of QUALITY_STEPS) {
    const result = await imageRef.saveAsync({ base64: true, compress: quality, format: SaveFormat.JPEG });
    const approximateBytes = Math.ceil((result.base64.length * 3) / 4);
    if (approximateBytes <= maxBytes) return { base64: result.base64, width: size, height: size };
  }
  throw new Error('That photo is too large. Try a different one.');
}

// Opens the photo picker and returns { base64, width, height } for the chosen photo,
// or null if the user cancelled. Options: size (px, default 300), maxBytes (default 300 KB).
export async function pickSquareImage({ size = 300, maxBytes = 300 * 1024 } = {}) {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true, // lets phones show their own square crop screen first
    aspect: [1, 1],
    quality: 1,
  });
  if (result.canceled || !result.assets?.length) return null;
  return compressToSquare(result.assets[0], size, maxBytes);
}

// Turns stored base64 into something an <Image> can show.
export function toImageUri(base64) {
  return `data:image/jpeg;base64,${base64}`;
}
