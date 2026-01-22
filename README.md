# Open Claude Cowork

<p align="center">
  <img src="launcher/build/icon.png" alt="Open Claude Cowork Logo" width="128">
</p>

<p align="center">
  <strong>A unified desktop AI assistant with built-in LiteLLM proxy</strong>
</p>

<p align="center">
  <a href="#features">Features</a> •
  <a href="#quick-start">Quick Start</a> •
  <a href="#building-from-source">Build</a> •
  <a href="#usage">Usage</a> •
  <a href="#browser-access">Browser</a>
</p>

---

## 🔀 Fork Information

> **This project is a fork of [Claude-Cowork](https://github.com/DevAgentForge/Claude-Cowork) by DevAgentForge.**

### ⚠️ Key Difference: No Claude Account Required!

The **original Claude-Cowork** requires:
- ❌ Claude Code CLI installed and authenticated
- ❌ Active Anthropic API subscription (~$20/month)

**This fork** uses LiteLLM to bypass that:
- ✅ **No Claude Code needed**
- ✅ **No Anthropic account needed**  
- ✅ **Use DeepSeek, OpenAI, or any LiteLLM-supported provider**
- ✅ **Much cheaper** - DeepSeek is ~$0.14/million tokens vs Claude's $15/million

### What's Different in This Fork?

| Feature | Description |
|---------|-------------|
| 🔌 **LiteLLM Proxy Integration** | Built-in proxy that translates Anthropic API calls to other providers |
| 🎛️ **Control Panel** | Dashboard to manage LiteLLM and Claude-Cowork services |
| ⚙️ **Settings UI** | Configure API keys and ports without config files |
| 📦 **Single AppImage** | Everything bundled - just download and run |
| 🔄 **Auto-Restart** | Services auto-restart when you change settings |

### Credits

- **Original Project**: [Claude-Cowork](https://github.com/DevAgentForge/Claude-Cowork) by [DevAgentForge](https://github.com/DevAgentForge)
- **LiteLLM**: [BerriAI/litellm](https://github.com/BerriAI/litellm)

---

## What is Open Claude Cowork?

Open Claude Cowork bundles two powerful tools:

- **Claude-Cowork**: A desktop AI collaboration partner for programming, file management, and any task you can describe
- **LiteLLM Proxy**: An API proxy that translates Anthropic-compatible API calls to other LLM providers

**No need to pay for expensive Claude API!** Use your DeepSeek or OpenAI API keys instead.

---

## Features

✨ **Unified Launcher** - Single AppImage with everything bundled  
🔄 **LiteLLM Proxy** - Route Anthropic API calls to DeepSeek, OpenAI, and more  
🖥️ **Desktop Application** - Native Electron app with beautiful UI  
🌐 **Browser Access** - Access Claude-Cowork from any browser at `http://localhost:5173`  
⚙️ **Settings Panel** - Configure API keys and LiteLLM options  
📊 **Live Logs** - Monitor LiteLLM requests in real-time  

---

## Quick Start

### Option 1: Download AppImage (Recommended)

1. Download the latest AppImage from [**Releases**](https://github.com/YOUR_USERNAME/open-claude-cowork/releases)
2. Make it executable and run:
   ```bash
   chmod +x Open\ Claude\ Cowork-*.AppImage
   ./Open\ Claude\ Cowork-*.AppImage --no-sandbox
   ```

### Option 2: Build from Source

See [Building from Source](#building-from-source) below.

---

## System Requirements

### For Running

- Linux x64 (Ubuntu 20.04+, Debian, Fedora, etc.)
- libfuse2 for AppImage support:
  ```bash
  sudo apt install libfuse2
  ```
- At least one LLM API key (DeepSeek recommended - affordable and fast!)

### For Building

- Linux x64
- System dependencies:
  ```bash
  sudo apt install build-essential libfuse2 python3-dev git curl
  ```
- Python 3.11+ via [pyenv](https://github.com/pyenv/pyenv)
- [Bun](https://bun.sh) 1.0+ or Node.js 20+

---

## Building from Source

### 1. Install Prerequisites

```bash
# Install system dependencies
sudo apt install build-essential libfuse2 python3-dev git curl

# Install pyenv (for Python environment)
curl https://pyenv.run | bash

# Add to ~/.bashrc (then restart terminal or source ~/.bashrc)
export PYENV_ROOT="$HOME/.pyenv"
export PATH="$PYENV_ROOT/bin:$PATH"
eval "$(pyenv init -)"

# Install Bun (for Electron build)
curl -fsSL https://bun.sh/install | bash
```

### 2. Clone and Build

```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/open-claude-cowork.git
cd open-claude-cowork

# Install launcher dependencies
cd launcher && bun install && cd ..

# Build the AppImage (takes 5-10 minutes on first run)
python3 build_appimage.py
```

That's it! The AppImage will be created in `launcher/dist/`.

### Build Options

```bash
# Full build (LiteLLM + Electron) - first time
python3 build_appimage.py

# Skip LiteLLM bundling (faster, use existing bundle)
python3 build_appimage.py --skip-python

# Clean all build artifacts
python3 build_appimage.py --clean
```

---

## Usage

### Starting the Application

```bash
./Open\ Claude\ Cowork-*.AppImage --no-sandbox
```

> **Note**: The `--no-sandbox` flag is required due to Electron AppImage limitations on Linux.

### Step-by-Step Guide

#### 1. Configure API Keys

1. Open the app and go to **Settings** tab
2. Enter your **DeepSeek API Key** (get one at [platform.deepseek.com](https://platform.deepseek.com))
3. Click **Save Settings**

#### 2. Start LiteLLM Proxy

1. Go to **Dashboard** tab
2. Click **Start** on the LiteLLM Proxy card
3. Wait for status to show "Running" (green indicator)

#### 3. Start Claude-Cowork

1. Click **Start** on the Claude-Cowork card
2. Click **Open Claude-Cowork** button
3. Start chatting with your AI assistant!

### Changing the Port

1. Go to **Settings** tab
2. Change the **Port** value
3. Click **Save & Restart LiteLLM**
4. Claude-Cowork will automatically restart with the new port

---

## Browser Access

Claude-Cowork runs a web interface accessible from any browser:

```
http://localhost:5173
```

This gives you the same UI as the desktop app. You can also access it from other devices on your local network using your machine's IP address.

---

## Project Structure

```
open-claude-cowork/
├── build_appimage.py      # Build script (run from here!)
├── requirements.txt       # Python build dependencies
├── .env.example           # Example environment variables
├── README.md              # This file
│
├── launcher/              # Unified Electron launcher (THIS FORK'S CONTRIBUTION)
│   ├── src/
│   │   ├── main/          # Electron main process + LiteLLM manager
│   │   └── ui/            # React control panel UI
│   └── resources/
│       └── lite_llm_proxy/  # Bundled LiteLLM proxy
│
└── Claude-Cowork-main/    # Original Claude-Cowork (upstream)
    └── src/               # AI assistant source code
```

---

## Troubleshooting

### AppImage won't run

```bash
sudo apt install libfuse2
```

### "Sandbox not allowed" error

Always use `--no-sandbox`:
```bash
./Open\ Claude\ Cowork-*.AppImage --no-sandbox
```

### LiteLLM fails to start

- Check that you have a valid API key configured in Settings
- Check logs in the Dashboard for error messages
- Try a different port if 4000 is already in use

### Claude-Cowork connection error

1. Make sure LiteLLM is running first (green status indicator)
2. If you changed the port, click "Save & Restart LiteLLM"

---

## Contributing

Pull requests are welcome!

1. Fork this repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## License

MIT License - see [LICENSE](LICENSE) file for details.

---

## Acknowledgments

- **[DevAgentForge/Claude-Cowork](https://github.com/DevAgentForge/Claude-Cowork)** - Original desktop AI assistant
- **[BerriAI/litellm](https://github.com/BerriAI/litellm)** - LLM API proxy
- **[Electron](https://www.electronjs.org/)** - Desktop framework
