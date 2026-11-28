# JanVaani — Voice-to-Civic Action

JanVaani is an Expo / React Native mobile and web application that converts multilingual Indian voice & code-mix complaints (Telugu, Hindi, Kannada, Tamil, and English) into structured Municipal Grievances and Section 6(1) RTI applications powered by Sarvam AI (`saaras:v4` STT, `sarvam-105b` NLU, and `bulbul:v4-flash` TTS).

## Local Development (Expo)

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create a `.env` file in the project root with your Sarvam AI key:
   ```env
   EXPO_PUBLIC_SARVAM_API_KEY=your_sarvam_api_key_here
   ```
3. Start Expo:
   ```bash
   npx expo start
   ```

## Run with Docker (`docker compose up`)

You can build and serve the static Expo Web app on `http://localhost:3000` via Nginx in one command:

1. Create a `.env` file in the project root (or export the variable in your shell):
   ```env
   EXPO_PUBLIC_SARVAM_API_KEY=your_sarvam_api_key_here
   ```
2. Build and start the container:
   ```bash
   docker compose up --build
   ```
3. Open [http://localhost:3000](http://localhost:3000) in your browser.
