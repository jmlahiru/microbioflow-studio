import { ProtocolSchema, StepNode } from '../types/diagram';
import { MICRO_ICONS } from '../data/microIcons';
import { calculateIllustrationArrow, ILLUSTRATION_ICON_SIZE, ILLUSTRATION_TEXT_WIDTH } from './layout';

export interface ExportOptions {
  format: 'jpeg' | 'png' | 'json';
  dpiScale: number; // 1 = 72 dpi, 2 = 150 dpi, 3 = 300 dpi (publication standard)
  filename: string;
  includeHeader: boolean;
  includeFigureLegend: boolean;
  backgroundColor: string;
}

export const THEME_PALETTES = {
  'nature-blue': {
    primary: '#1e40af',
    primaryLight: '#3b82f6',
    accent: '#0284c7',
    badgeBg: '#1e40af',
    badgeText: '#ffffff',
    branchBg: '#e0f2fe',
    branchText: '#0369a1',
    cardBorder: '#93c5fd',
    arrowColor: '#2563eb'
  },
  'asm-emerald': {
    primary: '#065f46',
    primaryLight: '#059669',
    accent: '#0d9488',
    badgeBg: '#065f46',
    badgeText: '#ffffff',
    branchBg: '#d1fae5',
    branchText: '#047857',
    cardBorder: '#6ee7b7',
    arrowColor: '#059669'
  },
  'cell-slate': {
    primary: '#1e293b',
    primaryLight: '#475569',
    accent: '#334155',
    badgeBg: '#1e293b',
    badgeText: '#ffffff',
    branchBg: '#f1f5f9',
    branchText: '#334155',
    cardBorder: '#cbd5e1',
    arrowColor: '#475569'
  },
  'crisp-monochrome': {
    primary: '#09090b',
    primaryLight: '#27272a',
    accent: '#52525b',
    badgeBg: '#09090b',
    badgeText: '#ffffff',
    branchBg: '#f4f4f5',
    branchText: '#18181b',
    cardBorder: '#a1a1aa',
    arrowColor: '#18181b'
  },
  'vibrant-purple': {
    primary: '#5b21b6',
    primaryLight: '#7c3aed',
    accent: '#9333ea',
    badgeBg: '#5b21b6',
    badgeText: '#ffffff',
    branchBg: '#f3e8ff',
    branchText: '#6b21a8',
    cardBorder: '#c4b5fd',
    arrowColor: '#7c3aed'
  },
  'amber-warm': {
    primary: '#92400e',
    primaryLight: '#d97706',
    accent: '#b45309',
    badgeBg: '#92400e',
    badgeText: '#ffffff',
    branchBg: '#fef3c7',
    branchText: '#92400e',
    cardBorder: '#fcd34d',
    arrowColor: '#d97706'
  }
};

/**
 * Publication-Grade Canvas Export Engine (300 DPI)
 */
