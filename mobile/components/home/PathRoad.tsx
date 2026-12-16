import Svg, { Circle, G, Path as SvgPath, Rect } from 'react-native-svg';

import type { PathStage, RoadStyleId } from '../../lib/curriculum';

export const MOBILE_ROW_STEP = 114;
export const MOBILE_AMPLITUDE = 58;
export const PATH_SVG_WIDTH = 360;
export const PATH_CENTER_X = PATH_SVG_WIDTH / 2;
export const PATH_LIST_TOP_PAD = 14;

export type CurvePoint = {
  x: number;
  y: number;
  offset: number;
  slopeX: number;
};

export function buildStageCurvePoints(
  nodeCount: number,
  dir: 1 | -1,
  amplitude = MOBILE_AMPLITUDE,
  rowStep = MOBILE_ROW_STEP
): { entry: CurvePoint; points: CurvePoint[] } {
  const totalSpanY = (nodeCount + 1.2) * rowStep;

  const makePoint = (theta: number, y: number): CurvePoint => {
    const offset = dir * amplitude * Math.sin(theta);
    const dxDtheta = dir * amplitude * Math.cos(theta);
    const dthetaDy = (2 * Math.PI) / totalSpanY;
    const slopeX = dxDtheta * dthetaDy;
    return {
      x: PATH_CENTER_X + offset,
      y,
      offset,
      slopeX,
    };
  };

  const entry = makePoint(0, 6);
  const points: CurvePoint[] = [];
  for (let i = 0; i < nodeCount; i++) {
    const theta = ((i + 0.85) / (nodeCount + 1.2)) * Math.PI * 2;
    const y = PATH_LIST_TOP_PAD + i * rowStep + rowStep / 2;
    points.push(makePoint(theta, y));
  }
  points.push(makePoint(Math.PI * 2, PATH_LIST_TOP_PAD + nodeCount * rowStep + 52));

  return { entry, points };
}

function bezierSegment(a: CurvePoint, b: CurvePoint): string {
  const dy = b.y - a.y;
  const cp1x = a.x + (a.slopeX * dy) / 3;
  const cp1y = a.y + dy / 3;
  const cp2x = b.x - (b.slopeX * dy) / 3;
  const cp2y = b.y - dy / 3;
  return `M ${a.x.toFixed(1)} ${a.y.toFixed(1)} C ${cp1x.toFixed(1)} ${cp1y.toFixed(
    1
  )}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
}

function StoneLanternProp({ x, y, lit }: { x: number; y: number; lit: boolean }) {
  return (
    <G transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)})`}>
      {lit ? <Circle cx={0} cy={-10} r={14} fill="#F5B942" opacity={0.18} /> : null}
      <Rect x={-5} y={0} width={10} height={4} rx={1} fill="#334155" />
      <Rect x={-2.5} y={-7} width={5} height={7} fill="#475569" />
      <Rect
        x={-4.5}
        y={-14}
        width={9}
        height={7}
        rx={1}
        fill={lit ? '#FDE68A' : '#1E293B'}
        stroke="#64748B"
        strokeWidth={1}
      />
      <SvgPath d="M-8 -14 L0 -21 L8 -14 Z" fill="#475569" stroke="#64748B" strokeWidth={1} />
    </G>
  );
}

function RoadsideSceneryProp({
  x,
  y,
  roadStyle,
}: {
  x: number;
  y: number;
  roadStyle: RoadStyleId;
}) {
  if (roadStyle === 'tokyo-asphalt' || roadStyle === 'kanazawa-garden') {
    return (
      <G transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)})`}>
        <Rect x={-2.5} y={-6} width={5} height={14} rx={1} fill="#5C4033" />
        <Circle cx={0} cy={-14} r={12} fill="#FB7185" opacity={0.88} />
        <Circle cx={-8} cy={-10} r={7.5} fill="#FDA4AF" opacity={0.9} />
        <Circle cx={8} cy={-9} r={7.5} fill="#F43F5E" opacity={0.8} />
      </G>
    );
  }

  if (roadStyle === 'kyoto-torii' || roadStyle === 'miyajima-tide') {
    return (
      <G transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)})`}>
        <Rect x={-10} y={-18} width={3.5} height={22} fill="#C8372D" />
        <Rect x={6.5} y={-18} width={3.5} height={22} fill="#C8372D" />
        <SvgPath d="M-14 -19 Q0 -24 14 -19 L12 -15 Q0 -19 -12 -15 Z" fill="#C8372D" />
        <Rect x={-11} y={-12} width={22} height={2.5} fill="#FF5A1F" />
      </G>
    );
  }

  if (roadStyle === 'osaka-canal') {
    return (
      <G transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)})`}>
        <Rect x={-1.5} y={-18} width={3} height={22} fill="#334155" />
        <Rect
          x={-6}
          y={-22}
          width={12}
          height={8}
          rx={2}
          fill="#0F172A"
          stroke="#38BDF8"
          strokeWidth={1.2}
        />
        <Circle cx={0} cy={-18} r={2.2} fill="#FF5A1F" />
      </G>
    );
  }

  return (
    <G transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)})`}>
      <Rect x={-2} y={-4} width={4} height={11} fill="#475569" />
      <SvgPath d="M-12 -4 L0 -22 L12 -4 Z" fill="#166534" opacity={0.88} />
      <SvgPath d="M-9 -12 L0 -28 L9 -12 Z" fill="#22C55E" opacity={0.72} />
    </G>
  );
}

