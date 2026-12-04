export type TeardownPartNote = {
  id: string;
  label: string;
  description: string;
  /** Horizontal pin position as a percentage (0–100) from the left of the photo */
  x: number;
  /** Vertical pin position as a percentage (0–100) from the top of the photo */
  y: number;
};

export type TeardownVideo = {
  id: string;
  label: string;
  src: string;
};

export type TeardownItem = {
  id: string;
  title: string;
  image: string;
  videos?: TeardownVideo[];
  partsBreakdown: TeardownPartNote[];
};

export const hardwareTeardowns: TeardownItem[] = [
  {
    id: "game-controller-teardown",
    title: "Game Controller Teardown",
    image: "/assets/teardowns/game-controller-teardown.jpg",
    partsBreakdown: [
      {
        id: "gc-shell",
        label: "Translucent Shell",
        description:
          "The clear outer plastic cover that holds the buttons in place and protects the parts inside.",
        x: 20,
        y: 29,
      },
      {
        id: "gc-rubber-pad",
        label: "Silicone Button Pad",
        description:
          "A soft rubber mat under the directional pad that springs each button back up after you press it.",
        x: 24,
        y: 57,
      },
      {
        id: "gc-motors",
        label: "Vibration Motors",
        description:
          "Small electric motors with off-center weights that spin to make the controller shake during games.",
        x: 62,
        y: 34,
      },
      {
        id: "gc-pcb",
        label: "Circuit Board (PCB)",
        description:
          "The flat board with thin copper paths that connects all buttons, sticks, and motors together.",
        x: 72,
        y: 44,
      },
      {
        id: "gc-joystick",
        label: "Analog Joystick",
        description:
          "A thumbstick sensor that tracks movement in every direction for smooth aiming and steering.",
        x: 84,
        y: 38,
      },
      {
        id: "gc-chip",
        label: "Main Control Chip",
        description:
          "The tiny brain of the controller that reads every button press and sends signals to your device.",
        x: 79,
        y: 52,
      },
    ],
  },
  {
    id: "scientific-calculator-teardown",
    title: "Scientific Calculator Teardown",
    image: "/assets/teardowns/scientific-calculator-teardown.jpg",
    partsBreakdown: [
      {
        id: "calc-casing",
        label: "Back Casing",
        description:
          "The hard plastic rear cover that seals the calculator and keeps dust away from the electronics.",
        x: 22,
        y: 29,
      },
      {
        id: "calc-battery",
        label: "Coin Cell Battery",
        description:
          "A flat 3-volt lithium battery that powers the calculator for years using very little energy.",
        x: 64,
        y: 34,
      },
      {
        id: "calc-foam",
        label: "Foam Support Pads",
        description:
          "Soft foam blocks that gently press the internal parts in place so nothing rattles when carried.",
        x: 77,
        y: 49,
      },
      {
        id: "calc-pcb",
        label: "Green Circuit Board",
        description:
          "The main board whose thin copper tracks carry signals from each keypad button to the chip.",
        x: 24,
        y: 74,
      },
      {
        id: "calc-battery-holder",
        label: "Battery Holder",
        description:
          "The round metal clip on the board that holds the coin battery and feeds power into the circuit.",
        x: 38,
        y: 79,
      },
      {
        id: "calc-processor",
        label: "Main Processor Blob",
        description:
          "The calculator's computing chip sealed under black protective resin to save space and cost.",
        x: 65,
        y: 82,
      },
      {
        id: "calc-ribbon",
        label: "Display Ribbon Cable",
        description:
          "A flat strip of tiny wires that sends numbers and symbols from the circuit board to the screen.",
        x: 74,
        y: 74,
      },
    ],
  },
  {
    id: "set-top-box-teardown",
    title: "Set-Top Box Teardown",
    image: "/assets/teardowns/set-top-box-teardown.jpg",
    videos: [
      {
        id: "stb-video-open",
        label: "Opening Casing",
        src: "/assets/aistudio/WhatsApp_Video_2026-12-04_at_10.34.23_7b148e6e.mp4",
      },
      {
        id: "stb-video-board",
        label: "Board Close-Up",
        src: "/assets/aistudio/WhatsApp_Video_2026-12-04_at_10.34.25_ee64801f.mp4",
      },
    ],
    partsBreakdown: [
      {
        id: "stb-baseplate",
        label: "Metal Baseplate",
        description:
          "The vented steel bottom tray that holds the circuit board steady and lets warm air escape.",
        x: 20,
        y: 52,
      },
      {
        id: "stb-card-slot",
        label: "Smart Card Slot",
        description:
          "Reads the subscriber card so the box can verify your account and unlock TV channels.",
        x: 46,
        y: 36,
      },
      {
        id: "stb-rf-input",
        label: "Cable Signal Input",
        description:
          "The shielded metal socket where the dish or cable wire screws in to bring in the TV broadcast.",
        x: 41,
        y: 58,
      },
      {
        id: "stb-processor",
        label: "Main Processor Chip",
        description:
          "The central square chip that decodes incoming TV signals into clear picture and sound.",
        x: 59,
        y: 44,
      },
      {
        id: "stb-ir-sensor",
        label: "IR Remote Sensor",
        description:
          "Picks up invisible light signals from your remote control when you switch channels or adjust volume.",
        x: 63,
        y: 23,
      },
      {
        id: "stb-hdmi",
        label: "HDMI Port",
        description:
          "Sends high-definition digital video and audio to a modern television through one cable.",
        x: 54,
        y: 63,
      },
      {
        id: "stb-rca",
        label: "AV (RCA) Ports",
        description:
          "The yellow, red, and white sockets that output standard video and stereo audio to older TVs.",
        x: 66,
        y: 70,
      },
      {
        id: "stb-power",
        label: "DC Power Jack",
        description:
          "Connects the power adapter plug to supply steady electricity to the entire circuit board.",
        x: 78,
        y: 68,
      },
    ],
  },
  {
    id: "motorcycle-carburetor-teardown",
    title: "Motorcycle Carburetor Teardown",
    image: "/assets/aistudio/WhatsApp_Image_2026-12-04_at_10.35.37_96c5df73.jpeg",
    partsBreakdown: [
      {
        id: "carb-fins",
        label: "Engine Cooling Fins",
        description:
          "Thin metal ridges on the engine cylinder that let passing air carry heat away while riding.",
        x: 41,
        y: 28,
      },
      {
        id: "carb-choke-knob",
        label: "Manual Choke Knob",
        description:
          "A pull knob that enriches the fuel mix for a moment so a cold engine starts more easily.",
        x: 60,
        y: 44,
      },
      {
        id: "carb-choke-valve",
        label: "Brass Choke Valve",
        description:
          "The round brass flap inside the air opening that controls how much air enters the carburetor.",
        x: 46,
        y: 57,
      },
      {
        id: "carb-return-spring",
        label: "Throttle Return Spring",
        description:
          "A coiled spring that snaps the throttle back to idle as soon as you release the handlebar grip.",
        x: 55,
        y: 58,
      },
      {
        id: "carb-float-bowl",
        label: "Float Bowl",
        description:
          "The lower chamber at the base of the carburetor that holds a small supply of petrol ready to mix with air.",
        x: 47,
        y: 74,
      },
    ],
  },
  {
    id: "hair-dryer-teardown",
    title: "Hair Dryer Teardown",
    image: "/assets/aistudio/WhatsApp_Image_2026-12-03_at_14.31.51__1__7645b1a3.jpeg",
    partsBreakdown: [
      {
        id: "hd-casing",
        label: "Insulated Barrel Casing",
        description:
          "The yellow outer tube lined with heat-resistant shielding that directs hot air forward without letting the body melt.",
        x: 31,
        y: 61,
      },
      {
        id: "hd-heating-coil",
        label: "Heating Coil",
        description:
          "Coiled resistance wire wrapped around a heat-proof frame that warms up quickly when electricity passes through it.",
        x: 55,
        y: 56,
      },
      {
        id: "hd-motor-fan",
        label: "Blower Motor & Fan",
        description:
          "The small electric motor and orange fan blades that pull in room air and push it steadily across the heating coil.",
        x: 64,
        y: 75,
      },
    ],
  },
];
