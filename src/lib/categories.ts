export type SceneId =
  | "orb" | "tunnel" | "radar" | "drone" | "gas" | "fire" | "pulse"
  | "sonar" | "power" | "battery" | "led" | "water" | "pcb" | "phone";

export interface Category {
  slug: string;
  title: string;
  group: string;
  tagline: string;
  description: string;
  capabilities: string[];
  scene: SceneId;
  color: string; // accent for that scene
  /** Optional video in /public/videos (see scripts/fetch-media.mjs). Falls back to the 3D scene. */
  video?: string;
}

export const categories: Category[] = [
  {
    slug: "military",
    title: "Military",
    group: "Defense",
    tagline: "Ruggedized electronics for the field.",
    description:
      "Military electronics (or defense electronics) cover ruggedized hardware, sensors, and communication systems built for defense, surveillance, navigation and combat.",
    capabilities: ["Ruggedized hardware", "Surveillance sensors", "Secure communications", "Navigation systems"],
    scene: "orb",
    color: "#5fd4ff",
    video: "military.mp4",
  },
  {
    slug: "transport",
    title: "Transport",
    group: "Mobility",
    tagline: "Connected movement on road, rail, air and sea.",
    description:
      "Antennas and V2X radios, plus port, rail and aviation control: automated gates, yard and cargo sensors, railway signaling and communications, and air traffic or drone guidance electronics. Telematics and IoT devices (hardwired or plug-in tracking units, ruggedized battery-powered sensors and cameras) monitor location, fuel use, driver behavior and cargo conditions.",
    capabilities: ["Antennas and V2X radios", "Port, rail and aviation control", "Telematics and IoT devices", "Fleet and cargo monitoring"],
    scene: "tunnel",
    color: "#7aa2ff",
    video: "transport.mp4",
  },
  {
    slug: "radar",
    title: "Radar",
    group: "Safety",
    tagline: "See objects and range through the dark.",
    description:
      "Radar electronics encompass the radio-frequency (RF) hardware, analog and digital signal processing chains, control systems, and display interfaces that generate, transmit, receive, and interpret electromagnetic waves for object detection and ranging.",
    capabilities: ["RF hardware", "Signal processing chains", "Control systems", "Display interfaces"],
    scene: "radar",
    color: "#38ff8a",
  },
  {
    slug: "drones",
    title: "Drone appliances",
    group: "Safety",
    tagline: "The central nervous system of every UAV.",
    description:
      "Drone electronics act as the central nervous system of an unmanned aerial vehicle (UAV), translating pilot or autonomous instructions into stable flight mechanics, power delivery and sensor tracking.",
    capabilities: ["Flight controllers", "Motor drivers and ESCs", "Power delivery", "Sensor tracking"],
    scene: "drone",
    color: "#5fd4ff",
  },
  {
    slug: "gas-detectors",
    title: "Gas detectors",
    group: "Safety",
    tagline: "Sense the invisible, act in time.",
    description:
      "Electronic gas detectors combine gas sensors, signal conditioning and microcontrollers, alert and control outputs, and power electronics to sense gases and trigger alarms or shutoffs.",
    capabilities: ["Gas sensors", "Signal conditioning", "Alarm and shutoff outputs", "Power electronics"],
    scene: "gas",
    color: "#c6ff5f",
  },
  {
    slug: "fire-detectors",
    title: "Fire detectors",
    group: "Safety",
    tagline: "Early warning from smoke, heat and flame.",
    description:
      "Fire detector electronics combine sensing components, signal-conditioning circuits and control systems to spot smoke, heat, or flames and trigger alarms.",
    capabilities: ["Smoke, heat and flame sensing", "Signal conditioning", "Control panels", "Alarm outputs"],
    scene: "fire",
    color: "#ff8a3d",
  },
  {
    slug: "healthcare",
    title: "Healthcare",
    group: "Life",
    tagline: "Electronics that monitor, diagnose and treat.",
    description:
      "Healthcare electronics use sensors, microcontrollers, circuits, and wireless systems to monitor patients, diagnose conditions and deliver treatment.",
    capabilities: ["Patient monitoring", "Diagnostic devices", "Wireless medical systems", "Treatment delivery"],
    scene: "pulse",
    color: "#ff5f8a",
    video: "healthcare.mp4",
  },
  {
    slug: "fishing",
    title: "Fishing",
    group: "Marine",
    tagline: "Find fish, map the deep, stay safe.",
    description:
      "Modern fishing electronics encompass a vast suite of technologies designed to locate fish, map underwater structures, automate boat control and improve safety on the water.",
    capabilities: ["Sonar and fish finders", "Underwater mapping", "Boat control automation", "On-water safety"],
    scene: "sonar",
    color: "#3dd6c6",
    video: "fishing.mp4",
  },
  {
    slug: "power-electronics",
    title: "Power electronics",
    group: "Energy",
    tagline: "Convert, control and regulate electric power.",
    description:
      "Power electronics is the branch of engineering that converts, controls and regulates electric power using solid-state semiconductor switches rather than mechanical parts.",
    capabilities: ["AC/DC and DC/DC conversion", "Inverters and drives", "Solid-state switching", "Power regulation"],
    scene: "power",
    color: "#ffd24a",
  },
  {
    slug: "bms",
    title: "Battery management (BMS)",
    group: "Energy",
    tagline: "Protect every cell in the pack.",
    description:
      "A Battery Management System (BMS) relies on specialized electronic hardware to monitor cell conditions, balance charge, control power flow and protect rechargeable battery packs.",
    capabilities: ["Cell monitoring", "Charge balancing", "Power-flow control", "Pack protection"],
    scene: "battery",
    color: "#5fffb0",
  },
  {
    slug: "lighting",
    title: "Lighting",
    group: "Energy",
    tagline: "Light that senses, adapts and automates.",
    description:
      "Electronics related to lighting cover the components that generate light, regulate power, sense light or motion and automate illumination. Modern lighting systems, often grouped under optoelectronics, rely heavily on semiconductor and solid-state devices.",
    capabilities: ["LED drivers", "Power regulation", "Light and motion sensing", "Lighting automation"],
    scene: "led",
    color: "#c58bff",
  },
  {
    slug: "water-management",
    title: "Water management",
    group: "Infrastructure",
    tagline: "Measure flow, level and quality with precision.",
    description:
      "Electronics for water management combine level and flow sensors, signal conditioning and controllers, displays and communication links to measure, monitor and control water in channels, tanks, pipes and treatment plants.",
    capabilities: ["Level and flow sensors", "Controllers and displays", "Remote telemetry", "Pump and valve control"],
    scene: "water",
    color: "#3da8ff",
    video: "water.mp4",
  },
  {
    slug: "reverse-engineering",
    title: "Reverse engineering",
    group: "Engineering",
    tagline: "Understand it, document it, rebuild it.",
    description:
      "Reverse engineering in electronics is the process of disassembling and analyzing a circuit, board, or device to understand how it works and recreate schematics, components, or firmware when original documentation is missing.",
    capabilities: ["Board and circuit analysis", "Schematic recreation", "Component identification", "Firmware recovery"],
    scene: "pcb",
    color: "#5fd4ff",
  },
  {
    slug: "mobile-apps",
    title: "Mobile apps",
    group: "Software",
    tagline: "Hardware you control from your pocket.",
    description:
      "Electronics related to mobile apps fall into three main areas: app-controlled smart hardware (IoT), companion mobile devices, and apps built for electronics design and testing.",
    capabilities: ["App-controlled IoT hardware", "Companion mobile devices", "Design and test apps", "Wireless connectivity"],
    scene: "phone",
    color: "#7aa2ff",
  },
];

export const getCategory = (slug: string) => categories.find((c) => c.slug === slug);
export const siteName = "Electronic Diplomacy";
export const siteTagline = "Connecting Possibilities";
