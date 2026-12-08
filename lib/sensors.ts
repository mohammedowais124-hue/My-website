export type SensorImageOption = {
  label: string;
  src: string;
};

export type SensorItem = {
  id: string;
  name: string;
  principle: string;
  howItWorks: string;
  image: string;
  alternateImages?: SensorImageOption[];
};

export const sensorItems: SensorItem[] = [
  {
    id: "hc-sr04-ultrasonic-sensor",
    name: "HC-SR04 Ultrasonic Sensor",
    principle: "Sound waves",
    howItWorks:
      "Works on high-frequency sound waves, much like bat echolocation. One silver cylinder sends out an ultrasonic pulse and the other listens for the echo; by timing how long the sound takes to bounce back, the Arduino calculates the distance to an object.",
    image: "/assets/aistudio/IMG_9151_7415b903.JPG",
  },
  {
    id: "ttp223b-touch-sensor",
    name: "TTP223B Touch Sensor",
    principle: "Capacitive touch",
    howItWorks:
      "Works like a smartphone screen by sensing tiny changes in electrical charge when your finger touches the circular pad, with no moving button needed. Here it is wired on a breadboard alongside the HC-SR04 ultrasonic sensor and a buzzer.",
    image: "/assets/aistudio/IMG_9190_ccd51761.JPG",
  },
  {
    id: "ky-008-red-laser-sensor",
    name: "KY-008 Red Laser Sensor",
    principle: "Focused laser beam",
    howItWorks:
      "Emits a narrow, straight red laser beam when powered by the microcontroller. When aimed at a light detector across a gap, any object passing through breaks the beam—making it useful for simple tripwires, alignment checks, and object counters.",
    image: "/assets/aistudio/55266883-0c3f-4ee2-8075-72f00d0d7f7a_0592e4a7.JPG",
  },
  {
    id: "ky-037-microphone-sensor",
    name: "KY-037 Microphone Sensor",
    principle: "Sound pressure waves",
    howItWorks:
      "Picks up sound waves in the air using a small built-in microphone capsule that converts vibrations from claps or voices into an electrical signal. The blue adjustment screw sets how loud a sound must be before triggering the output LED.",
    image: "/assets/aistudio/cca7469c-608f-4be0-abd8-ecf5c6c41a66_43e5976d.JPG",
  },
  {
    id: "sr501-infrared-sensor",
    name: "SR501 Infrared (PIR) Sensor",
    principle: "Infrared body heat",
    howItWorks:
      "Detects motion from people or animals by sensing sudden changes in invisible infrared heat through its white dome lens. When a warm object moves across its field of view, it sends a signal to the Arduino to switch the blue LED on.",
    image: "/assets/aistudio/727efa3a-9dd8-4304-aa14-552269c9cc37_b626c930.JPG",
    alternateImages: [
      {
        label: "Side view",
        src: "/assets/aistudio/727efa3a-9dd8-4304-aa14-552269c9cc37_b626c930.JPG",
      },
      {
        label: "Board view",
        src: "/assets/aistudio/349a900b-f8c8-4254-a1d5-991ca357136e_95c89b0a.JPG",
      },
    ],
  },
  {
    id: "speed-sensor",
    name: "Speed Sensor (Optical Slot)",
    principle: "Infrared beam break",
    howItWorks:
      "Shines an invisible infrared beam across its U-shaped slot from one side to the other. Every time a wheel blade or object passes through the gap and blocks the light, it outputs a pulse—counting those pulses over time measures speed or RPM.",
    image: "/assets/aistudio/be974a7d-872d-462f-8475-582b06628215_9df7a798.JPG",
  },
  {
    id: "lm393-photosensitive-sensor",
    name: "LM393 Photosensitive Sensor",
    principle: "Light intensity (LDR)",
    howItWorks:
      "Measures surrounding brightness using a light-dependent resistor whose electrical resistance drops in bright light and rises in darkness. Covering the sensor with a finger crosses the threshold set on the blue dial and flips its output signal.",
    image: "/assets/aistudio/9d4b199c-0b8f-4ff0-81f7-169be27e21af_e949b98b.JPG",
  },
  {
    id: "angle-tilt-switch-sensor",
    name: "Angle Tilt Switch Sensor",
    principle: "Rolling metal ball",
    howItWorks:
      "Contains a tiny conductive ball inside the gold cylindrical tube that rolls with gravity. When the module tilts past a certain angle, the ball makes or breaks an internal electrical contact, signaling the Arduino to turn the red LED on or off.",
    image: "/assets/aistudio/2a374fa5-6c73-429d-a21d-c94d44c718af_4bd0574b.JPG",
  },
  {
    id: "sw-420-vibration-switch-sensor",
    name: "SW-420 Vibration Switch Sensor",
    principle: "Internal spring contact",
    howItWorks:
      "Senses taps, knocks, and shaking using a delicate internal spring switch that opens and closes momentarily when disturbed. The onboard comparator chip cleans up the signal so the Arduino can trigger an LED or alarm upon vibration.",
    image: "/assets/aistudio/f747a604-4a37-4fbe-b0b2-e9038026ca78_6eff9db7.JPG",
  },
];
