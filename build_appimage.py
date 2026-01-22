#!/usr/bin/env python3
"""
Open Claude Cowork - AppImage Build Script
==========================================

This script builds the unified launcher AppImage with an embedded LiteLLM proxy.
It uses pyenv to create a clean Python environment for bundling.

System Requirements (Ubuntu/Debian):
    sudo apt install build-essential libfuse2 python3-dev

Requirements:
- pyenv installed: https://github.com/pyenv/pyenv
- Node.js 20+ or Bun 1.0+ for Electron build
- Linux x86_64 system

Usage:
    python3 build_appimage.py [--skip-python] [--skip-electron] [--clean]
    
Options:
    --skip-python:    Skip Python/LiteLLM bundling (use existing)
    --skip-electron:  Skip Electron AppImage build
    --clean:          Clean all build artifacts before building
"""

import os
import sys
import subprocess
import shutil
import argparse
from pathlib import Path

# Load .env file if it exists (optional)
def load_dotenv():
    """Load .env file if present. Works without python-dotenv installed."""
    env_file = Path(__file__).parent / '.env'
    if env_file.exists():
        print(f"📄 Loading configuration from {env_file}")
        with open(env_file, 'r') as f:
            for line in f:
                line = line.strip()
                if line and not line.startswith('#') and '=' in line:
                    key, _, value = line.partition('=')
                    key = key.strip()
                    value = value.strip().strip('"').strip("'")
                    if key and key not in os.environ:  # Don't override existing env vars
                        os.environ[key] = value

load_dotenv()

# Configuration - can be overridden via .env file
PYTHON_VERSION = os.environ.get('BUILD_PYTHON_VERSION', '3.11.9')
PROJECT_ROOT = Path(__file__).parent.absolute()
LAUNCHER_DIR = PROJECT_ROOT / "launcher"
LITELLM_DIR = LAUNCHER_DIR / "resources" / "lite_llm_proxy"
VENV_DIR = LITELLM_DIR / ".venv"
DIST_DIR = LITELLM_DIR / "dist"
BUILD_DIR = LITELLM_DIR / "build"

# Optional flags from .env (command line args override these)
ENV_SKIP_PYTHON = os.environ.get('BUILD_SKIP_PYTHON', 'false').lower() == 'true'
ENV_SKIP_ELECTRON = os.environ.get('BUILD_SKIP_ELECTRON', 'false').lower() == 'true'
ENV_CLEAN = os.environ.get('BUILD_CLEAN', 'false').lower() == 'true'

# Use system Python (conda, virtualenv, etc.) instead of pyenv
USE_SYSTEM_PYTHON = os.environ.get('BUILD_USE_SYSTEM_PYTHON', 'false').lower() == 'true'



def run_cmd(cmd: list, cwd: Path = None, env=None, check=True) -> subprocess.CompletedProcess:
    """Run a command and return the result."""
    print(f"\n{'='*60}")
    print(f"Running: {' '.join(cmd)}")
    print(f"In: {cwd or os.getcwd()}")
    print('='*60)
    
    result = subprocess.run(
        cmd,
        cwd=cwd,
        env=env or os.environ,
        capture_output=False,
        text=True,
        check=check
    )
    return result


def check_pyenv():
    """Check if pyenv is available."""
    print("\n📦 Checking pyenv installation...")
    
    pyenv_root = os.environ.get('PYENV_ROOT', os.path.expanduser('~/.pyenv'))
    pyenv_bin = Path(pyenv_root) / 'bin' / 'pyenv'
    
    if not pyenv_bin.exists():
        # Check if pyenv is in PATH
        try:
            result = subprocess.run(['pyenv', '--version'], capture_output=True, text=True)
            if result.returncode == 0:
                print(f"  ✓ pyenv found: {result.stdout.strip()}")
                return True
        except FileNotFoundError:
            pass
        
        print("  ✗ pyenv not found!")
        print("\n  Install pyenv:")
        print("    curl https://pyenv.run | bash")
        print("\n  Then add to ~/.bashrc:")
        print('    export PYENV_ROOT="$HOME/.pyenv"')
        print('    export PATH="$PYENV_ROOT/bin:$PATH"')
        print('    eval "$(pyenv init -)"')
        return False
    
    print(f"  ✓ pyenv found at: {pyenv_bin}")
    return True


