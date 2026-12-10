import { NextRequest, NextResponse } from "next/server";

interface SceneSpec {
  skyTop: string;
  skyBottom: string;
  accent: string;
  ground: string;
  silhouette: "street" | "arch" | "night" | "coast" | "portrait" | "park" | "mono";
  sunColor?: string;
}

const SCENES: Record<string, SceneSpec> = {
  "01": { skyTop: "#7AA0C4", skyBottom: "#F2C69B", accent: "#FFD494", ground: "#2A2B2E", silhouette: "street" },
  "02": { skyTop: "#C6D2DC", skyBottom: "#E7DFD2", accent: "#E3B887", ground: "#383530", silhouette: "arch" },
  "03": { skyTop: "#9EB7CD", skyBottom: "#E8D5BE", accent: "#729687", ground: "#2E352F", silhouette: "park" },
  "04": { skyTop: "#3B4A62", skyBottom: "#B98476", accent: "#F3BE8D", ground: "#1C1E24", silhouette: "coast" },
  "05": { skyTop: "#5C718A", skyBottom: "#D9C3B0", accent: "#D98A6C", ground: "#26282C", silhouette: "arch" },
  "06": { skyTop: "#B7C4CE", skyBottom: "#E7ECEE", accent: "#C89F7B", ground: "#33312F", silhouette: "portrait" },
  "07": { skyTop: "#131826", skyBottom: "#29334D", accent: "#E86F52", ground: "#0D1017", silhouette: "night" },
  "08": { skyTop: "#85A7C6", skyBottom: "#DCE4EC", accent: "#B0C4D8", ground: "#2D323A", silhouette: "street" },
  "09": { skyTop: "#141D2E", skyBottom: "#2C425E", accent: "#6BC2E8", ground: "#0E131D", silhouette: "night", sunColor: "#F2A86B" },
  "10": { skyTop: "#AEBECB", skyBottom: "#DDE2E6", accent: "#88A0B5", ground: "#2D3238", silhouette: "arch" },
  "11": { skyTop: "#1B1E2A", skyBottom: "#423346", accent: "#E59D5C", ground: "#15141A", silhouette: "night" },
  "12": { skyTop: "#B2C8D8", skyBottom: "#F0DFC8", accent: "#D4A373", ground: "#2D2926", silhouette: "street" },
  "13": { skyTop: "#D2D7DC", skyBottom: "#EFECE6", accent: "#D9B99B", ground: "#3B3734", silhouette: "portrait" },
  "14": { skyTop: "#7B98B2", skyBottom: "#D9D7CE", accent: "#6B8B74", ground: "#2A302B", silhouette: "park" },
  "15": { skyTop: "#84B5DB", skyBottom: "#DCEAF4", accent: "#5D8F68", ground: "#2F3D31", silhouette: "park" },
  "16": { skyTop: "#9AA9B8", skyBottom: "#E3E6EA", accent: "#C5D0DA", ground: "#292D32", silhouette: "arch" },
  "17": { skyTop: "#4D8CC4", skyBottom: "#BFE0F5", accent: "#29699E", ground: "#1B3F5E", silhouette: "coast" },
  "18": { skyTop: "#628BAE", skyBottom: "#DFC8B0", accent: "#D29B6C", ground: "#242A31", silhouette: "street" },
  "19": { skyTop: "#D9DCDF", skyBottom: "#A5AAB0", accent: "#404348", ground: "#202225", silhouette: "mono" },
  "20": { skyTop: "#C5C8CC", skyBottom: "#8E939A", accent: "#323539", ground: "#18191B", silhouette: "mono" },
};

