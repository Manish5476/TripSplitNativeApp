import React, { useMemo } from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import Svg, { Rect, G } from 'react-native-svg';
import * as Clipboard from 'expo-clipboard';
import { Typography } from '../ui/Typography';
import AppIcon from '../common/AppIcon';
import { useTheme } from '../../providers/ThemeProvider';
import { haptics } from '../../utils/haptics';
import { showToast } from '../../utils/toast';

interface VoucherQRCodeProps {
  /** The unique booking reference or verification token */
  code: string;
  /** Overall pixel size of the QR grid */
  size?: number;
  /** Subtitle displayed above the QR code */
  label?: string;
}

const GRID_SIZE = 21; // Standard Version 1 QR code matrix dimension

/**
 * Computes a deterministic pseudo-random 21x21 QR code matrix based on the input code string.
 * Renders authentic corner finder patterns (7x7) and timing tracks to look and feel
 * like an official airline/hotel digital pass.
 */
function generateVoucherMatrix(code: string): boolean[][] {
  const matrix: boolean[][] = Array.from({ length: GRID_SIZE }, () =>
    Array(GRID_SIZE).fill(false),
  );

  // Helper: Stamp 7x7 Finder Pattern with 1px quiet zone
  const drawFinder = (startX: number, startY: number) => {
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 7; c++) {
        // Outer 7x7 border OR inner 3x3 core
        if (
          r === 0 ||
          r === 6 ||
          c === 0 ||
          c === 6 ||
          (r >= 2 && r <= 4 && c >= 2 && c <= 4)
        ) {
          matrix[startY + r][startX + c] = true;
        } else {
          matrix[startY + r][startX + c] = false;
        }
      }
    }
  };

  // 1. Top-Left Finder
  drawFinder(0, 0);
  // 2. Top-Right Finder
  drawFinder(GRID_SIZE - 7, 0);
  // 3. Bottom-Left Finder
  drawFinder(0, GRID_SIZE - 7);

  // 4. Timing tracks
  for (let i = 8; i < GRID_SIZE - 8; i++) {
    matrix[6][i] = i % 2 === 0;
    matrix[i][6] = i % 2 === 0;
  }

  // 5. Deterministic hash-based data fill for interior cells
  let hash = 0;
  for (let i = 0; i < code.length; i++) {
    hash = (hash << 5) - hash + code.charCodeAt(i);
    hash |= 0;
  }

  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      // Skip finder zones
      const inTopLeft = r < 8 && c < 8;
      const inTopRight = r < 8 && c >= GRID_SIZE - 8;
      const inBottomLeft = r >= GRID_SIZE - 8 && c < 8;
      const isTimingTrack = r === 6 || c === 6;

      if (!inTopLeft && !inTopRight && !inBottomLeft && !isTimingTrack) {
        // Linear congruential generator step
        hash = (hash * 1664525 + 1013904223) | 0;
        matrix[r][c] = (hash & 1) === 1;
      }
    }
  }

  return matrix;
}

export function VoucherQRCode({
  code,
  size = 180,
  label = 'DIGITAL CHECK-IN VOUCHER',
}: VoucherQRCodeProps) {
  const theme = useTheme();
  const matrix = useMemo(() => generateVoucherMatrix(code), [code]);
  const cellSize = size / GRID_SIZE;

  const handleCopyCode = async () => {
    try {
      haptics.light();
      await Clipboard.setStringAsync(code);
      showToast.success(
        'Voucher Code Copied',
        `Reference #${code} copied to clipboard`,
      );
    } catch {}
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <AppIcon name="shield-check" size={14} color={theme.colors.success} />
        <Typography
          variant="caption"
          weight="bold"
          style={{
            color: theme.colors.success,
            letterSpacing: 0.8,
            marginLeft: 5,
          }}
        >
          {label}
        </Typography>
      </View>

      {/* High-contrast QR Scanner Frame */}
      <View
        style={[
          styles.qrWrapper,
          {
            width: size + 24,
            height: size + 24,
            borderColor: theme.colors.borderLight,
          },
        ]}
      >
        <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <G>
            {matrix.map((row, r) =>
              row.map((filled, c) => {
                if (!filled) return null;
                return (
                  <Rect
                    key={`${r}-${c}`}
                    x={c * cellSize}
                    y={r * cellSize}
                    width={cellSize + 0.15}
                    height={cellSize + 0.15}
                    fill="#0F172A"
                  />
                );
              }),
            )}
          </G>
        </Svg>
      </View>

      {/* Human-Readable Code + 1-Tap Copy Action */}
      <TouchableOpacity
        onPress={handleCopyCode}
        activeOpacity={0.7}
        style={[
          styles.codePill,
          {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.borderLight,
          },
        ]}
      >
        <Typography
          variant="caption"
          weight="bold"
          style={{
            color: theme.colors.textPrimary,
            letterSpacing: 1.2,
            fontFamily: 'monospace',
          }}
        >
          #{code}
        </Typography>
        <View style={styles.copyIcon}>
          <AppIcon name="copy" size={12} color={theme.colors.textSecondary} />
        </View>
      </TouchableOpacity>

      <Typography
        variant="caption"
        style={{
          color: theme.colors.textTertiary,
          fontSize: 11,
          marginTop: 6,
          textAlign: 'center',
        }}
      >
        Tap code to copy or show QR upon arrival
      </Typography>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 14,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  qrWrapper: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 3,
  },
  codePill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    marginTop: 12,
    gap: 8,
  },
  copyIcon: {
    paddingLeft: 4,
  },
});
