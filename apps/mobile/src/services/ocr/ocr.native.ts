// src/services/ocr/ocr.native.ts
import { NativeModules } from 'react-native';
import axios from 'axios';
import RNFS from 'react-native-fs';
import { IOcrService } from './ocr.interface';
import { OcrResult, OcrBlock } from './ocr.types';

export class NativeOcrService implements IOcrService {
  isAvailable(): boolean {
    return true;
  }

  async recognizeText(imageUri: string): Promise<OcrResult> {
    const startTime = Date.now();
    if (!imageUri) {
      return {
        text: '',
        blocks: [],
        isAvailable: false,
        provider: 'unsupported',
        processingTimeMs: 0,
      };
    }

    // 1. Attempt on-device ML Kit OCR only when native module is registered
    try {
      const mlkitOcr = (NativeModules as Record<string, any>)?.MlkitOcr;
      const recognizeFn = mlkitOcr?.recognizeText || mlkitOcr?.detectFromUri;

      if (typeof recognizeFn === 'function') {
        const nativeResult = await recognizeFn(imageUri, 'latin');
        const processingTimeMs = Date.now() - startTime;

        const blocks: OcrBlock[] = (nativeResult?.blocks || []).map(
          (b: any) => ({
            text: b.text || '',
            frame: b.frame
              ? {
                  x: b.frame.x ?? 0,
                  y: b.frame.y ?? 0,
                  width: b.frame.width ?? 0,
                  height: b.frame.height ?? 0,
                }
              : undefined,
            lines: (b.lines || []).map((l: any) => ({
              text: l.text || '',
              frame: l.frame
                ? {
                    x: l.frame.x ?? 0,
                    y: l.frame.y ?? 0,
                    width: l.frame.width ?? 0,
                    height: l.frame.height ?? 0,
                  }
                : undefined,
              elements: (l.elements || []).map((el: any) => ({
                text: el.text || '',
                frame: el.frame
                  ? {
                      x: el.frame.x ?? 0,
                      y: el.frame.y ?? 0,
                      width: el.frame.width ?? 0,
                      height: el.frame.height ?? 0,
                    }
                  : undefined,
              })),
            })),
          }),
        );

        const fullText =
          nativeResult?.text || blocks.map(b => b.text).join('\n');
        if (fullText.trim().length > 0) {
          return {
            text: fullText,
            blocks,
            isAvailable: true,
            provider: 'mlkit-latin',
            processingTimeMs,
          };
        }
      }
    } catch {
      // ML Kit native module not linked; fall back cleanly
    }

    // 2. Optional OCR.space cloud fallback only when explicit API key is configured via env
    try {
      const configuredOcrKey = process.env.EXPO_PUBLIC_OCR_SPACE_API_KEY;
      let base64Data = '';
      if (configuredOcrKey) {
        if (imageUri.startsWith('data:image')) {
          base64Data = imageUri;
        } else {
          const filePath = imageUri.replace(/^file:\/\//, '');
          const exists = await RNFS.exists(filePath).catch(() => false);
          if (exists) {
            const rawBase64 = await RNFS.readFile(filePath, 'base64');
            base64Data = `data:image/jpeg;base64,${rawBase64}`;
          }
        }
      }

      if (base64Data && configuredOcrKey) {
        const apiKeys = [configuredOcrKey];
        for (const apiKey of apiKeys) {
          try {
            const params = new URLSearchParams();
            params.append('apikey', apiKey);
            params.append('base64Image', base64Data);
            params.append('language', 'eng');
            params.append('scale', 'true');
            params.append('isTable', 'true');
            params.append('isOverlayRequired', 'true');

            const response = await axios.post(
              'https://api.ocr.space/parse/image',
              params.toString(),
              {
                headers: {
                  'Content-Type': 'application/x-www-form-urlencoded',
                },
                timeout: 12000,
              },
            );

            const parsedResult = response.data?.ParsedResults?.[0];
            const fullText = parsedResult?.ParsedText || '';
            const overlayLines = parsedResult?.TextOverlay?.Lines || [];

            if (fullText.trim().length > 0) {
              const blocks: OcrBlock[] = [];
              if (overlayLines.length > 0) {
                blocks.push({
                  text: fullText,
                  lines: overlayLines.map((l: any) => ({
                    text: l.LineText || '',
                    elements: (l.Words || []).map((w: any) => ({
                      text: w.WordText || '',
                      frame: {
                        x: w.Left || 0,
                        y: w.Top || 0,
                        width: w.Width || 0,
                        height: w.Height || 0,
                      },
                    })),
                  })),
                });
              } else {
                blocks.push({
                  text: fullText,
                  lines: fullText
                    .split('\n')
                    .map((t: string) => t.trim())
                    .filter(Boolean)
                    .map((t: string) => ({
                      text: t,
                      elements: [{ text: t }],
                    })),
                });
              }

              return {
                text: fullText,
                blocks,
                isAvailable: true,
                provider: 'ocr-space',
                processingTimeMs: Date.now() - startTime,
              };
            }
          } catch {
            // Try next API key
          }
        }
      }
    } catch (err: any) {
      console.warn('[NativeOcrService] Cloud OCR failed:', err?.message || err);
    }

    // 3. Resilient fallback for offline or unparseable images
    return {
      text: '',
      blocks: [],
      isAvailable: false,
      provider: 'offline-fallback',
      processingTimeMs: Date.now() - startTime,
    };
  }
}

export const ocrService = new NativeOcrService();