def setup_python_env():
    """Set up Python environment using pyenv."""
    print(f"\n🐍 Setting up Python {PYTHON_VERSION} environment...")
    
    # Install Python version if not available
    result = subprocess.run(
        ['pyenv', 'versions', '--bare'],
        capture_output=True,
        text=True
    )
    
    if PYTHON_VERSION not in result.stdout:
        print(f"  Installing Python {PYTHON_VERSION}...")
        run_cmd(['pyenv', 'install', PYTHON_VERSION])
    else:
        print(f"  ✓ Python {PYTHON_VERSION} already installed")
    
    # Create virtual environment
    if VENV_DIR.exists():
        print(f"  Removing existing venv...")
        shutil.rmtree(VENV_DIR)
    
    print(f"  Creating virtual environment at {VENV_DIR}...")
    
    # Get pyenv Python path
    result = subprocess.run(
        ['pyenv', 'prefix', PYTHON_VERSION],
        capture_output=True,
        text=True,
        check=True
    )
    python_prefix = result.stdout.strip()
    python_bin = Path(python_prefix) / 'bin' / 'python'
    
    # Create venv
    run_cmd([str(python_bin), '-m', 'venv', str(VENV_DIR)])
    
    print(f"  ✓ Virtual environment created")
    return VENV_DIR / 'bin' / 'python'


def setup_system_python_env():
    """Set up using current system Python (conda, virtualenv, etc.)."""
    current_python = sys.executable
    print(f"\n🐍 Using system Python: {current_python}")
    
    # Get Python version
    version = f"{sys.version_info.major}.{sys.version_info.minor}.{sys.version_info.micro}"
    print(f"  Python version: {version}")
    
    # Create virtual environment in the same location for consistency
    if VENV_DIR.exists():
        print(f"  Removing existing venv...")
        shutil.rmtree(VENV_DIR)
    
    print(f"  Creating virtual environment at {VENV_DIR}...")
    run_cmd([current_python, '-m', 'venv', str(VENV_DIR)])
    
    print(f"  ✓ Virtual environment created")
    return VENV_DIR / 'bin' / 'python'



def install_dependencies(python_bin: Path):
    """Install required Python packages."""
    print("\n📦 Installing dependencies...")
    
    pip_bin = python_bin.parent / 'pip'
    
    # Upgrade pip
    run_cmd([str(python_bin), '-m', 'pip', 'install', '--upgrade', 'pip'])
    
    # Install core dependencies
    packages = [
        'litellm[proxy]',
        'pyinstaller',
        'python-dotenv',
    ]
    
    run_cmd([str(pip_bin), 'install'] + packages)
    
    print("  ✓ Dependencies installed")


def build_litellm_bundle(python_bin: Path):
    """Build LiteLLM executable with PyInstaller."""
    print("\n🔨 Building LiteLLM bundle with PyInstaller...")
    
    # Clean previous builds
    for d in [DIST_DIR, BUILD_DIR]:
        if d.exists():
            shutil.rmtree(d)
    
    # Remove old spec file
    spec_file = LITELLM_DIR / 'litellm-proxy.spec'
    if spec_file.exists():
        spec_file.unlink()
    
    pyinstaller_bin = python_bin.parent / 'pyinstaller'
    
    # Build with PyInstaller
    cmd = [
        str(pyinstaller_bin),
        '--onedir',
        '--name', 'litellm-proxy',
        '--noupx',
        # Exclude heavy packages not needed for proxy
        '--exclude-module', 'matplotlib',
        '--exclude-module', 'scipy',
        '--exclude-module', 'sklearn',
        '--exclude-module', 'pandas',
        '--exclude-module', 'numpy',
        '--exclude-module', 'PIL',
        '--exclude-module', 'cv2',
        '--exclude-module', 'tensorflow',
        '--exclude-module', 'torch',
        '--exclude-module', 'notebook',
        '--exclude-module', 'jupyter',
        # Collect required packages
        '--collect-all', 'litellm',
        '--collect-all', 'httpx',
        '--collect-all', 'uvicorn',
        '--collect-all', 'starlette',
        '--collect-all', 'fastapi',
        '--collect-all', 'tiktoken',
        '--collect-all', 'tiktoken_ext',  # Required for encoding data
        # Hidden imports for tiktoken encodings
        '--hidden-import', 'tiktoken_ext',
        '--hidden-import', 'tiktoken_ext.openai_public',
        # Hidden imports for LiteLLM and Uvicorn
        '--hidden-import', 'litellm.proxy.proxy_server',
        '--hidden-import', 'uvicorn.loops.auto',
        '--hidden-import', 'uvicorn.protocols.http.auto',
        '--hidden-import', 'anyio._backends._asyncio',
        # Entry point
        str(LITELLM_DIR / 'litellm_bundled.py'),
    ]
    
    run_cmd(cmd, cwd=LITELLM_DIR)
    
    # Verify build
    exe_path = DIST_DIR / 'litellm-proxy' / 'litellm-proxy'
    if exe_path.exists():
        size_mb = exe_path.stat().st_size / (1024 * 1024)
        print(f"  ✓ Built successfully: {exe_path}")
        print(f"  ✓ Executable size: {size_mb:.1f} MB")
        
        # Check total folder size
        result = subprocess.run(
            ['du', '-sh', str(DIST_DIR / 'litellm-proxy')],
            capture_output=True,
            text=True
        )
        print(f"  ✓ Total bundle size: {result.stdout.strip().split()[0]}")
        return True
    else:
        print("  ✗ Build failed - executable not found")
        return False


