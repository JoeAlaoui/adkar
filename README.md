# Adkar — أذكاري

A static Arabic web app for reading morning and evening adhkar and keeping count with a daily tasbih.

> **Open the app: [joealaoui.github.io/adkar](https://joealaoui.github.io/adkar/)**

The interface is in Arabic and laid out right to left. No account or backend service is required; the app runs in the browser and saves progress locally.

## Features

- **Morning and evening adhkar:** A guided reader with a counter for each invocation, its indicated repetition count, and automatic advancement when the count is complete.
- **Session index:** Browse the invocations, return to one, or restart the session.
- **Tasbih (مسبحة):** Choose a phrase, count repetitions, and track rounds of 33 and the daily total.
- **Progress overview:** See adhkar completion and a summary of the last seven days on the home screen.
- **Adjustable reading size:** Change the text size during a session.
- **Keyboard and touch navigation:** Use the arrow keys or swipe the text to move between invocations; press Space or Enter to count.

Progress and preferences are stored in the browser’s local storage (`localStorage`). Daily counters reset when the date changes.

## Run locally

### Requirements

- A modern browser with JavaScript enabled.
- Python 3 for the local server shown below.
- Git only if you want to clone the repository.

There are no packages to install or build steps. Clone the repository and start the static server from the project directory:

```sh
git clone https://github.com/JoeAlaoui/adkar.git
cd adkar
python -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000). If you already have the project locally, run only the last command from its directory.

## Deployment

The site is published with **GitHub Pages** from the root of the `main` branch. The live app is available at:

**[https://joealaoui.github.io/adkar/](https://joealaoui.github.io/adkar/)**

Because this is a static site, no build command or additional configuration is needed.

## Project structure

```text
.
├── index.html       # App entry point
├── css/
│   ├── style.css    # Layout and styles
│   └── fonts.css    # Font declarations
├── fonts/           # Local font files
└── js/
    ├── app.js       # Interface, navigation, and progress
    └── data.js      # Adhkar content and tasbih phrases
```
