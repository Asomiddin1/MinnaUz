import * as Speech from 'expo-speech';

export function playJapaneseAudio(text: string): void {
  const clean = text?.trim();
  if (!clean) return;

  try {
    Speech.stop();
    Speech.speak(clean, {
      language: 'ja-JP',
      rate: 0.85,
    });
  } catch {
    // Ignore speech synthesis errors on unsupported devices.
  }
}
