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
      "Works like a smartphone screen by sensing tiny changes in electrical charge when your finger touches the circular pad, with no moving button needed. Touching the pad sends a digital HIGH signal to the Arduino, switching the blue LED on.",
    image: "/assets/aistudio/WhatsApp_Image_2026-12-04_at_10.34.10__2__3e48f503.jpeg",
    alternateImages: [
      {
        label: "Touched",
        src: "/assets/aistudio/WhatsApp_Image_2026-12-04_at_10.34.10__2__3e48f503.jpeg",
      },
      {
        label: "Idle",
        src: "/assets/aistudio/WhatsApp_Image_2026-12-04_at_10.34.10__1__e95ee52a.jpeg",
      },
      {
        label: "Breadboard",
        src: "/assets/aistudio/IMG_9190_ccd51761.JPG",
      },
    ],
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
      "Senses taps, knocks, and shaking using a delicate internal spring switch that opens and closes momentarily when disturbed. The onboard comparator chip cleans up the signal so the Arduino can trigger the blue LED or an alarm upon vibration.",
    image: "/assets/aistudio/WhatsApp_Image_2026-12-04_at_10.34.02_caa85481.jpeg",
    alternateImages: [
      {
        label: "Triggered",
        src: "/assets/aistudio/WhatsApp_Image_2026-12-04_at_10.34.02_caa85481.jpeg",
      },
      {
        label: "Idle",
        src: "/assets/aistudio/WhatsApp_Image_2026-12-04_at_10.34.01__1__32fe200c.jpeg",
      },
    ],
  },
  {
    id: "dht11-temperature-humidity-sensor",
    name: "DHT11 Temperature and Humidity Sensor",
    principle: "Air temperature & humidity",
    howItWorks:
      "Measures surrounding temperature and air humidity using a temperature-sensitive resistor and a moisture-absorbing element inside the blue grid housing. It sends both readings to the Arduino as a digital signal over a single data wire.",
    image: "/assets/aistudio/WhatsApp_Image_2026-12-04_at_11.18.02__1__0143d9e4.jpeg",
    alternateImages: [
      {
        label: "Front view",
        src: "/assets/aistudio/WhatsApp_Image_2026-12-04_at_11.18.02__1__0143d9e4.jpeg",
      },
      {
        label: "Top view",
        src: "/assets/aistudio/WhatsApp_Image_2026-12-04_at_11.18.02__2__21cefcee.jpeg",
      },
    ],
  },
  {
    id: "ky-024-magnetic-hall-linear-sensor",
    name: "KY-024 Magnetic Hall / Linear Sensor",
    principle: "Magnetic field (Hall effect)",
    howItWorks:
      "Detects nearby magnets using the Hall effect—bringing a magnet close to the three-pin sensing tip shifts the voltage inside the chip. It outputs both an analog reading of magnetic strength and a digital trigger tuned by the blue dial, lighting the red LED when a magnet is near.",
    image: "/assets/aistudio/WhatsApp_Image_2026-12-04_at_11.17.30_2fd2e3ec.jpeg",
  },
  {
    id: "voltage-sensor",
    name: "Voltage Sensor",
    principle: "Resistive voltage divider",
    howItWorks:
      "Safely measures voltages above the Arduino's 5V pin limit (up to 25V) by dividing the input voltage down by 5 using two onboard resistors. Here it scales down a 9V battery so the Arduino can safely read the lower voltage and calculate the real battery level.",
    image: "/assets/aistudio/WhatsApp_Image_2026-12-04_at_11.17.58_106e7cb7.jpeg",
    alternateImages: [
      {
        label: "Close view",
        src: "/assets/aistudio/WhatsApp_Image_2026-12-04_at_11.17.58_106e7cb7.jpeg",
      },
      {
        label: "Bench view",
        src: "/assets/aistudio/WhatsApp_Image_2026-12-04_at_11.17.58__1__72467d7d.jpeg",
      },
      {
        label: "Side view",
        src: "/assets/aistudio/WhatsApp_Image_2026-12-04_at_10.34.07_a1a19c6c.jpeg",
      },
    ],
  },
  {
    id: "soil-moisture-sensor",
    name: "Soil Moisture Sensor",
    principle: "Electrical conductivity",
    howItWorks:
      "Measures how wet soil or a damp surface is by passing a tiny electrical current between the two metal prongs of the fork probe. Because water conducts electricity better than dry soil, higher moisture lowers resistance and triggers the blue comparator board to light the yellow LED.",
    image: "/assets/aistudio/WhatsApp_Image_2026-12-04_at_11.18.04_de87c439.jpeg",
    alternateImages: [
      {
        label: "Probe view",
        src: "/assets/aistudio/WhatsApp_Image_2026-12-04_at_11.18.04_de87c439.jpeg",
      },
      {
        label: "Lab view",
        src: "/assets/aistudio/WhatsApp_Image_2026-12-04_at_11.18.03__2__2a037bf9.jpeg",
      },
    ],
  },
  {
    id: "tcrt5000-tracking-module",
    name: "TCRT5000 Tracking Module",
    principle: "Reflected infrared light",
    howItWorks:
      "Shines invisible infrared light onto a nearby surface and checks how much bounces back into its receiver. Light or white surfaces reflect the beam strongly while dark or black surfaces absorb it—letting line-following robots tell a black track apart from a light floor.",
    image: "/assets/aistudio/WhatsApp_Image_2026-12-04_at_11.18.05__1__3030de2d.jpeg",
  },
  {
    id: "ky-022-infrared-sensor",
    name: "KY-022 Infrared Sensor",
    principle: "Coded infrared pulses",
    howItWorks:
      "Receives rapid, invisible 38 kHz infrared light pulses sent by everyday TV or AC remote controls. Its metal-shielded receiver diode filters out normal room light and passes the button's digital code to the Arduino so each remote key can trigger an action.",
    image: "/assets/aistudio/WhatsApp_Image_2026-12-04_at_11.18.05__2__9e5cc69a.jpeg",
  },
  {
    id: "tactile-push-button-switch",
    name: "Tactile Push Button Switch",
    principle: "Mechanical momentary contact",
    howItWorks:
      "Works as a spring-loaded switch that bridges two internal metal contacts only while the blue cap is pressed down. Wired on a breadboard to an ESP32, pressing the button completes the circuit and sends a digital input signal to turn the blue LED on until released.",
    image: "/assets/aistudio/WhatsApp_Image_2026-12-04_at_10.34.09_9e4b6166.jpeg",
    alternateImages: [
      {
        label: "Pressed",
        src: "/assets/aistudio/WhatsApp_Image_2026-12-04_at_10.34.09_9e4b6166.jpeg",
      },
      {
        label: "Released",
        src: "/assets/aistudio/WhatsApp_Image_2026-12-04_at_10.34.09__1__750a6d5a.jpeg",
      },
      {
        label: "ESP32 wiring",
        src: "/assets/aistudio/WhatsApp_Image_2026-12-04_at_10.34.14__2__c80bb2bf.jpeg",
      },
    ],
  },
];