def build_electron_appimage():
    """Build Electron AppImage."""
    print("\n📦 Building Electron AppImage...")
    
    # Build React UI first
    print("  Building React UI...")
    run_cmd(['bun', 'run', 'build'], cwd=LAUNCHER_DIR)
    
    # Build Electron and package as AppImage
    print("  Building AppImage...")
    run_cmd(['bun', 'run', 'dist:linux'], cwd=LAUNCHER_DIR)
    
    # Find the AppImage
    dist_path = LAUNCHER_DIR / 'dist'
    appimages = list(dist_path.glob('*.AppImage'))
    
    if appimages:
        for appimage in appimages:
            size_mb = appimage.stat().st_size / (1024 * 1024)
            print(f"  ✓ AppImage created: {appimage}")
            print(f"  ✓ Size: {size_mb:.1f} MB")
        return True
    else:
        print("  ✗ AppImage not found in dist/")
        return False


def clean_build():
    """Clean all build artifacts."""
    print("\n🧹 Cleaning build artifacts...")
    
    dirs_to_clean = [
        DIST_DIR,
        BUILD_DIR,
        VENV_DIR,
        LAUNCHER_DIR / 'dist',
        LAUNCHER_DIR / 'dist-react',
        LAUNCHER_DIR / 'dist-electron',
    ]
    
    for d in dirs_to_clean:
        if d.exists():
            print(f"  Removing: {d}")
            shutil.rmtree(d)
    
    # Remove spec file
    spec_file = LITELLM_DIR / 'litellm-proxy.spec'
    if spec_file.exists():
        spec_file.unlink()
    
    print("  ✓ Cleaned")


def main():
    parser = argparse.ArgumentParser(description='Build Open Claude Cowork AppImage')
    parser.add_argument('--skip-python', action='store_true', 
                        default=ENV_SKIP_PYTHON, help='Skip Python bundling')
    parser.add_argument('--skip-electron', action='store_true', 
                        default=ENV_SKIP_ELECTRON, help='Skip Electron AppImage build')
    parser.add_argument('--clean', action='store_true', 
                        default=ENV_CLEAN, help='Clean build artifacts')
    args = parser.parse_args()
    
    print("=" * 60)
    print("  Open Claude Cowork - AppImage Builder")
    print("=" * 60)
    print(f"\nProject root: {PROJECT_ROOT}")
    print(f"Launcher dir: {LAUNCHER_DIR}")
    print(f"LiteLLM dir: {LITELLM_DIR}")
    print(f"Python version: {PYTHON_VERSION}")
    
    if args.clean:
        clean_build()
        if args.skip_python and args.skip_electron:
            print("\n✓ Clean complete!")
            return 0
    
    # Build LiteLLM bundle
    if not args.skip_python:
        if USE_SYSTEM_PYTHON:
            # Use current Python environment (conda, virtualenv, etc.)
            python_bin = setup_system_python_env()
        else:
            # Use pyenv
            if not check_pyenv():
                return 1
            python_bin = setup_python_env()
        
        # Install dependencies
        install_dependencies(python_bin)
        
        # Build LiteLLM bundle
        if not build_litellm_bundle(python_bin):
            print("\n✗ LiteLLM bundle build failed!")
            return 1
    
    # Build Electron AppImage
    if not args.skip_electron:
        if not build_electron_appimage():
            print("\n✗ Electron AppImage build failed!")
            return 1
    
    print("\n" + "=" * 60)
    print("  ✓ BUILD COMPLETE!")
    print("=" * 60)
    
    # Copy AppImage to project root
    appimages = list((LAUNCHER_DIR / 'dist').glob('*.AppImage'))
    if appimages:
        src = appimages[0]
        dest = PROJECT_ROOT / src.name
        print(f"\n📦 Copying AppImage to project root...")
        shutil.copy2(src, dest)
        dest.chmod(0o755)  # Make executable
        size_mb = dest.stat().st_size / (1024 * 1024)
        print(f"  ✓ {dest}")
        print(f"  ✓ Size: {size_mb:.1f} MB")
        print(f"\nTo run:")
        print(f"  ./{dest.name} --no-sandbox")
    
    return 0


if __name__ == '__main__':
    sys.exit(main())