export async function exportDiagram(schema: ProtocolSchema, options: ExportOptions): Promise<void> {
  if (options.format === 'json') {
    const jsonStr = JSON.stringify(schema, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    downloadBlob(blob, `${options.filename || 'microbiology_schema'}.json`);
    return;
  }

  if (schema.steps.length === 0) {
    throw new Error('Canvas is empty. Add steps to your protocol before exporting.');
  }

  const CARD_WIDTH = 270;
  const CARD_BASE_HEIGHT = 220; // approximate depending on conditions
  const illustration = schema.diagramMode === 'illustration';
  const fontScale = schema.fontScale ?? 1;
  const textWidth = illustration ? ILLUSTRATION_TEXT_WIDTH : CARD_WIDTH - 24;
  const textTop = illustration ? ILLUSTRATION_ICON_SIZE + 8 : 104;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not initialize 2D rendering canvas context.');

  const figureText = new Map<string, FigureTextBlock[]>();
  const stepHeights = new Map<string, number>();
  for (const step of schema.steps) {
    const labels = [
      { text: step.title, font: `bold ${12 * fontScale}px sans-serif`, color: '#0f172a', condition: false },
      { text: step.subtitle, font: `${11 * fontScale}px sans-serif`, color: '#475569', condition: false },
      ...(step.conditions ?? []).map(condition => ({
        text: `${condition.label}: ${condition.value}`, font: `${(illustration ? 9 : 10) * fontScale}px sans-serif`, color: '#475569', condition: true
      }))
    ];
    const lineHeight = 16 * fontScale;
    const blocks = labels.filter(label => label.text.trim()).map(label => {
      const lines = measureTextLines(ctx, label.text, label.font, textWidth - 16);
      return { ...label, lines, lineHeight, height: lines.length * lineHeight + 8 };
    });
    figureText.set(step.id, blocks);
    const textHeight = blocks.reduce((height, block) => height + block.height + 4, 0);
    stepHeights.set(step.id, Math.max(illustration ? 0 : CARD_BASE_HEIGHT, textTop + textHeight));
  }

  // Calculate Diagram Bounding Box
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  schema.steps.forEach(step => {
    const cardHeight = stepHeights.get(step.id)!;

    if (step.x < minX) minX = step.x;
    if (step.y < minY) minY = step.y;
    if (step.x + CARD_WIDTH > maxX) maxX = step.x + CARD_WIDTH;
    if (step.y + cardHeight > maxY) maxY = step.y + cardHeight;
  });

  const padding = 60;
  const contentWidth = Math.max(800, maxX - minX + (padding * 2));
  const headerFont = `bold ${20 * fontScale}px sans-serif`;
  const legendFont = `italic ${12 * fontScale}px sans-serif`;
  const headerLines = options.includeHeader
    ? measureTextLines(ctx, schema.title || 'Microbiology Experimental Protocol Schematic', headerFont, contentWidth - 2 * padding)
    : [];
  const legendLines = options.includeFigureLegend && schema.figureCaption
    ? measureTextLines(ctx, `Figure Caption: ${schema.figureCaption}`, legendFont, contentWidth - 2 * padding)
    : [];
  const headerHeight = headerLines.length ? headerLines.length * 26 * fontScale + 44 : 0;
  const legendHeight = legendLines.length ? legendLines.length * 17 * fontScale + 36 : 0;
  const contentHeight = (maxY - minY) + (padding * 2) + headerHeight + legendHeight;

  const scale = options.dpiScale || 3; // 3x = 300 DPI publication quality

  canvas.width = contentWidth * scale;
  canvas.height = contentHeight * scale;

  ctx.scale(scale, scale);

  // Background Fill
  ctx.fillStyle = options.backgroundColor || '#ffffff';
  ctx.fillRect(0, 0, contentWidth, contentHeight);

  // Subtle border or background framing
  const palette = THEME_PALETTES[schema.theme] || THEME_PALETTES['nature-blue'];

  // Draw Figure Header if requested
  let currentTop = padding;
  if (headerLines.length) {
    ctx.font = headerFont;
    ctx.fillStyle = '#0f172a';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    headerLines.forEach((line, index) => ctx.fillText(line, padding, currentTop + index * 26 * fontScale));

    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(padding, currentTop + headerHeight - 26);
    ctx.lineTo(contentWidth - padding, currentTop + headerHeight - 26);
    ctx.stroke();

    currentTop += headerHeight;
  }

  // Diagram coordinate transformation offset
  const offsetX = padding - minX;
  const offsetY = currentTop - minY;

  // 1. Draw Directional Connector Arrows & Branch Badges
  schema.steps.forEach(parent => {
    if (!parent.next || parent.next.length === 0) return;

    parent.next.forEach(childId => {
      const child = schema.steps.find(s => s.id === childId);
      if (!child) return;

      if (illustration) {
        const arrow = calculateIllustrationArrow(parent, child, schema.arrowStyle);
        ctx.save();
        ctx.translate(offsetX, offsetY);
        ctx.strokeStyle = palette.arrowColor;
        ctx.lineWidth = 2.8;
        ctx.lineCap = 'round';
        ctx.stroke(new Path2D(arrow.pathData));
        ctx.save();
        ctx.translate(arrow.endX, arrow.endY);
        ctx.rotate(arrow.endAngle);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-10, -4);
        ctx.lineTo(-10, 4);
        ctx.closePath();
        ctx.fillStyle = palette.arrowColor;
        ctx.fill();
        ctx.restore();
        if (child.branchLabel) {
          ctx.font = `bold ${10 * fontScale}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          const width = ctx.measureText(child.branchLabel).width + 16;
          ctx.fillStyle = palette.branchBg;
          const height = 10 * fontScale + 10;
          drawRoundRect(ctx, arrow.midX - width / 2, arrow.midY - height / 2, width, height, 10, true, false);
          ctx.fillStyle = palette.branchText;
          ctx.fillText(child.branchLabel, arrow.midX, arrow.midY);
        }
        ctx.restore();
        return;
      }

      const pHeight = stepHeights.get(parent.id)!;
      const cHeight = stepHeights.get(child.id)!;

      const startX = parent.x + CARD_WIDTH + offsetX;
      const startY = parent.y + (pHeight / 2) + offsetY;
      const endX = child.x + offsetX;
      const endY = child.y + (cHeight / 2) + offsetY;

      const deltaX = endX - startX;
      const controlDist = Math.max(Math.abs(deltaX) * 0.45, 50);

      // Draw smooth Bezier curve
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      if (schema.arrowStyle === 'orthogonal') {
        const midX = (startX + endX) / 2;
        ctx.lineTo(midX, startY);
        ctx.lineTo(midX, endY);
        ctx.lineTo(endX, endY);
      } else {
        ctx.bezierCurveTo(startX + controlDist, startY, endX - controlDist, endY, endX, endY);
      }

      ctx.strokeStyle = palette.arrowColor;
      ctx.lineWidth = 2.8;
      ctx.lineCap = 'round';
      ctx.stroke();

      // Draw Directional Arrowhead
      const headlen = 10;
      ctx.beginPath();
      ctx.moveTo(endX, endY);
      ctx.lineTo(endX - headlen, endY - 6);
      ctx.lineTo(endX - headlen, endY + 6);
      ctx.closePath();
      ctx.fillStyle = palette.arrowColor;
      ctx.fill();

      // Draw Branch Label if exists
      if (child.branchLabel) {
        const midX = (startX + endX) / 2;
        const midY = (startY + endY) / 2 - 8;

        ctx.font = `bold ${10 * fontScale}px sans-serif`;
        const textWidth = ctx.measureText(child.branchLabel).width;
        const badgeW = textWidth + 16;
        const badgeH = 10 * fontScale + 10;

        // Badge pill background
        ctx.fillStyle = palette.branchBg;
        ctx.strokeStyle = palette.cardBorder;
        ctx.lineWidth = 1;
        drawRoundRect(ctx, midX - (badgeW / 2), midY - badgeH / 2, badgeW, badgeH, 10, true, true);

        ctx.fillStyle = palette.branchText;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(child.branchLabel, midX, midY);
      }
    });
  });

  // 2. Preload all SVG Icons using Data URIs with explicit intrinsic dimensions
  const iconImages: Record<string, HTMLImageElement> = {};
  const iconLoadPromises = schema.steps.map(step => {
    return new Promise<void>(resolve => {
      const iconDef = MICRO_ICONS[step.icon] || MICRO_ICONS['petri-streak'] || Object.values(MICRO_ICONS)[0];
      if (!iconDef || !iconDef.svg) {
        resolve();
        return;
      }

      // Prepare SVG with explicit xmlns, width, height, and stroke color for canvas rendering
      let preparedSvg = iconDef.svg.trim();
      if (!preparedSvg.includes('xmlns=')) {
        preparedSvg = preparedSvg.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
      }
      if (!preparedSvg.includes('width=')) {
        preparedSvg = preparedSvg.replace('<svg', '<svg width="48" height="48"');
      }
      if (!preparedSvg.includes('height=')) {
        preparedSvg = preparedSvg.replace('<svg', '<svg height="48"');
      }
      // Replace currentColor with dark slate stroke so it renders clearly in isolated Image context
      preparedSvg = preparedSvg.replace(/currentColor/g, '#0f172a');

      const img = new Image();
      let settled = false;

      const finish = async () => {
        if (settled) return;
        settled = true;
        try {
          if ('decode' in img) {
            await img.decode();
          }
        } catch {
          // ignore decode rejection, image will still paint if valid
        }
        iconImages[step.id] = img;
        resolve();
      };

      img.onload = () => finish();
      img.onerror = (e) => {
        console.warn(`Could not load icon for step ${step.id}:`, e);
        if (!settled) {
          settled = true;
          resolve();
        }
      };

      // Use Data URI with safe URL encoding
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(preparedSvg);

      if (img.complete && img.naturalWidth > 0) {
        finish();
      }
    });
  });

  await Promise.all(iconLoadPromises);

  // 3. Render Step Cards
  schema.steps.forEach(step => {
    const cardX = step.x + offsetX;
    const cardY = step.y + offsetY;
    const cardH = stepHeights.get(step.id)!;
    const cardW = CARD_WIDTH;
    const radius = 10;

    ctx.save();

    const blocks = figureText.get(step.id)!;
    if (illustration) {
      const centerX = cardX + CARD_WIDTH / 2;
      const image = iconImages[step.id];
      if (image) {
        ctx.drawImage(image, centerX - ILLUSTRATION_ICON_SIZE / 2, cardY, ILLUSTRATION_ICON_SIZE, ILLUSTRATION_ICON_SIZE);
      }
      drawFigureText(ctx, blocks, centerX, cardY + textTop, textWidth, illustration);
      ctx.restore();
      return;
    }

    // Card drop shadow
    ctx.shadowColor = 'rgba(15, 23, 42, 0.08)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 4;

    // Card white background & border
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = palette.cardBorder;
    ctx.lineWidth = 2;
    drawRoundRect(ctx, cardX, cardY, cardW, cardH, radius, true, true);

    // Reset shadow
    ctx.shadowColor = 'transparent';

    // Step Header Strip
    ctx.fillStyle = '#f8fafc';
    drawRoundRect(ctx, cardX, cardY, cardW, 36, { tl: radius, tr: radius, br: 0, bl: 0 }, true, false);

    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cardX, cardY + 36);
    ctx.lineTo(cardX + cardW, cardY + 36);
    ctx.stroke();

    // Step Number Badge
    ctx.fillStyle = palette.badgeBg;
    drawRoundRect(ctx, cardX + 10, cardY + 8, 64, 20, 10, true, false);
    ctx.fillStyle = palette.badgeText;
    ctx.font = `bold ${11 * fontScale}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`Step ${step.stepNum}`, cardX + 42, cardY + 18);

    // Branch tag if present
    if (step.branchLabel) {
      ctx.fillStyle = palette.branchBg;
      drawRoundRect(ctx, cardX + cardW - 84, cardY + 8, 74, 20, 4, true, false);
      ctx.fillStyle = palette.branchText;
      ctx.font = `bold ${9.5 * fontScale}px sans-serif`;
      const shortTag = step.branchLabel.length > 12 ? step.branchLabel.slice(0, 11) + '…' : step.branchLabel;
      ctx.fillText(shortTag, cardX + cardW - 47, cardY + 18, 70);
    }

    // Icon container box
    ctx.fillStyle = '#f1f5f9';
    drawRoundRect(ctx, cardX + 110, cardY + 44, 50, 50, 10, true, false);

    // Draw SVG Vector Icon
    const img = iconImages[step.id];
    if (img) {
      ctx.drawImage(img, cardX + 117, cardY + 51, 36, 36);
    }

    drawFigureText(ctx, blocks, cardX + cardW / 2, cardY + textTop, textWidth, illustration);

    ctx.restore();
  });

  // 4. Figure Legend / Caption (if enabled)
  if (legendLines.length) {
    const legendY = contentHeight - padding - legendHeight + 24;
    ctx.font = legendFont;
    ctx.fillStyle = '#475569';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    legendLines.forEach((line, index) => ctx.fillText(line, padding, legendY + index * 17 * fontScale));
  }

  // 5. Convert to JPEG / PNG and trigger download
  const mimeType = options.format === 'png' ? 'image/png' : 'image/jpeg';
  const quality = 0.96;
  const dataUrl = canvas.toDataURL(mimeType, quality);

  const cleanFilename = (options.filename || 'microbiology_schema')
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '_');
  const extension = options.format === 'png' ? 'png' : 'jpeg';

  const link = document.createElement('a');
  link.download = `${cleanFilename}.${extension}`;
  link.href = dataUrl;
  link.click();
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function drawRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number | { tl: number; tr: number; br: number; bl: number },
  fill: boolean,
  stroke: boolean
) {
  const r = typeof radius === 'number'
    ? { tl: radius, tr: radius, br: radius, bl: radius }
    : radius;

  ctx.beginPath();
  ctx.moveTo(x + r.tl, y);
  ctx.lineTo(x + width - r.tr, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r.tr);
  ctx.lineTo(x + width, y + height - r.br);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r.br, y + height);
  ctx.lineTo(x + r.bl, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r.bl);
  ctx.lineTo(x, y + r.tl);
  ctx.quadraticCurveTo(x, y, x + r.tl, y);
  ctx.closePath();

  if (fill) ctx.fill();
  if (stroke) ctx.stroke();
}

function drawFigureText(
  ctx: CanvasRenderingContext2D,
  blocks: FigureTextBlock[],
  centerX: number,
  top: number,
  width: number,
  illustration: boolean
) {
  const left = centerX - width / 2;
  ctx.textBaseline = 'top';
  for (const block of blocks) {
    if (illustration || block.condition) {
      ctx.fillStyle = block.condition ? '#f8fafc' : '#fff';
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1;
      drawRoundRect(ctx, left, top, width, block.height, 5, true, true);
    }
    const leftAligned = block.condition && !illustration;
    ctx.textAlign = leftAligned ? 'left' : 'center';
    ctx.font = block.font;
    ctx.fillStyle = block.color;
    block.lines.forEach((line, index) => ctx.fillText(line, leftAligned ? left + 8 : centerX, top + 5 + index * block.lineHeight));
    top += block.height + 4;
  }
}

interface FigureTextBlock {
  condition: boolean;
  font: string;
  color: string;
  lines: string[];
  lineHeight: number;
  height: number;
}

function measureTextLines(ctx: CanvasRenderingContext2D, text: string, font: string, width: number) {
  ctx.font = font;
  const lines: string[] = [];
  for (const paragraph of text.split(/\r?\n/)) {
    let line = '';
    for (const word of paragraph.split(/\s+/)) {
      const candidate = line ? `${line} ${word}` : word;
      if (ctx.measureText(candidate).width <= width) {
        line = candidate;
      } else {
        if (line) lines.push(line);
        line = '';
        for (const character of word) {
          if (ctx.measureText(line + character).width > width) {
            lines.push(line);
            line = '';
          }
          line += character;
        }
      }
    }
    lines.push(line);
  }
  return lines;
}
