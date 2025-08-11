# ASCII Webcam

A real-time ASCII art webcam that converts your camera feed into ASCII characters!

## Features

- 📹 Real-time webcam to ASCII conversion
- 🎛️ Adjustable ASCII density (resolution)
- 📏 Customizable character size
- 🔄 Color inversion option
- 📱 Responsive design
- ⌨️ Keyboard shortcuts (Press 'F' for fullscreen)

## How to Use

1. Open `index.html` in a modern web browser
2. Click "Start Camera" and allow camera permissions
3. Enjoy your ASCII webcam!
4. Adjust settings to customize the appearance:
   - **ASCII Density**: Controls the resolution of the ASCII art
   - **Character Size**: Adjusts the size of ASCII characters
   - **Invert Colors**: Flips the light/dark ASCII mapping

## Technical Details

- Uses WebRTC `getUserMedia()` API for camera access
- Canvas API for frame processing
- Real-time pixel-to-ASCII conversion
- Optimized for smooth performance

## Browser Compatibility

Works in all modern browsers that support:
- WebRTC (getUserMedia)
- Canvas API
- ES6 Classes

## Controls

- **Start/Stop Camera**: Control camera access
- **ASCII Density Slider**: 1-10 (higher = more detailed)
- **Character Size Slider**: 6-20px
- **Invert Colors**: Checkbox to flip ASCII mapping
- **F Key**: Toggle fullscreen mode

## Files

- `index.html` - Main HTML structure
- `style.css` - Styling and responsive design
- `script.js` - ASCII conversion logic and camera handling

Enjoy your ASCII webcam experience! 🎉