type PathRoadProps = {
  stage: PathStage;
  allCurveNodes: CurvePoint[];
  svgHeight: number;
};

export function PathRoad({ stage, allCurveNodes, svgHeight }: PathRoadProps) {
  const fullRoadD = allCurveNodes
    .slice(0, -1)
    .map((start, idx) => {
      const seg = bezierSegment(start, allCurveNodes[idx + 1]);
      return idx === 0 ? seg : seg.replace(/^M\s+[\d.-]+\s+[\d.-]+\s+/, '');
    })
    .join(' ');

  const roadStyle = stage.roadStyle;

  return (
    <Svg
      width={PATH_SVG_WIDTH}
      height={svgHeight}
      viewBox={`0 0 ${PATH_SVG_WIDTH} ${svgHeight}`}
      style={{ position: 'absolute', top: 0, alignSelf: 'center' }}>
      {/* Distant Japanese Mountain Horizon */}
      <G opacity={0.14}>
        <SvgPath
          d={`M 0 ${svgHeight * 0.48} L 55 ${svgHeight * 0.34} L 120 ${svgHeight * 0.42} L 185 ${svgHeight * 0.27} L 255 ${svgHeight * 0.4} L 315 ${svgHeight * 0.31} L 360 ${svgHeight * 0.48} Z`}
          fill="#475569"
        />
      </G>

      {/* Paved Japanese Roadbed */}
      {fullRoadD ? (
        <G>
          <SvgPath
            d={fullRoadD}
            fill="none"
            stroke="#334155"
            strokeWidth={38}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={0.65}
          />
          <SvgPath
            d={fullRoadD}
            fill="none"
            stroke="#1A2438"
            strokeWidth={32}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <SvgPath
            d={fullRoadD}
            fill="none"
            stroke="#223049"
            strokeWidth={22}
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {roadStyle === 'tokyo-asphalt' ? (
            <SvgPath
              d={fullRoadD}
              fill="none"
              stroke="rgba(241,245,249,0.34)"
              strokeWidth={2.5}
              strokeDasharray="10 12"
              strokeLinecap="round"
            />
          ) : null}

          {roadStyle === 'kyoto-torii' ? (
            <SvgPath
              d={fullRoadD}
              fill="none"
              stroke="rgba(200,55,45,0.45)"
              strokeWidth={24}
              strokeDasharray="4 24"
              strokeLinecap="butt"
            />
          ) : null}

          {roadStyle === 'nara-gravel' ? (
            <SvgPath
              d={fullRoadD}
              fill="none"
              stroke="rgba(245,185,66,0.22)"
              strokeWidth={24}
              strokeDasharray="12 6"
              strokeLinecap="butt"
            />
          ) : null}

          {roadStyle === 'osaka-canal' ? (
            <SvgPath
              d={fullRoadD}
              fill="none"
              stroke="rgba(56,189,248,0.28)"
              strokeWidth={34}
              strokeLinecap="round"
            />
          ) : null}

          {roadStyle === 'fuji-trail' ? (
            <SvgPath
              d={fullRoadD}
              fill="none"
              stroke="rgba(226,232,240,0.22)"
              strokeWidth={22}
              strokeDasharray="10 10"
              strokeLinecap="round"
            />
          ) : null}
        </G>
      ) : null}

      {/* Per-segment traveled orange path vs dashed upcoming guide + props */}
      {allCurveNodes.slice(0, -1).map((start, idx) => {
        const end = allCurveNodes[idx + 1];
        const segPath = bezierSegment(start, end);
        const lessonForSeg = idx === 0 ? stage.lessons[0] : stage.lessons[idx - 1];
        const isTraveled =
          idx === 0 ? stage.lessons[0]?.status !== 'locked' : lessonForSeg?.status === 'completed';

        const midX = (start.x + end.x) / 2;
        const midY = (start.y + end.y) / 2;
        const propOnRight = idx % 2 === 0;
        const propX = Math.max(22, Math.min(PATH_SVG_WIDTH - 22, midX + (propOnRight ? 42 : -42)));

        return (
          <G key={idx}>
            {isTraveled ? (
              <SvgPath
                d={segPath}
                fill="none"
                stroke="#FF5A1F"
                strokeWidth={16}
                strokeLinecap="round"
                opacity={0.26}
              />
            ) : null}

            <SvgPath
              d={segPath}
              fill="none"
              stroke={isTraveled ? '#FF5A1F' : '#475569'}
              strokeWidth={9}
              strokeLinecap="round"
              strokeDasharray={isTraveled ? undefined : '9 9'}
              opacity={isTraveled ? 1 : 0.72}
            />

            {idx > 0 && idx % 2 === 1 ? (
              <StoneLanternProp x={propX} y={midY + 6} lit={isTraveled} />
            ) : null}
            {idx > 0 && idx % 2 === 0 ? (
              <RoadsideSceneryProp x={propX} y={midY + 8} roadStyle={roadStyle} />
            ) : null}
          </G>
        );
      })}
    </Svg>
  );
}
