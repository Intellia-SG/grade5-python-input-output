export const STATIONS = [
  {
    id: 'ipo_kiosk',
    icon: '🍕',
    tag: 'Station A · Concrete Kiosk',
    name: 'SnackBot Order & Greeting Kiosk',
    desc: 'Pick a snack image, enter a customer name, and customize print() sep & end.',
    guidance:
      'Pick any snack picture, type a visitor name, and choose a separator to watch input() store values and print() build your SnackBot receipt!',
    why: 'Every interactive Python program follows the Input -> Variable -> Output loop: input() reads text, a variable remembers it, and print() shows it cleanly.',
    steps: [
      '1. Pick a snack picture or click one of the SnackBot items.',
      '2. Type the visitor name that simulates what the user enters at input().',
      '3. Pick a sep= connector and click Run Python to test!',
    ],
    concept: {
      title: 'How Input, Variables & Output Connect',
      paragraphs: [
        'Every interactive Python app asks for Input from the user, saves it in a Variable, and displays Output with print().',
        'You can customize print() using commas, sep to set what appears between items, and end to control what comes at the end of the line.',
      ],
      instruction: 'Pick a snack image, type your visitor name, and run SnackBot!',
    },
  },
  {
    id: 'type_converter',
    icon: '🔢',
    tag: 'Station B · Pictorial Logic',
    name: 'String Trap vs int() / float() Converter',
    desc: 'Compare raw input() strings with int() whole numbers and float() decimals.',
    guidance:
      'Choose a converter mode—raw string input(), int(), or float()—pick an operation, and watch why "5" + 2 triggers a TypeError unless converted!',
    why: 'Python input() ALWAYS returns a string (str), even when digits are typed. Wrapping input() in int() or float() converts text into real numbers for math.',
    steps: [
      '1. Enter a typed input value (try 5, 2.5, or hello).',
      '2. Switch Converter between str, int(), and float().',
      '3. Pick an operation and observe both memory box type and Python result.',
    ],
    concept: {
      title: 'Why input() Gives Strings — And How int() Fixes Math',
      paragraphs: [
        'Python puts quotes around everything typed into input(), turning digits like 5 into the string "5".',
        'Wrapping input() in int() converts whole numbers for math, while float() handles decimal prices like 2.50.',
      ],
      instruction: 'Test raw string vs int() vs float() to see real Python 3 behavior!',
    },
  },
  {
    id: 'io_classifier',
    icon: '🖥️',
    tag: 'Station C · Device & Format Lab',
    name: 'I/O Device Classifier & f-string Studio',
    desc: 'Sort real-world Input vs Output devices and format f-strings with :.2f and end.',
    guidance:
      'Click to sort each device as an Input to Python or an Output from Python, then tune your f-string decimal precision and end character!',
    why: 'Input devices like keyboards and microphones send data INTO input(); output devices like monitors and printers receive data FROM print().',
    steps: [
      '1. Select whether each pictured hardware item sends Input or shows Output.',
      '2. Adjust quantity and decimal price for the f-string calculator.',
      '3. Check your device sort and preview the exact formatted output.',
    ],
    concept: {
      title: 'Real-World I/O Devices & Clean f-string Formatting',
      paragraphs: [
        'Keyboards and microphones carry user data into your Python program, while monitors and printers show program output to people.',
        'Using f-strings with curly braces lets you combine text, variables, and formatted decimals in one clean line.',
      ],
      instruction: 'Sort all 4 devices accurately and preview your formatted receipt!',
    },
  },
];