function renderSceneSvg(opts: SceneSpec): string {
  const { skyTop, skyBottom, accent, ground, silhouette, sunColor } = opts;

  let shapes = "";
  if (silhouette === "street") {
    shapes = `
      <circle cx="620" cy="175" r="46" fill="${sunColor ?? accent}" opacity="0.88"/>
      <rect x="0" y="340" width="800" height="260" fill="${ground}"/>
      <rect x="48" y="185" width="135" height="210" fill="#23252A" opacity="0.9"/>
      <rect x="200" y="140" width="160" height="255" fill="#1A1C20" opacity="0.92"/>
      <rect x="440" y="210" width="120" height="185" fill="#2B2E35" opacity="0.85"/>
      <rect x="580" y="165" width="170" height="230" fill="#1E2025" opacity="0.9"/>
      <line x1="0" y1="395" x2="800" y2="395" stroke="${accent}" stroke-width="2" opacity="0.45"/>
      <polygon points="355,600 415,395 435,395 510,600" fill="#2F333B" opacity="0.5"/>
    `;
  } else if (silhouette === "arch") {
    shapes = `
      <rect x="0" y="390" width="800" height="210" fill="${ground}"/>
      <rect x="90" y="110" width="270" height="310" fill="#202328"/>
      <rect x="130" y="150" width="75" height="110" fill="${accent}" opacity="0.7"/>
      <rect x="235" y="150" width="75" height="110" fill="${accent}" opacity="0.5"/>
      <rect x="420" y="175" width="280" height="245" fill="#2B2F36"/>
      <rect x="460" y="215" width="190" height="90" fill="${sunColor ?? accent}" opacity="0.38"/>
    `;
  } else if (silhouette === "night") {
    shapes = `
      <rect x="0" y="385" width="800" height="215" fill="${ground}"/>
      <circle cx="195" cy="190" r="34" fill="${accent}" opacity="0.72"/>
      <circle cx="310" cy="235" r="22" fill="${sunColor ?? "#F2D184"}" opacity="0.82"/>
      <circle cx="520" cy="170" r="42" fill="${accent}" opacity="0.45"/>
      <circle cx="635" cy="220" r="26" fill="${sunColor ?? "#9ED8FF"}" opacity="0.75"/>
      <rect x="90" y="240" width="110" height="160" fill="#101216" opacity="0.88"/>
      <rect x="410" y="195" width="140" height="205" fill="#13161C" opacity="0.86"/>
      <ellipse cx="310" cy="485" rx="95" ry="18" fill="${sunColor ?? accent}" opacity="0.28"/>
      <ellipse cx="635" cy="500" rx="80" ry="14" fill="${accent}" opacity="0.24"/>
    `;
  } else if (silhouette === "coast") {
    shapes = `
      <circle cx="590" cy="160" r="48" fill="${sunColor ?? "#FFF2D6"}" opacity="0.9"/>
      <rect x="0" y="330" width="800" height="270" fill="${ground}"/>
      <path d="M0,330 Q210,312 400,334 T800,328 L800,600 L0,600 Z" fill="${accent}" opacity="0.38"/>
      <path d="M0,430 L170,385 L310,435 L430,455 L0,520 Z" fill="#1F242B" opacity="0.88"/>
    `;
  } else if (silhouette === "portrait") {
    shapes = `
      <rect x="75" y="70" width="240" height="360" fill="${sunColor ?? accent}" opacity="0.48"/>
      <rect x="0" y="420" width="800" height="180" fill="${ground}"/>
      <circle cx="445" cy="240" r="68" fill="#2A2726" opacity="0.88"/>
      <path d="M325,520 C325,375 565,375 565,520 Z" fill="#232120" opacity="0.92"/>
    `;
  } else if (silhouette === "park") {
    shapes = `
      <rect x="0" y="365" width="800" height="235" fill="${ground}"/>
      <circle cx="185" cy="245" r="95" fill="${accent}" opacity="0.82"/>
      <circle cx="305" cy="275" r="78" fill="${accent}" opacity="0.72"/>
      <circle cx="615" cy="235" r="105" fill="${accent}" opacity="0.78"/>
      <rect x="176" y="315" width="18" height="90" fill="#2A2622"/>
      <rect x="606" y="305" width="20" height="100" fill="#2A2622"/>
    `;
  } else {
    shapes = `
      <rect x="0" y="370" width="800" height="230" fill="${ground}"/>
      <polygon points="0,370 460,120 460,370" fill="#18191B" opacity="0.92"/>
      <rect x="520" y="180" width="180" height="190" fill="#2A2C30" opacity="0.82"/>
      <polygon points="210,600 460,370 670,370 500,600" fill="#0F1012" opacity="0.55"/>
    `;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="800" height="600">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${skyTop}"/>
        <stop offset="100%" stop-color="${skyBottom}"/>
      </linearGradient>
      <radialGradient id="vig" cx="50%" cy="50%" r="72%">
        <stop offset="65%" stop-color="#000000" stop-opacity="0"/>
        <stop offset="100%" stop-color="#000000" stop-opacity="0.28"/>
      </radialGradient>
    </defs>
    <rect width="800" height="600" fill="url(#sky)"/>
    ${shapes}
    <rect width="800" height="600" fill="url(#vig)"/>
  </svg>`;
}

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ key: string }> }
) {
  const { key } = await context.params;
  const scene = Object.prototype.hasOwnProperty.call(SCENES, key)
    ? SCENES[key]
    : null;

  if (!scene) {
    return NextResponse.json({ error: "Asset tidak ditemukan" }, { status: 404 });
  }

  const svg = renderSceneSvg(scene);
  return new NextResponse(svg, {
    status: 200,
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=86400",
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
